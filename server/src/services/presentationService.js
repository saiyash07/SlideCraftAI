import { isAiConfigured } from '../config/env.js';
import { ApiError } from '../middleware/errorHandler.js';
import { buildStructuredFallbackDeck } from './domainKnowledgeBank.js';
import { resolveImagesForDeckSlides } from './imageService.js';
import {
  buildLanguagePromptInstruction,
  checkDeckLanguageConsistency,
  getDeckChrome,
  getDepthProfile,
  getLanguageConfig,
  localizeSlideImageCaptions,
  translateDeckStrictly,
} from './languageService.js';
import {
  buildStructuredPromptString,
  callGeminiJson,
  shouldUseDemo,
} from './promptService.js';
import { gatherTopicResearch } from './researchService.js';
import { applyCoordinateLayoutToPresentation, formatSlideHeading } from './slideLayoutService.js';
import { validatePresentationContent } from '../utils/validationEngine.js';

const META_PHRASES = [
  /this presentation (?:explains|covers|discusses|introduces|will explore)/i,
  /on this slide/i,
  /in this deck/i,
  /slide \d+ should/i,
  /speaker notes placeholder/i,
];

function cleanMetaPhrasing(text = '', topic = '') {
  let out = String(text || '').trim();
  for (const pat of META_PHRASES) {
    if (pat.test(out)) {
      out = out.replace(pat, topic ? `${topic}:` : '').replace(/^\s*[:,-]\s*/, '').trim();
    }
  }
  // Remove leftover pacing labels ("~2 Min", "(1 minute)") and reference markers ("(Note 6)", "[Fact 2]", "[तथ्य 1]")
  out = out
    .replace(/\s*(?:[~≈]\s*\d+(?:\.\d+)?\s*(?:min|mins|minute|minutes)|[([]\s*[~≈]?\s*\d+(?:\.\d+)?\s*(?:min|mins|minute|minutes)\s*[)\]])\s*$/i, '')
    .replace(/\s*[([]\s*(note|fact|source|ref|तथ्य|नोट)\s*\d+\s*[)\]]/gi, '')
    .trim();
  return out;
}

/**
 * Silent automatic background quality verification & self-repair before returning slides to the user.
 * Fixes slide count mismatches, strips accidental meta-commentary, ensures unique titles and depth compliance.
 */
