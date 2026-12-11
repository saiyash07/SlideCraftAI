export const SUPPORTED_LANGUAGES = [
  {
    name: 'English',
    code: 'en',
    nativeName: 'English',
    wikiHost: 'en.wikipedia.org',
    greeting: 'Hello! Let’s create something awesome!',
    subGreeting: 'Ready to craft clear, visual slides in English.',
  },
  {
    name: 'Hindi',
    code: 'hi',
    nativeName: 'हिन्दी',
    wikiHost: 'hi.wikipedia.org',
    greeting: 'नमस्ते! आइए कुछ बेहतरीन और प्रभावशाली बनाते हैं!',
    subGreeting: 'आपकी पूरी प्रस्तुति स्पष्ट हिन्दी में तैयार की जाएगी।',
  },
  {
    name: 'Spanish',
    code: 'es',
    nativeName: 'Español',
    wikiHost: 'es.wikipedia.org',
    greeting: '¡Hola! ¡Vamos a crear algo increíble!',
    subGreeting: 'Cada diapositiva se generará completamente en español.',
  },
  {
    name: 'French',
    code: 'fr',
    nativeName: 'Français',
    wikiHost: 'fr.wikipedia.org',
    greeting: 'Bonjour ! Créons quelque chose d’exceptionnel !',
    subGreeting: 'Votre présentation sera rédigée intégralement en français.',
  },
];

export function getLanguageConfig(language = 'English') {
  const key = String(language || 'English').trim().toLowerCase();
  return (
    SUPPORTED_LANGUAGES.find(
      (l) => l.name.toLowerCase() === key || l.code === key || l.nativeName.toLowerCase() === key
    ) || SUPPORTED_LANGUAGES[0]
  );
}

export const DEPTH_PROFILES = {
  Brief: {
    name: 'Brief',
    bulletMin: 2,
    bulletMax: 3,
    maxWordsPerBullet: 11,
    includeExplanation: true,
    includeExample: false,
    noteSentences: 1,
    directive:
      'Executive brevity: headline takeaway + 2–3 crisp bullets (max 10 words each). Zero filler.',
  },
  Moderate: {
    name: 'Moderate',
    bulletMin: 3,
    bulletMax: 4,
    maxWordsPerBullet: 16,
    includeExplanation: true,
    includeExample: true,
    noteSentences: 2,
    directive:
      'Balanced substance: clear thesis statement, 3–4 informative bullets with context, and a concrete example.',
  },
  Detailed: {
    name: 'Detailed',
    bulletMin: 4,
    bulletMax: 5,
    maxWordsPerBullet: 22,
    includeExplanation: true,
    includeExample: true,
    noteSentences: 3,
    directive:
      'Rich analytical depth: 4–5 evidence-backed bullets with specific mechanisms/figures, structured example, and 3-sentence speaker script.',
  },
  Comprehensive: {
    name: 'Comprehensive',
    bulletMin: 4,
    bulletMax: 6,
    maxWordsPerBullet: 26,
    includeExplanation: true,
    includeExample: true,
    noteSentences: 4,
    directive:
      'Exhaustive studio rigor: multi-angle synthesis, 4–6 quantified points, case comparisons, constraints/risks, and detailed speaker notes.',
  },
};

