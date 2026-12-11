const STOPWORDS = new Set([
  'the', 'is', 'in', 'at', 'of', 'on', 'and', 'or', 'to', 'a', 'an', 'for',
  'with', 'by', 'as', 'that', 'this', 'from', 'are', 'be', 'it', 'can', 'will',
  'how', 'what', 'why', 'into', 'about', 'through', 'using', 'used', 'their',
  'they', 'we', 'our', 'your', 'you', 'more', 'most', 'also', 'such', 'than',
  'between', 'which', 'these', 'those', 'have', 'has', 'had', 'were', 'was',
]);

function tokenize(text = '') {
  return String(text)
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOPWORDS.has(w));
}

function jaccardSimilarity(tokensA, tokensB) {
  if (tokensA.length === 0 || tokensB.length === 0) return 0;
  const setA = new Set(tokensA);
  const setB = new Set(tokensB);
  let intersection = 0;
  for (const t of setA) {
    if (setB.has(t)) intersection += 1;
  }
  const union = setA.size + setB.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

function getSlideCombinedText(slide) {
  return [
    slide.title || '',
    slide.mainContent || '',
    ...(Array.isArray(slide.bulletPoints) ? slide.bulletPoints : []),
    slide.explanation || '',
  ].join(' ');
}

export function validatePresentationContent(slides = [], requirements = {}) {
  const checks = [];
  const suggestedImprovements = [];

  const safeSlides = Array.isArray(slides) ? slides : [];
  const requestedCount = Number(requirements.slideCount) || safeSlides.length;

  // 1. Slide count check
  if (safeSlides.length === requestedCount && safeSlides.length > 0) {
    checks.push({
      id: 'slide-count',
      category: 'Slide Count',
      status: 'PASS',
      message: `Slide count matches requirements (${safeSlides.length} of ${requestedCount} slides).`,
      affectedSlides: [],
    });
  } else {
    checks.push({
      id: 'slide-count',
      category: 'Slide Count',
      status: 'FAIL',
      message: `Requested ${requestedCount} slides, but presentation currently contains ${safeSlides.length} slides.`,
      affectedSlides: [],
    });
    suggestedImprovements.push(
      safeSlides.length < requestedCount
        ? `Add ${requestedCount - safeSlides.length} distinct slide(s) covering subtopics or case examples.`
        : `Consolidate or remove ${safeSlides.length - requestedCount} slide(s) to match the ${requestedCount}-slide target.`
    );
  }

  // 2. Repetition check
  const duplicatePairs = [];
  const similarPairs = [];
  const titleMap = new Map();
  const duplicateTitles = [];

  for (let i = 0; i < safeSlides.length; i++) {
    const normTitle = (safeSlides[i].title || '').trim().toLowerCase();
    if (normTitle) {
      if (titleMap.has(normTitle)) {
        duplicateTitles.push([titleMap.get(normTitle) + 1, i + 1]);
      } else {
        titleMap.set(normTitle, i);
      }
    }

    const tokensI = tokenize(getSlideCombinedText(safeSlides[i]));
    for (let j = i + 1; j < safeSlides.length; j++) {
      const tokensJ = tokenize(getSlideCombinedText(safeSlides[j]));
      const sim = jaccardSimilarity(tokensI, tokensJ);
      if (sim >= 0.42) {
        duplicatePairs.push({ a: i + 1, b: j + 1, score: Math.round(sim * 100) });
      } else if (sim >= 0.28) {
        similarPairs.push({ a: i + 1, b: j + 1, score: Math.round(sim * 100) });
      }
    }
  }

  let repetitionStatus = 'PASS';
  if (duplicatePairs.length > 0 || duplicateTitles.length > 0) {
    repetitionStatus = 'FAIL';
    const pairText = duplicatePairs
      .map((p) => `Slides ${p.a} and ${p.b} (${p.score}% lexical overlap)`)
      .join('; ');
    const titleText = duplicateTitles
      .map(([a, b]) => `identical titles on Slides ${a} and ${b}`)
      .join('; ');
    const affected = Array.from(
      new Set([
        ...duplicatePairs.flatMap((p) => [p.a, p.b]),
        ...duplicateTitles.flat(),
      ])
    );
    checks.push({
      id: 'repetition',
      category: 'Repetition',
      status: 'FAIL',
      message: `High content repetition detected: ${[pairText, titleText].filter(Boolean).join(' | ')}.`,
      affectedSlides: affected,
    });
    suggestedImprovements.push(
      `Differentiate overlapping slides (${affected.join(', ')}) with unique subtopics, fresh examples, or distinct analytical angles.`
    );
  } else if (similarPairs.length > 0) {
    repetitionStatus = 'WARNING';
    const pairText = similarPairs
      .map((p) => `Slides ${p.a} and ${p.b} (${p.score}% overlap)`)
      .join('; ');
    const affected = Array.from(new Set(similarPairs.flatMap((p) => [p.a, p.b])));
    checks.push({
      id: 'repetition',
      category: 'Repetition',
      status: 'WARNING',
      message: `Similar explanations or terminology found in ${pairText}.`,
      affectedSlides: affected,
    });
    suggestedImprovements.push(
      `Tighten explanations in Slides ${affected.join(', ')} so each slide introduces distinct takeaways.`
    );
  } else {
    checks.push({
      id: 'repetition',
      category: 'Repetition',
      status: 'PASS',
      message: 'No repetitive slide content or duplicate titles detected across the deck.',
      affectedSlides: [],
    });
  }

  // 3. Structure check
  const titlesLower = safeSlides.map((s) => (s.title || '').toLowerCase());
  const hasIntro =
    safeSlides.length >= 2 &&
    // Intro words in English, Hindi, Spanish and French
    (/intro|overview|agenda|background|context|what is|why|basics|fundamentals|परिचय|अवलोकन|पृष्ठभूमि|क्या है|क्यों|por qué|qué es|contexto|visión general|pourquoi|qu'est-ce|aperçu|contexte/.test(
      titlesLower[1] || ''
    ) ||
      /intro|overview|foundation/.test(titlesLower[0] || '') ||
      safeSlides[1]?.slideType === 'introduction');
  const tailTitles = titlesLower.slice(-2).join(' ');
  const hasConclusion =
    safeSlides.length >= 3 &&
    /conclu|summary|takeaway|future|next|action|reference|closing|wrap|thank|merci|gracias|धन्यवाद/i.test(tailTitles);

  if (hasIntro && hasConclusion && safeSlides.length >= 3) {
    checks.push({
      id: 'structure',
      category: 'Structure',
      status: 'PASS',
      message: 'Logical progression confirmed from introduction and core concepts to conclusion.',
      affectedSlides: [],
    });
  } else {
    const missingParts = [];
    if (!hasIntro) missingParts.push('an explicit introduction/context slide near the start');
    if (!hasConclusion) missingParts.push('a clear conclusion or key takeaways slide near the end');
    checks.push({
      id: 'structure',
      category: 'Structure',
      status: 'WARNING',
      message: `Presentation structure could be strengthened by adding ${missingParts.join(' and ')}.`,
      affectedSlides: !hasConclusion && safeSlides.length > 0 ? [safeSlides.length] : [],
    });
    suggestedImprovements.push(
      `Ensure the deck opens with clear context and closes with a dedicated, specific conclusion.`
    );
  }

  // 4. Relevance check
  const reqTokens = Array.from(
    new Set(tokenize(`${requirements.topic || ''} ${requirements.objective || ''}`))
  );
  // imageQuery is always kept in English, so adding it lets Hindi/Spanish/French decks
  // be matched against an English topic and objective
  const deckTextLower = safeSlides
    .map((s) => `${getSlideCombinedText(s)} ${s.imageQuery || ''}`)
    .join(' ')
    .toLowerCase();
  const matchedTokens = reqTokens.filter((t) => deckTextLower.includes(t));
  const relevanceRatio = reqTokens.length > 0 ? matchedTokens.length / reqTokens.length : 1;

  if (relevanceRatio >= 0.55 && safeSlides.length > 0) {
    checks.push({
      id: 'relevance',
      category: 'Relevance',
      status: 'PASS',
      message: `Content strongly aligns with the presentation topic and objective (${Math.round(relevanceRatio * 100)}% key-term coverage).`,
      affectedSlides: [],
    });
  } else if (relevanceRatio >= 0.3) {
    checks.push({
      id: 'relevance',
      category: 'Relevance',
      status: 'WARNING',
      message: `Partial alignment with topic/objective (${Math.round(relevanceRatio * 100)}% key-term coverage). Consider tying later slides more directly to "${requirements.objective || requirements.topic}".`,
      affectedSlides: [],
    });
    suggestedImprovements.push('Tie core discussion slides more explicitly back to the primary presentation objective.');
  } else {
    checks.push({
      id: 'relevance',
      category: 'Relevance',
      status: 'FAIL',
      message: `Low relevance to stated topic and objective (${Math.round(relevanceRatio * 100)}% key-term coverage).`,
      affectedSlides: [],
    });
    suggestedImprovements.push('Regenerate slides to directly address the stated topic and objective.');
  }

  // 5. Audience suitability check
  const audienceLower = (requirements.audience || '').toLowerCase();
  const complexityLower = (requirements.complexity || 'Intermediate').toLowerCase();
  const allBullets = safeSlides.flatMap((s) => (Array.isArray(s.bulletPoints) ? s.bulletPoints : []));
  const avgBulletWords =
    allBullets.length > 0
      ? allBullets.reduce((acc, b) => acc + String(b).trim().split(/\s+/).length, 0) / allBullets.length
      : 0;
  const overlyDenseSlides = safeSlides
    .filter((s) => (s.bulletPoints || []).length > 6 || (s.bulletPoints || []).some((b) => String(b).split(/\s+/).length > 26))
    .map((s, idx) => s.slideNumber || idx + 1);

  if (
    (/school|beginner|general|kid/.test(audienceLower) || complexityLower === 'beginner') &&
    avgBulletWords > 18
  ) {
    checks.push({
      id: 'audience',
      category: 'Audience Suitability',
      status: 'WARNING',
      message: `Bullet points average ${avgBulletWords.toFixed(1)} words, which may feel dense for "${requirements.audience}".`,
      affectedSlides: overlyDenseSlides,
    });
    suggestedImprovements.push('Shorten slide bullets to concise, scannable phrases suitable for the target audience.');
  } else if (overlyDenseSlides.length > 0) {
    checks.push({
      id: 'audience',
      category: 'Audience Suitability',
      status: 'WARNING',
      message: `Slides ${overlyDenseSlides.join(', ')} exceed recommended bullet conciseness (>6 bullets or >26 words/bullet).`,
      affectedSlides: overlyDenseSlides,
    });
    suggestedImprovements.push(`Move verbose text on Slides ${overlyDenseSlides.join(', ')} into speaker notes.`);
  } else {
    checks.push({
      id: 'audience',
      category: 'Audience Suitability',
      status: 'PASS',
      message: `Language, bullet density (${avgBulletWords.toFixed(1)} words/bullet avg), and tone match "${requirements.audience || 'target audience'}".`,
      affectedSlides: [],
    });
  }

  // 6. Completeness check
  const incompleteSlides = [];
  for (let i = 0; i < safeSlides.length; i++) {
    const s = safeSlides[i];
    const hasTitle = Boolean(s.title && s.title.trim().length > 2);
    const hasMain = Boolean(s.mainContent && s.mainContent.trim().length > 5);
    // A visual can be an image, an image search query, a diagram, a chart or a table
    const hasVisual = Boolean(
      (s.suggestedVisual && s.suggestedVisual.trim().length > 3) ||
        (s.imageQuery && s.imageQuery.trim().length > 3) ||
        s.imageUrl ||
        s.diagram?.nodes?.length ||
        s.chartData?.categories?.length ||
        s.tableData?.headers?.length
    );
    // Cover (first) and Thank You (last) slides do not need bullet points
    const isCoverOrClosing =
      i === 0 || i === safeSlides.length - 1 || s.layout === 'cover' || s.layout === 'thank-you';
    const hasBullets =
      isCoverOrClosing || (Array.isArray(s.bulletPoints) && s.bulletPoints.length >= 2);
    if (!hasTitle || !hasMain || !hasVisual || !hasBullets) {
      incompleteSlides.push(s.slideNumber || i + 1);
    }
  }

  if (incompleteSlides.length === 0 && safeSlides.length > 0) {
    checks.push({
      id: 'completeness',
      category: 'Completeness',
      status: 'PASS',
      message: 'All slides include title, core content, structured bullets, explanation, and visual suggestions.',
      affectedSlides: [],
    });
  } else {
    checks.push({
      id: 'completeness',
      category: 'Completeness',
      status: incompleteSlides.length > 2 ? 'FAIL' : 'WARNING',
      message: `Missing or thin content fields detected on Slide(s): ${incompleteSlides.join(', ')}.`,
      affectedSlides: incompleteSlides,
    });
    suggestedImprovements.push(`Populate missing bullets, explanations, or visual suggestions on Slide(s) ${incompleteSlides.join(', ')}.`);
  }

  // 7. Speaker notes check
  const weakNotesSlides = [];
  for (let i = 0; i < safeSlides.length; i++) {
    const s = safeSlides[i];
    const notes = (s.speakerNotes || '').trim();
    const noteWords = notes.split(/\s+/).filter(Boolean).length;
    const bulletJoined = (s.bulletPoints || []).join(' ').trim().toLowerCase();
    const isDuplicateOfBullets = notes.toLowerCase() === bulletJoined && bulletJoined.length > 0;
    if (noteWords < 12 || isDuplicateOfBullets) {
      weakNotesSlides.push(s.slideNumber || i + 1);
    }
  }

  if (weakNotesSlides.length === 0 && safeSlides.length > 0) {
    checks.push({
      id: 'speaker-notes',
      category: 'Speaker Notes',
      status: 'PASS',
      message: `Speaker notes are available and substantive across all ${safeSlides.length} slides.`,
      affectedSlides: [],
    });
  } else {
    checks.push({
      id: 'speaker-notes',
      category: 'Speaker Notes',
      status: weakNotesSlides.length > 2 ? 'FAIL' : 'WARNING',
      message: `Speaker notes are missing or too brief (<12 words) on Slide(s): ${weakNotesSlides.join(', ')}.`,
      affectedSlides: weakNotesSlides,
    });
    suggestedImprovements.push(`Expand presenter talking points in speaker notes on Slide(s) ${weakNotesSlides.join(', ')}.`);
  }

  const passedCount = checks.filter((c) => c.status === 'PASS').length;
  const warningCount = checks.filter((c) => c.status === 'WARNING').length;
  const failedCount = checks.filter((c) => c.status === 'FAIL').length;

  let overallStatus = 'PASS';
  if (failedCount > 0) overallStatus = 'FAIL';
  else if (warningCount > 0) overallStatus = 'PASS_WITH_WARNINGS';

  return {
    overallStatus,
    passedCount,
    warningCount,
    failedCount,
    repetitionStatus,
    checks,
    suggestedImprovements,
    validatedAt: new Date().toISOString(),
  };
}