function autoRepairDeckStructure(deck, req, research) {
  const targetCount = req.slideCount;
  const chrome = getDeckChrome(req.language);
  let slides = Array.isArray(deck?.slides) ? [...deck.slides] : [];

  // 1. Strip accidental meta commentary and normalize fields + Title Case headings
  slides = slides.map((s, idx) => ({
    slideNumber: idx + 1,
    title: formatSlideHeading(cleanMetaPhrasing(s.title, req.topic) || `${req.topic} (${idx + 1})`),
    layout: s.layout || (idx === 0 ? 'cover' : idx === targetCount - 1 ? 'thank-you' : 'text-image'),
    mainContent: cleanMetaPhrasing(s.mainContent, req.topic),
    bulletPoints: Array.isArray(s.bulletPoints)
      ? s.bulletPoints.map((b) => cleanMetaPhrasing(b, req.topic)).filter(Boolean)
      : [],
    explanation: cleanMetaPhrasing(s.explanation, req.topic),
    example: cleanMetaPhrasing(s.example, req.topic),
    imageQuery: s.imageQuery || `${req.topic} ${s.title || ''}`,
    diagram: s.diagram && Array.isArray(s.diagram.nodes) ? s.diagram : null,
    chartData: s.chartData && Array.isArray(s.chartData.categories) ? s.chartData : null,
    tableData: s.tableData && Array.isArray(s.tableData.headers) ? s.tableData : null,
    speakerNotes: cleanMetaPhrasing(s.speakerNotes, req.topic) || s.mainContent || s.title,
  }));

  // 2. Ensure exact slide count & fill any sparse AI middle slides cleanly
  const fallback = buildStructuredFallbackDeck(req, research);
  if (slides.length > targetCount) {
    slides = [...slides.slice(0, targetCount - 1), slides[slides.length - 1]];
  } else if (slides.length < targetCount) {
    // Insert fallback middle slides BEFORE the closing slide
    const tail = slides.length > 1 ? slides.pop() : null;
    while (slides.length < targetCount - 1) {
      const fb = fallback.slides[slides.length] || fallback.slides[1] || { title: `${req.topic} — ${chrome.partLabel || 'Part'} ${slides.length + 1}`, layout: 'text-image', mainContent: '', bulletPoints: [] };
      slides.push({ ...fb });
    }
    if (tail) slides.push(tail);
    while (slides.length < targetCount) {
      slides.push({ ...(fallback.slides[slides.length] || fallback.slides[fallback.slides.length - 1]) });
    }
  }

  slides = slides.map((s, idx) => {
    if (idx === 0 || idx === slides.length - 1) return s;
    const fb = fallback.slides[idx] || {};
    return {
      ...s,
      mainContent: s.mainContent || fb.mainContent || `${s.title}`,
      bulletPoints:
        Array.isArray(s.bulletPoints) && s.bulletPoints.length > 0
          ? s.bulletPoints
          : fb.bulletPoints || [],
      speakerNotes: s.speakerNotes || fb.speakerNotes || s.mainContent || s.title,
    };
  });

  // 3. Enforce Slide 1 (Topic + 1 Fact only) and Final Slide (Always Thank You)
  if (slides.length > 0) {
    const first = slides[0];
    const factLine =
      first.mainContent ||
      (Array.isArray(first.bulletPoints) && first.bulletPoints[0]) ||
      (research?.keyFacts && research.keyFacts[0]) ||
      req.objective ||
      req.topic;
    slides[0] = {
      ...first,
      layout: 'cover',
      mainContent: factLine,
      bulletPoints: [],
      explanation: '',
      example: '',
    };
  }

  if (slides.length >= 2) {
    const lastIdx = slides.length - 1;
    slides[lastIdx] = {
      ...slides[lastIdx],
      slideNumber: lastIdx + 1,
      title: chrome.thankYouTitle,
      layout: 'thank-you',
      mainContent: chrome.thankYouSubtitle,
      bulletPoints: [],
      explanation: '',
      example: '',
      diagram: null,
      chartData: null,
      tableData: null,
      speakerNotes: chrome.thankYouNotes,
    };
  }

  // 4. Deduplicate identical slide titles, mainContent & bullet points across the deck
  const seenTitles = new Set();
  const seenBullets = new Set();
  slides = slides.map((s, idx) => {
    const norm = s.title.toLowerCase().trim();
    if (seenTitles.has(norm)) {
      s.title = `${s.title} — ${chrome.partLabel || 'Part'} ${idx + 1}`;
    }
    seenTitles.add(s.title.toLowerCase().trim());

    const uniqueBullets = [];
    for (const b of Array.isArray(s.bulletPoints) ? s.bulletPoints : []) {
      const key = String(b || '').toLowerCase().replace(/[^a-z0-9\u0900-\u097F]+/g, ' ').trim().slice(0, 65);
      if (!key || seenBullets.has(key)) continue;
      seenBullets.add(key);
      uniqueBullets.push(b);
    }

    return {
      ...s,
      bulletPoints: uniqueBullets.length > 0 ? uniqueBullets : s.bulletPoints,
      slideNumber: idx + 1,
    };
  });

  return {
    ...deck,
    title: formatSlideHeading(deck?.title || req.topic),
    subtitle: deck?.subtitle || `${req.topic} • ${req.audience}`,
    language: getLanguageConfig(req.language).name,
    depth: req.depth,
    slides,
  };
}