export const LOCALIZED_DECK_CHROME = {
  English: {
    kicker: 'PRESENTATION STUDIO',
    partLabel: 'Part',
    thankYouTitle: 'Thank You!',
    thankYouSubtitle: 'Thank you for your time and attention — Questions & Discussion',
    thankYouNotes: 'Thank the audience for their attention and open the floor for questions and discussion.',
  },
  Hindi: {
    kicker: 'प्रस्तुति स्टूडियो',
    partLabel: 'भाग',
    thankYouTitle: 'धन्यवाद!',
    thankYouSubtitle: 'आपके समय और ध्यान के लिए धन्यवाद — प्रश्न एवं चर्चा',
    thankYouNotes: 'श्रोताओं को उनके समय और ध्यान के लिए धन्यवाद दें तथा प्रश्न-उत्तर सत्र आमंत्रित करें।',
  },
  Spanish: {
    kicker: 'ESTUDIO DE PRESENTACIÓN',
    partLabel: 'Parte',
    thankYouTitle: '¡Gracias!',
    thankYouSubtitle: 'Gracias por su tiempo y atención — Preguntas y Debate',
    thankYouNotes: 'Agradezca al público por su atención y abra el espacio para preguntas y comentarios.',
  },
  French: {
    kicker: 'STUDIO DE PRÉSENTATION',
    partLabel: 'Partie',
    thankYouTitle: 'Merci !',
    thankYouSubtitle: 'Merci pour votre attention — Questions & Échanges',
    thankYouNotes: 'Remerciez le public pour son attention et ouvrez la séance aux questions et échanges.',
  },
};

export function getDeckChrome(language = 'English') {
  const cfg = getLanguageConfig(language);
  return LOCALIZED_DECK_CHROME[cfg.name] || LOCALIZED_DECK_CHROME.English;
}

const TRANSLATION_CACHE = new Map();

const ALLOWED_HINDI_TOKENS = new Set([
  'AI', 'ML', 'DL', 'LLM', 'NLP', 'API', 'URL', 'PDF', 'PPTX', 'JSON', 'HTML', 'CSS', 'SQL',
  'CPU', 'GPU', 'RAM', 'USB', 'LED', 'LCD', 'EV', 'AC', 'DC', 'UV', 'UVA', 'UVB', 'UVC', 'IR',
  'DNA', 'RNA', 'MRI', 'CT', 'ECG', 'ICU', 'EHR', 'FHIR', 'WHO', 'UN', 'SDG', 'NASA', 'ISRO',
  'ESA', 'FDA', 'CE', 'CO2', 'H2O', 'O2', 'N2', 'CH4', 'NO2', 'SO2', 'PM2.5', 'PM10',
  'BESS', 'LFP', 'V2G', 'RTC', 'SEO', 'CRO', 'ROI', 'LTV', 'CAC', 'B2B', 'B2C', 'D2C',
  'SaaS', 'UGC', 'GA4', 'KPI', 'OKR', 'GDP', 'IT', 'IoT', 'AR', 'VR', 'GPS', 'GIS',
  'kW', 'MW', 'GW', 'TW', 'kWh', 'MWh', 'GWh', 'kg', 'km', 'cm', 'mm', 'mg', 'ml', 'ha',
  'ppm', 'ppb', 'pH', 'dB', 'Hz', 'MHz', 'GHz', 'ms', 'nm', 'x',
]);

const COMMON_UPPERCASE_ENGLISH_WORDS = new Set([
  'THE', 'AND', 'FOR', 'NOT', 'ARE', 'BUT', 'YOU', 'ALL', 'ANY', 'CAN', 'HER', 'WAS', 'ONE',
  'OUR', 'OUT', 'DAY', 'GET', 'HAS', 'HIM', 'HIS', 'HOW', 'ITS', 'MAY', 'NEW', 'NOW', 'OLD',
  'SEE', 'TWO', 'WAY', 'WHO', 'DID', 'LET', 'PUT', 'SAY', 'SHE', 'TOO', 'USE', 'WHY', 'PART',
  'SLIDE', 'TITLE', 'NOTE', 'NOTES', 'INTRO', 'DATA', 'TEST', 'CASE', 'STEP', 'TIPS', 'FACT',
  'REAL', 'LIFE', 'HOME', 'WORK', 'TIME', 'YEAR', 'MORE', 'MOST', 'VERY', 'WITH', 'FROM',
  'THAT', 'THIS', 'WHAT', 'WHEN', 'HERE', 'BEEN', 'HAVE', 'WILL', 'INTO', 'OVER', 'SUCH',
  'THEM', 'THEN', 'THEY', 'WERE', 'YOUR', 'EACH', 'MAKE', 'LIKE', 'THAN', 'ONLY', 'SOME',
  'BACK', 'ALSO', 'WELL', 'EVEN', 'WANT', 'NEXT', 'DEEP', 'DIVE', 'KEY', 'CORE',
]);

