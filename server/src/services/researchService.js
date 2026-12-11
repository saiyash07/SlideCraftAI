import { getLanguageConfig } from './languageService.js';

const RESEARCH_CACHE = new Map();

const NOISE_SENTENCE_REGEX =
  /wiktionary|may refer to|disambiguation|free dictionary|boutique airline|census-designated|railway station|lower bebington|new ferry|isbn|citation needed|coordinate|postcode|zip code|headquartered in/i;

function sanitizeSnippet(text = '', maxLen = 600) {
  return String(text || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\[[^\]]*\]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

export function cleanSentence(text = '', maxChars = 155) {
  const s = String(text || '').replace(/\s+/g, ' ').trim();
  if (!s) return '';
  if (s.length <= maxChars) return s;
  const cut = s.slice(0, maxChars);
  const lastPeriod = cut.lastIndexOf('.');
  if (lastPeriod > maxChars * 0.55) {
    return cut.slice(0, lastPeriod + 1).trim();
  }
  const lastSpace = cut.lastIndexOf(' ');
  const trimmed = (lastSpace > 20 ? cut.slice(0, lastSpace) : cut).replace(/[,;:\-–—]+$/, '').trim();
  return `${trimmed}.`;
}

export function extractCoreSubject(topic = '') {
  return String(topic || '')
    .replace(/^(the\s+)?(importance|significance|benefits|advantages|disadvantages|role|impact|effects|future|overview|introduction|history|types|science|basics)\s+of\s+/i, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function isCleanArticle(title = '', text = '') {
  const t = String(title || '').toLowerCase();
  const body = String(text || '').toLowerCase();
  if (!body || body.length < 70) return false;
  if (t.includes('(disambiguation)') || t.startsWith('list of ') || t.startsWith('index of ')) return false;
  if (body.includes('may refer to:') || body.includes('look up ') && body.includes('wiktionary')) return false;
  return true;
}

async function fetchJsonWithTimeout(url, timeoutMs = 3800) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { 'User-Agent': 'SlideCraftAI/2.0 (Educational Presentation Studio)' },
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function fetchWikipediaSummary(title, host = 'en.wikipedia.org') {
  if (!title) return null;
  const url = `https://${host}/api/rest_v1/page/summary/${encodeURIComponent(title.replace(/\s+/g, '_'))}?redirect=true`;
  const data = await fetchJsonWithTimeout(url, 3200);
  if (!data || !data.extract || data.type === 'disambiguation') return null;
  if (!isCleanArticle(data.title, data.extract)) return null;
  return {
    title: data.title,
    url: data.content_urls?.desktop?.page || `https://${host}/wiki/${encodeURIComponent(data.title)}`,
    snippet: sanitizeSnippet(data.extract, 650),
    provider: 'Wikipedia',
  };
}

/**
 * Fetches rich multi-paragraph plaintext extract from the primary Wikipedia article
 * so every slide draws directly from verified subject-matter facts (never random disambiguation search hits).
 */
async function fetchWikipediaFullExtract(title, host = 'en.wikipedia.org') {
  if (!title) return null;
  const url = `https://${host}/w/api.php?action=query&prop=extracts&explaintext=1&exchars=4500&redirects=1&titles=${encodeURIComponent(
    title
  )}&format=json`;
  const data = await fetchJsonWithTimeout(url, 3600);
  const pages = Object.values(data?.query?.pages || {});
  const page = pages[0];
  if (!page || page.missing !== undefined || !page.extract) return null;
  if (!isCleanArticle(page.title, page.extract)) return null;

  const cleanExtract = String(page.extract)
    .replace(/==+[^=]+==+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  return {
    title: page.title,
    url: `https://${host}/wiki/${encodeURIComponent(String(page.title).replace(/\s+/g, '_'))}`,
    snippet: cleanExtract.slice(0, 3200),
    provider: 'Wikipedia Article',
  };
}

async function searchWikipediaArticles(query, host = 'en.wikipedia.org', limit = 4) {
  if (!query) return [];
  const url = `https://${host}/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
    query
  )}&srlimit=${limit + 4}&utf8=1&format=json`;
  const data = await fetchJsonWithTimeout(url, 3200);
  const items = data?.query?.search;
  if (!Array.isArray(items)) return [];

  const qLower = query.toLowerCase();
  return items
    .map((item) => ({
      title: item.title,
      url: `https://${host}/wiki/${encodeURIComponent(item.title.replace(/\s+/g, '_'))}`,
      snippet: sanitizeSnippet(item.snippet, 300),
      provider: 'Wikipedia Search',
    }))
    .filter((item) => {
      if (!isCleanArticle(item.title, item.snippet)) return false;
      if (NOISE_SENTENCE_REGEX.test(item.snippet) || NOISE_SENTENCE_REGEX.test(item.title)) return false;
      // Strongly prefer titles that match the core subject or general domain rather than unrelated proper nouns
      const tLow = item.title.toLowerCase();
      return tLow === qLower || tLow.includes(qLower) || qLower.split(/\s+/).some((w) => w.length > 3 && tLow.includes(w));
    })
    .slice(0, limit);
}

/**
 * Extracts user-provided subtopics, key metrics, and constraints from additionalInfo.
 */
export function parseAdditionalContext(additionalInfo = '', objective = '') {
  const combined = [additionalInfo, objective].filter(Boolean).join('\n');
  const lines = combined
    .split(/[\n•;]+/)
    .map((l) => l.trim())
    .filter((l) => l.length > 2);

  const metrics = (combined.match(/\b\d+(?:\.\d+)?%?(?:\s*(?:million|billion|GW|MW|kg|years|months|tons|°C|x))?/gi) || [])
    .slice(0, 8);

  return {
    userFocusPoints: lines.slice(0, 10),
    userMetrics: [...new Set(metrics)],
  };
}

function extractCleanSentences(text = '') {
  return String(text || '')
    .split(/(?<=[.!?।])\s+/)
    .map((sent) => sent.trim())
    .filter(
      (sent) =>
        sent.length >= 32 &&
        sent.length <= 240 &&
        !NOISE_SENTENCE_REGEX.test(sent) &&
        !/^[=\-\*]/.test(sent) &&
        !/^However,\s+according\s+to/i.test(sent)
    );
}

/**
 * Gathers topic-specific background facts and verifiable source references.
 * Prioritizes the primary topic article extract and rejects disambiguation/unrelated articles.
 */
async function fetchWikipediaLangLinkTitle(englishTitle, targetCode) {
  if (!englishTitle || !targetCode || targetCode === 'en') return null;
  const url = `https://en.wikipedia.org/w/api.php?action=query&prop=langlinks&lllang=${encodeURIComponent(
    targetCode
  )}&redirects=1&titles=${encodeURIComponent(englishTitle)}&format=json`;
  const data = await fetchJsonWithTimeout(url, 3200);
  const pages = Object.values(data?.query?.pages || {});
  const ll = pages[0]?.langlinks?.[0];
  return ll?.['*'] || null;
}

export async function gatherTopicResearch({
  topic,
  additionalInfo = '',
  objective = '',
  language = 'English',
  audience = 'General Audience',
}) {
  const cleanTopic = String(topic || '').trim();
  const coreSubject = extractCoreSubject(cleanTopic);
  const langCfg = getLanguageConfig(language);
  const cacheKey = `${cleanTopic.toLowerCase()}::${langCfg.code}`;

  const parsedUser = parseAdditionalContext(additionalInfo, objective);

  if (RESEARCH_CACHE.has(cacheKey)) {
    const cached = RESEARCH_CACHE.get(cacheKey);
    return {
      ...cached,
      userFocusPoints: parsedUser.userFocusPoints,
      userMetrics: parsedUser.userMetrics,
    };
  }

  let primaryResults = [];
  let searchResults = [];

  if (langCfg.code !== 'en') {
    // Resolve localized Wikipedia article via langlinks first so Hindi/Spanish/French facts are native!
    const [llCore, llFull] = await Promise.all([
      fetchWikipediaLangLinkTitle(coreSubject, langCfg.code),
      cleanTopic.toLowerCase() !== coreSubject.toLowerCase()
        ? fetchWikipediaLangLinkTitle(cleanTopic, langCfg.code)
        : Promise.resolve(null),
    ]);
    const localTitles = Array.from(new Set([llCore, llFull, coreSubject, cleanTopic].filter(Boolean)));
    const localTasks = localTitles.flatMap((t) => [
      fetchWikipediaFullExtract(t, langCfg.wikiHost),
      fetchWikipediaSummary(t, langCfg.wikiHost),
    ]);
    primaryResults = (await Promise.all(localTasks)).filter(Boolean);
    if (primaryResults.length === 0) {
      searchResults = await searchWikipediaArticles(llCore || coreSubject || cleanTopic, langCfg.wikiHost, 3);
    }
  }

  // Fallback to English Wikipedia if localized Wikipedia yielded insufficient facts (translation pass handles output)
  const localFactCount = [...primaryResults, ...searchResults].reduce(
    (acc, r) => acc + extractCleanSentences(r.snippet).length,
    0
  );

  if (langCfg.code === 'en' || localFactCount < 4) {
    const enTasks = [];
    if (coreSubject) {
      enTasks.push(fetchWikipediaFullExtract(coreSubject, 'en.wikipedia.org'));
      enTasks.push(fetchWikipediaSummary(coreSubject, 'en.wikipedia.org'));
    }
    if (cleanTopic.toLowerCase() !== coreSubject.toLowerCase()) {
      enTasks.push(fetchWikipediaFullExtract(cleanTopic, 'en.wikipedia.org'));
      enTasks.push(fetchWikipediaSummary(cleanTopic, 'en.wikipedia.org'));
    }
    const enPrimary = (await Promise.all(enTasks)).filter(Boolean);
    primaryResults = [...primaryResults, ...enPrimary];

    const totalFacts = [...primaryResults, ...searchResults].reduce(
      (acc, r) => acc + extractCleanSentences(r.snippet).length,
      0
    );
    if (totalFacts < 6) {
      const enSearch = await searchWikipediaArticles(coreSubject || cleanTopic, 'en.wikipedia.org', 3);
      searchResults = [...searchResults, ...enSearch];
    }
  }

  // Also fetch brief context if user explicitly mentions a major secondary topic (e.g., global warming)
  if (/global warming|climate change/i.test(additionalInfo) && !/global warming|climate/i.test(cleanTopic)) {
    const gw = await fetchWikipediaSummary('Climate change', 'en.wikipedia.org');
    if (gw) primaryResults.push(gw);
  }

  const seenUrls = new Set();
  const sources = [];
  for (const s of [...primaryResults, ...searchResults]) {
    if (!s?.url || seenUrls.has(s.url) || !s.snippet) continue;
    seenUrls.add(s.url);
    sources.push({
      ...s,
      snippet: sanitizeSnippet(s.snippet, 340),
    });
    if (sources.length >= 6) break;
  }

  const allFacts = [];
  const seenFacts = new Set();
  for (const s of [...primaryResults, ...searchResults]) {
    for (const sent of extractCleanSentences(s.snippet)) {
      const key = sent.toLowerCase().slice(0, 60);
      if (seenFacts.has(key)) continue;
      seenFacts.add(key);
      allFacts.push(sent);
      if (allFacts.length >= 18) break;
    }
    if (allFacts.length >= 18) break;
  }

  const result = {
    topic: cleanTopic,
    coreSubject,
    audience,
    language: langCfg.name,
    researchStatus: sources.length > 0 ? 'live' : 'offline-local',
    sources,
    keyFacts: allFacts,
    userFocusPoints: parsedUser.userFocusPoints,
    userMetrics: parsedUser.userMetrics,
  };

  if (sources.length > 0 && allFacts.length > 0) {
    RESEARCH_CACHE.set(cacheKey, result);
  }

  return result;
}