/** Turns raw Gemini/Groq errors into a short message the user can act on. */
function describeAiError(err) {
  const msg = String(err?.message || err || '');
  if (/API key not valid|API_KEY_INVALID|invalid_api_key|401/i.test(msg)) {
    return 'AI provider rejected the API key. Check GEMINI_API_KEY / GROQ_API_KEY in server/.env.';
  }
  if (/429|RESOURCE_EXHAUSTED|rate limit|quota/i.test(msg)) {
    return 'AI provider rate limit or quota reached. Wait a minute and try again.';
  }
  if (/JSON|Unexpected token|parse/i.test(msg)) {
    return 'AI returned an incomplete answer. Please try generating again.';
  }
  return `AI generation failed: ${msg.slice(0, 200) || 'unknown error'}. Please try again.`;
}

function buildGeminiGenerationPrompt(requirements, finalPrompt, research) {
  const depthProfile = getDepthProfile(requirements.depth);
  const langCfg = getLanguageConfig(requirements.language);

  return `You are an elite subject-matter expert and visual presentation architect.

${buildLanguagePromptInstruction(langCfg.name)}

PRESENTATION PARAMETERS:
- Topic: ${requirements.topic}
- Audience: ${requirements.audience}
- Slide Count: EXACTLY ${requirements.slideCount} slides
- Duration: ${requirements.durationMinutes} minutes
- Content Depth: ${depthProfile.name} (${depthProfile.directive})
- Tone: ${requirements.tone}
- User Additional Context & Instructions: ${requirements.additionalInfo || requirements.additionalInstructions || 'None specified'}
- Refined Prompt Specification:
${finalPrompt}

BACKGROUND NOTES (auto-fetched from Wikipedia; they may be off-topic):
${(research.keyFacts || []).map((f, i) => `${i + 1}. ${f}`).join('\n') || 'None. Use accurate, verifiable domain knowledge.'}
Use a note ONLY if it is directly about "${requirements.topic}". Ignore any note about a different subject (e.g. a band, a place, a film or a person with a similar name). Every slide must be about "${requirements.topic}" itself.

STRICT RULES & NARRATIVE FLOW:
1. EXACT SLIDE COUNT: The "slides" array MUST contain EXACTLY ${requirements.slideCount} slide objects (slideNumber 1 to ${requirements.slideCount}). Every middle slide (2 to ${requirements.slideCount - 1}) MUST include a non-empty "title", non-empty "mainContent" (1 concise sentence), 3–5 non-empty "bulletPoints", and "speakerNotes".
2. Slidecraft AI's core mission: the user provides the topic (and optional focus points), and YOU must elaborate the entire topic accurately with rich, factual educational content, concrete pointers, real examples, diagrams, graphs, and topic-accurate imagery.
2. Follow this exact narrative structure:
   - Slide 1 ("layout": "cover"): Minimalist cover! ONLY the topic heading in ${langCfg.name}, ONE compelling quote or verified striking fact about "${requirements.topic}" written strictly in ${langCfg.name} in "mainContent", "bulletPoints": [], and an iconic English photographic "imageQuery" (e.g. for "Importance of Water", use "deep blue ocean sea waves sunlight").
   - Slide 2 ("layout": "text-image"): Focus on WHY "${requirements.topic}" matters / core significance, explaining fundamental reasons with concrete facts.
   - Middle Slides: Elaborate distinct, non-overlapping subtopics in depth. Expand any user-provided points from "${requirements.additionalInfo || requirements.additionalInstructions || 'None'}" into detailed factual slides.
   - Include at least 1 structured "diagram" (flow/cycle/timeline/comparison) explaining a real process/mechanism of "${requirements.topic}", and at least 1 "chartData" graph using REAL, verifiable quantitative figures for "${requirements.topic}" (never invent fake generic numbers).
   - Final Slide ("layout": "thank-you"): ALWAYS a Thank You closing slide in ${langCfg.name} (e.g. "Thank You!", "धन्यवाद!", "¡Gracias!", "Merci !") with a warm closing line in "mainContent" and "bulletPoints": [].
3. STRICT ZERO-REPETITION RULE: Every single slide MUST cover a completely distinct subtopic, fresh facts, unique bullet points, and a different example. NEVER repeat the same sentence, fact, or bullet point on two different slides!
4. NEVER write meta-explanations ("this presentation covers...", "slide 2 explains...") or empty templates. For English/Latin headings use Title Case.
5. For each slide provide:
   - "imageQuery": a concrete 2 to 5 word ENGLISH photographic description specific to THAT individual slide's concept (e.g., "blue ocean waves sunlight", "freshwater river waterfall forest", "agricultural crop irrigation field"). Always keep imageQuery in English so stock-photo search succeeds even when slide text is in ${langCfg.name}!
   - "diagram": {"diagramType": "flow"|"cycle"|"timeline"|"comparison", "title": string, "nodes": [{"label": string, "detail": string}]} when illustrating a process, cycle, or comparison.
   - "chartData": {"chartType": "bar"|"line", "title": string, "categories": string[], "series": [{"name": string, "values": number[]}]} when real quantitative metrics apply.
   - "speakerNotes": 2–3 natural presenter sentences expanding on the slide's points for live delivery.
6. Keep EVERY text field (deck title, subtitle, slide title, mainContent, bulletPoints, explanation, example, diagram title/nodes, chartData title/categories/series, tableData headers/rows, speakerNotes) 100% strictly in ${langCfg.name} — never leave a quote, subtitle, or parenthetical in English when target language is ${langCfg.name}.

Return JSON ONLY matching this exact schema:
{
  "title": string,
  "subtitle": string,
  "slides": [
    {
      "slideNumber": number,
      "title": string,
      "layout": "cover" | "text-image" | "diagram" | "stats" | "comparison" | "conclusion",
      "mainContent": string,
      "bulletPoints": string[],
      "explanation": string,
      "example": string,
      "imageQuery": string,
      "diagram": null | { "diagramType": string, "title": string, "nodes": [{ "label": string, "detail": string }] },
      "chartData": null | { "chartType": string, "title": string, "categories": string[], "series": [{ "name": string, "values": number[] }] },
      "speakerNotes": string
    }
  ]
}`;
}