/**
 * Finds English words/phrases that should not remain untranslated in Hindi text.
 * Preserves legitimate short acronyms (AI, NASA, ISRO) and SI units/chemical formulas (CO2, GW, kWh).
 */
export function findEnglishLeaksInHindi(text = '') {
  const withoutUrls = String(text || '').replace(/https?:\/\/\S+/gi, ' ');
  const tokens = withoutUrls.match(/(?<![A-Za-z0-9])[A-Za-z][A-Za-z0-9'.-]*/g) || [];
  const leaks = [];

  for (const rawTok of tokens) {
    const tok = rawTok.replace(/^[.'-]+|[.'-]+$/g, '');
    if (!tok) continue;
    if (ALLOWED_HINDI_TOKENS.has(tok) || ALLOWED_HINDI_TOKENS.has(tok.toUpperCase() === tok ? tok : '')) {
      continue;
    }
    // Allow single uppercase letters like "D" in "विटामिन D"
    if (tok.length === 1 && /^[A-Z]$/.test(tok)) {
      continue;
    }
    // Allow short all-caps acronyms (2-5 chars) unless they are common English words
    if (/^[A-Z0-9]{2,5}(?:-[A-Z0-9]{1,4})?$/.test(tok) && !COMMON_UPPERCASE_ENGLISH_WORDS.has(tok)) {
      continue;
    }
    leaks.push(tok);
  }

  // Also flag consecutive all-caps words like "CLIMATE CHANGE" or "RENEWABLE ENERGY"
  if (/\b[A-Z]{2,}\s+[A-Z]{2,}\b/.test(withoutUrls)) {
    const multiCap = withoutUrls.match(/\b[A-Z]{2,}(?:\s+[A-Z]{2,})+\b/g) || [];
    for (const phrase of multiCap) {
      leaks.push(phrase);
    }
  }

  return leaks;
}

async function fetchSingleTranslation(raw, sl = 'auto', tl = 'hi') {
  const cacheKey = `${sl}->${tl}::${raw}`;
  if (TRANSLATION_CACHE.has(cacheKey)) {
    return TRANSLATION_CACHE.get(cacheKey);
  }

  // 1. Try fast public Google Translate gtx endpoint
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3800);
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${encodeURIComponent(
      sl
    )}&tl=${encodeURIComponent(tl)}&dt=t&q=${encodeURIComponent(raw)}`;
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data?.[0])) {
        const translated = data[0].map((part) => part?.[0] || '').join('').trim();
        if (translated) {
          TRANSLATION_CACHE.set(cacheKey, translated);
          return translated;
        }
      }
    }
  } catch {
    // fall through to MyMemory
  }

  // 2. Fallback to MyMemory free translation endpoint (chunked so long notes are never truncated)
  try {
    const chunks = [];
    if (raw.length <= 450) {
      chunks.push(raw);
    } else {
      const sentences = raw.split(/(?<=[.!?।])\s+/);
      let current = '';
      for (const sent of sentences) {
        if ((current + ' ' + sent).trim().length > 440) {
          if (current) chunks.push(current.trim());
          current = sent.slice(0, 440);
        } else {
          current = `${current} ${sent}`.trim();
        }
      }
      if (current) chunks.push(current.trim());
    }

    const outParts = [];
    for (const chunk of chunks) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 3800);
      const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
        chunk
      )}&langpair=en|${encodeURIComponent(tl)}`;
      const res = await fetch(url, { signal: controller.signal });
      clearTimeout(timer);
      if (res.ok) {
        const data = await res.json();
        const translated = String(data?.responseData?.translatedText || '').trim();
        if (translated && !translated.includes('MYMEMORY WARNING')) {
          outParts.push(translated);
        } else {
          outParts.push(chunk);
        }
      } else {
        outParts.push(chunk);
      }
    }
    const joined = outParts.join(' ').trim();
    if (joined && joined !== raw) {
      TRANSLATION_CACHE.set(cacheKey, joined);
      return joined;
    }
  } catch {
    // keep raw if offline
  }

  return raw;
}