export async function generatePresentationFromPrompt(
  requirements,
  finalPrompt,
  { forceDemo = false, research: existingResearch = null } = {}
) {
  const research =
    existingResearch ||
    (await gatherTopicResearch({
      topic: requirements.topic,
      additionalInfo: requirements.additionalInfo || requirements.additionalInstructions,
      objective: requirements.objective,
      language: requirements.language,
      audience: requirements.audience,
    }));

  const effectivePrompt = finalPrompt || buildStructuredPromptString(requirements, research, 3);
  let rawDeck;
  let mode = 'demo';
  let isDemo = true;

  if (shouldUseDemo(forceDemo)) {
    rawDeck = buildStructuredFallbackDeck(requirements, research);
  } else {
    try {
      const prompt = buildGeminiGenerationPrompt(requirements, effectivePrompt, research);
      rawDeck = await callGeminiJson(prompt, 0.38);
      mode = 'ai';
      isDemo = false;

      // Language consistency check & automatic strict repair pass for Live AI
      const langCheck = checkDeckLanguageConsistency(rawDeck, requirements.language);
      if (!langCheck.valid) {
        const issueSummary = langCheck.issues
          .slice(0, 12)
          .map((it) => `- ${it.reason}`)
          .join('\n');
        const repairPrompt = `${buildLanguagePromptInstruction(requirements.language)}
The following fields still contain untranslated English text:
${issueSummary}

Translate and rewrite EVERY text field inside this presentation JSON so 100% of deck title, subtitle, slide titles, mainContent, bulletPoints, explanation, example, diagram title/nodes, chartData title/categories/series, tableData title/headers/rows, and speakerNotes are written in natural ${requirements.language} with ZERO English lines or English parentheticals. Keep ONLY "imageQuery" in concise English for photography lookup.
Return valid JSON only:
${JSON.stringify(rawDeck)}`;
        try {
          rawDeck = await callGeminiJson(repairPrompt, 0.2);
        } catch (repairErr) {
          console.warn('[SlideCraft AI] Language repair pass skipped:', repairErr?.message || repairErr);
        }
      }
    } catch (aiErr) {
      // Do NOT silently swap in generic template slides: that is what made decks look
      // unrelated to the topic. Show the user the real reason instead.
      console.error('[SlideCraft AI] Live AI generation failed:', aiErr?.message || aiErr);
      if (aiErr instanceof ApiError) throw aiErr;
      throw new ApiError(502, describeAiError(aiErr));
    }
  }

  // Automatic silent quality repair
  let repairedDeck = autoRepairDeckStructure(rawDeck, requirements, research);

  // Strict Language Translation Guarantee: if user selected Hindi/Spanish/French,
  // ensure 100% of every slide field is strictly in that target language (even if research or topic input was English)
  const targetLangCfg = getLanguageConfig(requirements.language);
  if (targetLangCfg.code !== 'en') {
    repairedDeck = await translateDeckStrictly(repairedDeck, targetLangCfg.name);
  }

  // Parallel slide-specific internet image search + deduplication
  let slidesWithImages = await resolveImagesForDeckSlides(
    repairedDeck.slides,
    requirements.topic,
    repairedDeck.title
  );

  // Localize stock-photo captions (Unsplash/Wikimedia/etc.) into target language
  if (targetLangCfg.code !== 'en') {
    slidesWithImages = await localizeSlideImageCaptions(slidesWithImages, targetLangCfg.name);
  }

  // Check language consistency cleanly on final output (including image captions)
  const finalLanguageAudit = checkDeckLanguageConsistency(
    { ...repairedDeck, slides: slidesWithImages },
    requirements.language
  );

  // Silent background quality metrics (recorded transparently without blocking export)
  const backgroundAudit = validatePresentationContent(slidesWithImages, requirements);

  // Apply unified 16:9 element coordinates (13.333 × 7.5 in)
  const assembled = applyCoordinateLayoutToPresentation(
    {
      ...repairedDeck,
      slides: slidesWithImages,
      mode,
      isDemo: isDemo || !isAiConfigured(),
      researchStatus: research.researchStatus,
      sources: research.sources || [],
      languageAudit: finalLanguageAudit,
      qualityAudit: {
        overallStatus: backgroundAudit.overallStatus,
        passedCount: backgroundAudit.passedCount,
        warningCount: backgroundAudit.warningCount,
        failedCount: backgroundAudit.failedCount,
      },
      generatedAt: new Date().toISOString(),
    },
    requirements.theme
  );

  return assembled;
}

export async function regenerateSingleSlide(
  requirements,
  slides,
  slideIndex,
  instruction = '',
  { forceDemo = false } = {}
) {
  const target = slides[slideIndex];
  if (!target) {
    throw new ApiError(404, 'Target slide not found.');
  }

  let updatedSlide;
  if (shouldUseDemo(forceDemo)) {
    const research = await gatherTopicResearch(requirements);
    const freshDeck = buildStructuredFallbackDeck(requirements, research);
    // Demo mode: reuse the matching sample slide (instruction text is not pasted onto the slide)
    updatedSlide = { ...(freshDeck.slides[slideIndex] || target) };
  } else {
    try {
      const prompt = `${buildLanguagePromptInstruction(requirements.language)}
Rewrite slide #${slideIndex + 1} of a presentation about "${requirements.topic}" (${requirements.depth} depth for ${requirements.audience}).
User instruction: ${instruction || 'Make the slide clearer, sharper, and richer in concrete facts.'}
Current slide JSON: ${JSON.stringify({
        title: target.title,
        layout: target.layout,
        mainContent: target.mainContent,
        bulletPoints: target.bulletPoints,
        explanation: target.explanation,
        example: target.example,
        imageQuery: target.imageQuery,
      })}
Return ONE slide JSON object with fields: title, layout, mainContent, bulletPoints, explanation, example, imageQuery (English photo query), speakerNotes.`;
      updatedSlide = await callGeminiJson(prompt, 0.35);
    } catch (aiErr) {
      console.error('[SlideCraft AI] Slide regeneration failed:', aiErr?.message || aiErr);
      throw new ApiError(502, describeAiError(aiErr));
    }
  }

  const targetLangCfg = getLanguageConfig(requirements.language);
  if (targetLangCfg.code !== 'en') {
    const translatedWrapper = await translateDeckStrictly(
      { title: requirements.topic, slides: [updatedSlide] },
      targetLangCfg.name
    );
    updatedSlide = translatedWrapper.slides[0] || updatedSlide;
  }

  // Clear stale coordinate elements so they rebuild cleanly in the target language
  const { elements: _staleEls, ...cleanUpdatedSlide } = updatedSlide;
  let [withImg] = await resolveImagesForDeckSlides(
    [cleanUpdatedSlide],
    requirements.topic,
    cleanUpdatedSlide.title || requirements.topic
  );
  if (targetLangCfg.code !== 'en') {
    [withImg] = await localizeSlideImageCaptions([withImg], targetLangCfg.name);
  }

  const deckTitle = targetLangCfg.code !== 'en' && slides[0]?.title ? slides[0].title : requirements.topic;
  const assembled = applyCoordinateLayoutToPresentation(
    {
      title: deckTitle,
      language: targetLangCfg.name,
      theme: requirements.theme,
      slides: slides.map((s, idx) => (idx === slideIndex ? withImg : s)),
    },
    requirements.theme
  );

  return assembled.slides[slideIndex];
}