export async function translateTextToTarget(text = '', targetLanguage = 'English') {
  const cfg = getLanguageConfig(targetLanguage);
  const raw = String(text || '').trim();
  if (!raw || cfg.code === 'en') return raw;

  if (cfg.name === 'Hindi') {
    const hasDevanagari = /[\u0900-\u097F]/.test(raw);
    if (hasDevanagari) {
      // Mixed Hindi + English: translate each contiguous English/Latin span with sl=en
      // so Google Translate does not leave English phrases intact under sl=auto.
      const parts = raw.split(/([\u0900-\u097F][\u0900-\u097F\s,.;:!?।'"()\-–—0-9]*)/);
      const rebuilt = await Promise.all(
        parts.map(async (segment) => {
          if (!segment) return '';
          if (findEnglishLeaksInHindi(segment).length === 0) return segment;
          const leadingSpace = segment.match(/^\s*/)?.[0] || '';
          const trailingSpace = segment.match(/\s*$/)?.[0] || '';
          const trimmed = segment.trim();
          const translated = await fetchSingleTranslation(trimmed, 'en', 'hi');
          return `${leadingSpace}${translated}${trailingSpace}`;
        })
      );
      let combined = rebuilt.join('').replace(/\s{2,}/g, ' ').trim();
      // Remove duplicate parenthetical glosses created when "(EnglishWord)" translates to same Hindi word
      combined = combined.replace(/([\u0900-\u097F]+)\s*\(\1\)/g, '$1');
      return combined || raw;
    }

    // Pure Latin text -> translate explicitly from English (or auto fallback) to Hindi
    const direct = await fetchSingleTranslation(raw, 'en', 'hi');
    if (direct && direct !== raw) return direct;
    return fetchSingleTranslation(raw, 'auto', 'hi');
  }

  return fetchSingleTranslation(raw, 'auto', cfg.code);
}

function needsTranslation(text = '', targetLanguage = 'English') {
  const cfg = getLanguageConfig(targetLanguage);
  const s = String(text || '').trim();
  if (!s || cfg.code === 'en') return false;
  if (cfg.name === 'Hindi') {
    return findEnglishLeaksInHindi(s).length > 0;
  }
  // For Spanish / French: translate if English stopwords or no target-language markers are found
  const words = s
    .toLowerCase()
    .replace(/[^a-záéíóúüñàâçèêëîïôùûœæ\s]/gi, ' ')
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return false;
  const engHits = words.filter((w) =>
    ENGLISH_STOPWORDS.has(w) || ['is', 'are', 'of', 'in', 'to', 'on', 'by', 'importance', 'benefits', 'sunlight', 'water', 'trees'].includes(w)
  ).length;
  if (engHits > 0) return true;
  const hintSet = cfg.name === 'Spanish' ? SPANISH_HINTS : FRENCH_HINTS;
  const targetHits = words.filter((w) => hintSet.has(w)).length;
  const hasAccents =
    cfg.name === 'Spanish'
      ? /[áéíóúüñ¿¡]/i.test(s)
      : /[àâçéèêëîïôûùüœæ]/i.test(s);
  return targetHits === 0 && !hasAccents;
}

/**
 * Translates every visible text field in a presentation into the target language
 * while keeping imageQuery in English for photography search.
 */
export async function translateDeckStrictly(deck, targetLanguage = 'English') {
  const cfg = getLanguageConfig(targetLanguage);
  if (!deck || cfg.code === 'en') return deck;

  const t = async (val) => {
    if (!val) return val;
    if (!needsTranslation(val, cfg.name)) return val;
    return translateTextToTarget(val, cfg.name);
  };

  const [translatedTitle, translatedSubtitle] = await Promise.all([
    t(deck.title),
    t(deck.subtitle),
  ]);

  const slides = await Promise.all(
    (deck.slides || []).map(async (s) => {
      const [
        title,
        mainContent,
        explanation,
        example,
        speakerNotes,
        imageCaption,
        bulletPoints,
      ] = await Promise.all([
        t(s.title),
        t(s.mainContent),
        t(s.explanation),
        t(s.example),
        t(s.speakerNotes),
        t(s.imageCaption),
        Promise.all((s.bulletPoints || []).map((b) => t(b))),
      ]);

      let diagram = s.diagram || null;
      if (diagram && Array.isArray(diagram.nodes)) {
        const dTitle = await t(diagram.title);
        const nodes = await Promise.all(
          diagram.nodes.map(async (n) => ({
            label: await t(n.label),
            detail: await t(n.detail),
          }))
        );
        diagram = { ...diagram, title: dTitle, nodes };
      }

      let chartData = s.chartData || null;
      if (chartData && Array.isArray(chartData.categories)) {
        const cTitle = await t(chartData.title);
        const categories = await Promise.all(chartData.categories.map((c) => t(c)));
        const series = await Promise.all(
          (chartData.series || []).map(async (ser) => ({
            ...ser,
            name: await t(ser.name),
          }))
        );
        chartData = { ...chartData, title: cTitle, categories, series };
      }

      let tableData = s.tableData || null;
      if (tableData && (Array.isArray(tableData.headers) || Array.isArray(tableData.rows))) {
        const tTitle = await t(tableData.title);
        const headers = await Promise.all((tableData.headers || []).map((h) => t(h)));
        const rows = await Promise.all(
          (tableData.rows || []).map((row) =>
            Array.isArray(row) ? Promise.all(row.map((cell) => t(cell))) : t(row)
          )
        );
        tableData = { ...tableData, title: tTitle, headers, rows };
      }

      return {
        ...s,
        title,
        mainContent,
        bulletPoints,
        explanation,
        example,
        speakerNotes,
        imageCaption,
        diagram,
        chartData,
        tableData,
      };
    })
  );

  return {
    ...deck,
    title: translatedTitle,
    subtitle: translatedSubtitle,
    language: cfg.name,
    slides,
  };
}

/**
 * Ensures imageCaption fields populated by stock photo APIs (Unsplash, Wikimedia, etc.)
 * are translated into the target language, falling back to the localized slide title if offline.
 */
export async function localizeSlideImageCaptions(slides = [], targetLanguage = 'English') {
  const cfg = getLanguageConfig(targetLanguage);
  if (!Array.isArray(slides) || cfg.code === 'en') return slides;

  return Promise.all(
    slides.map(async (s) => {
      const cap = String(s?.imageCaption || '').trim();
      if (!cap) return s;
      if (!needsTranslation(cap, cfg.name)) return s;
      const translated = await translateTextToTarget(cap, cfg.name);
      const safeCaption = needsTranslation(translated, cfg.name)
        ? String(s.title || '').trim() || translated
        : translated;
      return {
        ...s,
        imageCaption: safeCaption,
      };
    })
  );
}

export function getDepthProfile(depth = 'Moderate') {
  return DEPTH_PROFILES[depth] || DEPTH_PROFILES.Moderate;
}

export function buildLanguagePromptInstruction(language = 'English') {
  const cfg = getLanguageConfig(language);
  if (cfg.name === 'English') {
    return 'Write EVERY element in natural, clear English.';
  }
  return [
    `CRITICAL LANGUAGE REQUIREMENT — TARGET LANGUAGE: ${cfg.name} (${cfg.nativeName}).`,
    `Write 100% of the presentation strictly in ${cfg.name}:`,
    `- Presentation title, subtitle, every slide title, mainContent, bulletPoints, explanation, example, diagram title & node labels/details, chartData title/categories/series, tableData title/headers/rows, and speakerNotes MUST be written completely in fluent ${cfg.name}.`,
    '- Even if the input topic, audience, objective, or Wikipedia research notes are written in English, translate EVERY phrase, quote, and heading into natural ' + cfg.name + '.',
    '- Do NOT include English quotes, English subtitles, or English parenthetical translations like "(Solar Energy)" or "(Offshore)". Keep only short universal acronyms (AI, NASA, CO2) when strictly needed.',
    '- Keep ONLY "imageQuery" in concise English for stock-photo search.',
    cfg.name === 'Hindi'
      ? '- Use natural Devanagari script (देवनागरी) throughout every line with zero Romanized Hinglish or untranslated English lines.'
      : `- Use accurate diacritics and idiomatic ${cfg.name} throughout every line.`,
  ].join('\n');
}

const ENGLISH_STOPWORDS = new Set([
  'the', 'and', 'with', 'for', 'that', 'this', 'from', 'are', 'which', 'into',
  'through', 'using', 'their', 'about', 'what', 'why', 'how', 'slides', 'presentation',
]);

const SPANISH_HINTS = new Set([
  'el', 'la', 'los', 'las', 'de', 'del', 'en', 'y', 'para', 'con', 'por', 'una', 'un',
  'como', 'sobre', 'hacia', 'entre', 'desde', 'qué', 'cómo', 'más', 'sus', 'impacto',
]);

const FRENCH_HINTS = new Set([
  'le', 'la', 'les', 'de', 'des', 'du', 'en', 'et', 'pour', 'avec', 'par', 'une', 'un',
  'dans', 'sur', 'entre', 'vers', 'comment', 'impacts', 'données', 'système', 'stratégie',
]);

function collectSlideTextEntries(s) {
  const entries = [
    ['title', s.title],
    ['mainContent', s.mainContent],
    ['explanation', s.explanation],
    ['example', s.example],
    ['speakerNotes', s.speakerNotes],
    ['imageCaption', s.imageCaption],
  ];
  if (Array.isArray(s.bulletPoints)) {
    s.bulletPoints.forEach((b, idx) => entries.push([`bulletPoints[${idx}]`, b]));
  }
  if (s.diagram) {
    entries.push(['diagram.title', s.diagram.title]);
    (s.diagram.nodes || []).forEach((n, idx) => {
      entries.push([`diagram.nodes[${idx}].label`, n?.label]);
      entries.push([`diagram.nodes[${idx}].detail`, n?.detail]);
    });
  }
  if (s.chartData) {
    entries.push(['chartData.title', s.chartData.title]);
    (s.chartData.categories || []).forEach((c, idx) => entries.push([`chartData.categories[${idx}]`, c]));
    (s.chartData.series || []).forEach((ser, idx) => entries.push([`chartData.series[${idx}].name`, ser?.name]));
  }
  if (s.tableData) {
    entries.push(['tableData.title', s.tableData.title]);
    (s.tableData.headers || []).forEach((h, idx) => entries.push([`tableData.headers[${idx}]`, h]));
    (s.tableData.rows || []).forEach((row, rIdx) => {
      if (Array.isArray(row)) {
        row.forEach((cell, cIdx) => entries.push([`tableData.rows[${rIdx}][${cIdx}]`, cell]));
      }
    });
  }
  return entries.filter(([, val]) => typeof val === 'string' && val.trim().length > 0);
}

/**
 * Inspects generated slides and verifies whether every individual field adheres to the requested language.
 * Returns { valid, targetLanguage, score, issues: [{ slideNumber, field, reason }] }.
 */
export function checkDeckLanguageConsistency(presentation, targetLanguage = 'English') {
  const cfg = getLanguageConfig(targetLanguage);
  const slides = Array.isArray(presentation?.slides) ? presentation.slides : [];
  if (slides.length === 0) {
    return { valid: false, targetLanguage: cfg.name, score: 0, issues: [{ slideNumber: 0, reason: 'No slides found.' }] };
  }

  if (cfg.code === 'en') {
    return { valid: true, targetLanguage: cfg.name, score: 100, issues: [] };
  }

  const issues = [];
  const slidesWithIssues = new Set();

  if (cfg.name === 'Hindi') {
    for (const [field, val] of [['deck.title', presentation?.title], ['deck.subtitle', presentation?.subtitle]]) {
      if (val && findEnglishLeaksInHindi(val).length > 0) {
        issues.push({
          slideNumber: 0,
          field,
          reason: `${field} contains untranslated English text (${findEnglishLeaksInHindi(val).slice(0, 4).join(', ')}).`,
        });
      }
    }
  }

  for (let i = 0; i < slides.length; i++) {
    const s = slides[i];
    const entries = collectSlideTextEntries(s);

    if (cfg.name === 'Hindi') {
      const slideLeaks = [];
      for (const [field, val] of entries) {
        const leaks = findEnglishLeaksInHindi(val);
        if (leaks.length > 0) {
          slideLeaks.push({ field, leaks });
        }
      }
      if (slideLeaks.length > 0) {
        slidesWithIssues.add(i + 1);
        const first = slideLeaks[0];
        issues.push({
          slideNumber: i + 1,
          field: first.field,
          reason: `Slide ${i + 1} (${first.field}) contains English words in Hindi mode: ${first.leaks.slice(0, 5).join(', ')}.`,
        });
      }
      continue;
    }

    if (cfg.name === 'Spanish' || cfg.name === 'French') {
      const combined = entries.map(([, v]) => v).join(' ');
      const words = combined
        .toLowerCase()
        .replace(/[^a-záéíóúüñàâçèêëîïôùûœæ\s]/gi, ' ')
        .split(/\s+/)
        .filter(Boolean);
      const hintSet = cfg.name === 'Spanish' ? SPANISH_HINTS : FRENCH_HINTS;
      const targetHits = words.filter((w) => hintSet.has(w)).length;
      const engHits = words.filter((w) => ENGLISH_STOPWORDS.has(w)).length;
      const hasAccents =
        cfg.name === 'Spanish'
          ? /[áéíóúüñ¿¡]/i.test(combined)
          : /[àâçéèêëîïôûùüœæ]/i.test(combined);
      const hasEnglishLine = entries.some(([, val]) => {
        const wList = val
          .toLowerCase()
          .replace(/[^a-záéíóúüñàâçèêëîïôùûœæ\s]/gi, ' ')
          .split(/\s+/)
          .filter(Boolean);
        if (wList.length < 4) return false;
        const eH = wList.filter((w) => ENGLISH_STOPWORDS.has(w)).length;
        const tH = wList.filter((w) => hintSet.has(w)).length;
        const acc = cfg.name === 'Spanish' ? /[áéíóúüñ¿¡]/i.test(val) : /[àâçéèêëîïôûùüœæ]/i.test(val);
        return eH >= 2 && tH === 0 && !acc;
      });
      if ((words.length >= 12 && targetHits === 0 && !hasAccents && engHits >= 2) || hasEnglishLine) {
        slidesWithIssues.add(i + 1);
        issues.push({
          slideNumber: i + 1,
          reason: `Slide ${i + 1} contains English text instead of ${cfg.name}.`,
        });
      }
    }
  }

  const passCount = Math.max(0, slides.length - slidesWithIssues.size);
  return {
    valid: issues.length === 0,
    targetLanguage: cfg.name,
    score: Math.round((passCount / slides.length) * 100),
    issues,
  };
}