export async function fixPresentationIssues(requirements, slides, validation, { forceDemo = false } = {}) {
  const research = await gatherTopicResearch(requirements);
  const targetLangCfg = getLanguageConfig(requirements.language);
  if (shouldUseDemo(forceDemo)) {
    const fallback = buildStructuredFallbackDeck(requirements, research);
    let repaired = autoRepairDeckStructure(
      { ...fallback, slides: slides.length ? slides : fallback.slides },
      requirements,
      research
    );
    if (targetLangCfg.code !== 'en') {
      repaired = await translateDeckStrictly(repaired, targetLangCfg.name);
    }
    let withImgs = await resolveImagesForDeckSlides(repaired.slides, requirements.topic, repaired.title);
    if (targetLangCfg.code !== 'en') {
      withImgs = await localizeSlideImageCaptions(withImgs, targetLangCfg.name);
    }
    return applyCoordinateLayoutToPresentation(
      { ...repaired, slides: withImgs, theme: requirements.theme, language: targetLangCfg.name },
      requirements.theme
    );
  }

  const repaired = await callGeminiJson(
    `${buildLanguagePromptInstruction(requirements.language)}
Fix these presentation quality issues cleanly while keeping subject accuracy:
Issues: ${JSON.stringify(validation?.checks?.filter((c) => c.status !== 'PASS') || [])}
Return {"title": string, "subtitle": string, "slides": [...]} matching ${requirements.slideCount} slides.
Current slides: ${JSON.stringify(slides)}`,
    0.25
  );
  let cleaned = autoRepairDeckStructure(repaired, requirements, research);
  if (targetLangCfg.code !== 'en') {
    cleaned = await translateDeckStrictly(cleaned, targetLangCfg.name);
  }
  let withImgs = await resolveImagesForDeckSlides(cleaned.slides, requirements.topic, cleaned.title);
  if (targetLangCfg.code !== 'en') {
    withImgs = await localizeSlideImageCaptions(withImgs, targetLangCfg.name);
  }
  return applyCoordinateLayoutToPresentation(
    { ...cleaned, slides: withImgs, theme: requirements.theme, language: targetLangCfg.name, mode: 'ai', isDemo: false },
    requirements.theme
  );
}
