// Live Internet Topic-Exact Image Resolver
// Searches Openverse & Wikipedia Pageimages (both free public APIs, no API key needed)
// and verifies photographic image URLs tailored strictly to the user's topic + slide subject.

const BAD_TITLE_OR_URL_PATTERN =
  /\.svg|flag_of|coat_of_arms|emblem|signature|logo|icon|diagram|chart|graph|map_of|blank_map|hearing|committee|senate|congress|draft_|pdf|poster|brochure|table_|scan_|page_/i;

const STOPWORDS = new Set([
  'the', 'and', 'for', 'with', 'into', 'from', 'that', 'this', 'your', 'how',
  'why', 'what', 'when', 'where', 'introduction', 'overview', 'context',
  'conclusion', 'takeaways', 'summary', 'future', 'modern', 'applied', 'core',
  'principles', 'mechanisms', 'real', 'world', 'case', 'study', 'evidence',
  'risks', 'limitations', 'guardrails', 'comparing', 'approaches', 'emerging',
  'trends', 'slide', 'presentation', 'practical', 'strategies', 'applications',
]);

function extractTopicKeywords(text = '') {
  return String(text)
    .replace(/[^a-zA-Z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOPWORDS.has(w.toLowerCase()));
}

async function fetchJsonWithTimeout(url, timeoutMs = 3500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'SlideCraftAI/2.0 (Educational Presentation Studio)',
        Accept: 'application/json',
      },
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function searchOpenversePhotos(query, limit = 10) {
  const clean = String(query || '').trim();
  if (!clean) return [];

  const url = `https://api.openverse.org/v1/images/?q=${encodeURIComponent(
    clean
  )}&mature=false&page_size=${Math.min(20, limit * 2)}`;

  const data = await fetchJsonWithTimeout(url, 3800);
  const results = Array.isArray(data?.results) ? data.results : [];

  const photos = [];
  for (const r of results) {
    const imgUrl = r.url || r.thumbnail;
    const title = String(r.title || clean);
    if (!imgUrl) continue;
    if (BAD_TITLE_OR_URL_PATTERN.test(imgUrl) || BAD_TITLE_OR_URL_PATTERN.test(title)) {
      continue;
    }
    if ((r.width && r.width < 450) || (r.height && r.height < 300)) continue;

    photos.push({
      url: imgUrl,
      thumbnail: r.thumbnail || imgUrl,
      caption: title.replace(/[_-]+/g, ' ').slice(0, 64),
      source: 'openverse',
    });
  }
  return photos.slice(0, limit);
}

async function searchWikipediaArticlePhotos(query, limit = 8) {
  const clean = String(query || '').trim();
  if (!clean) return [];

  const url = `https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(
    clean
  )}&gsrlimit=${Math.min(12, limit + 4)}&prop=pageimages&piprop=thumbnail&pithumbsize=1000&format=json`;

  const data = await fetchJsonWithTimeout(url, 3200);
  const pages = Object.values(data?.query?.pages || {});

  const photos = [];
  for (const p of pages) {
    const src = p.thumbnail?.source;
    const title = String(p.title || '');
    if (!src) continue;
    if (BAD_TITLE_OR_URL_PATTERN.test(src) || BAD_TITLE_OR_URL_PATTERN.test(title)) {
      continue;
    }
    photos.push({
      url: src,
      thumbnail: src,
      caption: title.slice(0, 64),
      source: 'wikipedia',
    });
  }
  return photos.slice(0, limit);
}

async function searchWikimediaFilePhotos(query, limit = 8) {
  const clean = String(query || '').trim();
  if (!clean) return [];

  const url = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(
    clean
  )}&gsrnamespace=6&gsrlimit=16&prop=imageinfo&iiprop=url|mime|size&iiurlwidth=1000&format=json&origin=*`;

  const data = await fetchJsonWithTimeout(url, 3200);
  const pages = Object.values(data?.query?.pages || {});

  const photos = [];
  for (const p of pages) {
    const info = p.imageinfo?.[0];
    if (!info) continue;
    const mime = (info.mime || '').toLowerCase();
    const title = String(p.title || '');
    if (!['image/jpeg', 'image/jpg', 'image/webp'].includes(mime)) continue;
    if (BAD_TITLE_OR_URL_PATTERN.test(title)) continue;
    if ((info.width || 0) < 600 || (info.height || 0) < 380) continue;

    const thumb = info.thumburl || info.url;
    if (thumb) {
      photos.push({
        url: thumb,
        thumbnail: thumb,
        caption: title
          .replace(/^File:/i, '')
          .replace(/\.[a-z0-9]+$/i, '')
          .replace(/_/g, ' ')
          .slice(0, 64),
        source: 'wikimedia',
      });
    }
  }
  return photos.slice(0, limit);
}

function dedupePhotos(list) {
  const seen = new Set();
  const out = [];
  for (const item of list) {
    if (!item?.url || seen.has(item.url)) continue;
    seen.add(item.url);
    out.push(item);
  }
  return out;
}

function matchesTopicKeywords(caption = '', url = '', topicKeywords = []) {
  if (topicKeywords.length === 0) return true;
  const haystack = `${caption} ${url}`.toLowerCase();
  return topicKeywords.some((kw) => haystack.includes(kw.toLowerCase()));
}

export async function searchImagesForQuery(query = '', limit = 10) {
  const clean = String(query || '').trim();
  if (!clean) return [];
  const topicKeywords = extractTopicKeywords(clean);

  // Query Wikipedia + Openverse in parallel for fast, topic-exact photography
  const [wikiPhotos, openversePhotos] = await Promise.all([
    searchWikipediaArticlePhotos(clean, limit),
    searchOpenversePhotos(clean, limit),
  ]);

  let combined = dedupePhotos([...wikiPhotos, ...openversePhotos]).filter((p) =>
    matchesTopicKeywords(p.caption, p.url, topicKeywords)
  );

  // If fewer than 4 found, broaden to Wikimedia Commons file search
  if (combined.length < 4) {
    const commons = await searchWikimediaFilePhotos(clean, limit);
    const filteredCommons = commons.filter((p) =>
      matchesTopicKeywords(p.caption, p.url, topicKeywords)
    );
    combined = dedupePhotos([...combined, ...filteredCommons]);
  }

  // If still thin for a multi-word phrase, search with primary keyword(s)
  if (combined.length < 3 && topicKeywords.length > 0) {
    const coreQuery = topicKeywords.slice(0, 2).join(' ');
    const [w2, o2] = await Promise.all([
      searchWikipediaArticlePhotos(coreQuery, limit),
      searchOpenversePhotos(coreQuery, limit),
    ]);
    const filteredFallback = [...w2, ...o2].filter((p) =>
      matchesTopicKeywords(p.caption, p.url, topicKeywords)
    );
    combined = dedupePhotos([...combined, ...filteredFallback]);
  }

  // Last-resort unfiltered results if exact keyword filter yielded zero
  if (combined.length === 0) {
    combined = dedupePhotos([...wikiPhotos, ...openversePhotos]);
  }

  return combined.slice(0, limit);
}

export async function enrichSlidesWithTopicImages(
  slides = [],
  requirements = {},
  { forceRefresh = false } = {}
) {
  const safeSlides = Array.isArray(slides) ? slides : [];
  const topic = String(requirements.topic || '').trim();
  if (!topic || safeSlides.length === 0) return safeSlides;

  // 1. Fetch primary topic-level pool from real internet search
  const mainPool = await searchImagesForQuery(topic, Math.max(12, safeSlides.length + 4));

  // 2. For each slide, try a slide-focused query (topic + specific slide keywords)
  // while falling back to unused photos from mainPool so every slide gets a real photo of the topic!
  const usedUrls = new Set();
  const enriched = [];

  for (let idx = 0; idx < safeSlides.length; idx++) {
    const slide = safeSlides[idx];
    if (!forceRefresh && slide.imageUrl && slide.imageUrl.trim()) {
      usedUrls.add(slide.imageUrl.trim());
      enriched.push(slide);
      continue;
    }

    let picked = null;
    let backup = null;

    // For middle slides, check if slide title adds a concrete subject noun (e.g. "Hibernation", "Mars Rovers")
    if (idx > 0 && idx < safeSlides.length - 1) {
      const topicWords = new Set(extractTopicKeywords(topic).map((w) => w.toLowerCase()));
      const slideExtraWords = extractTopicKeywords(slide.title || '').filter(
        (w) => !topicWords.has(w.toLowerCase())
      );

      if (slideExtraWords.length > 0 && safeSlides.length <= 14) {
        const specificQuery = `${topic} ${slideExtraWords.slice(0, 2).join(' ')}`;
        const specificPhotos = await searchImagesForQuery(specificQuery, 4);
        picked = specificPhotos.find((p) => !usedUrls.has(p.url)) || null;
        backup = specificPhotos.find((p) => p.url !== picked?.url) || null;
      }
    }

    if (!picked && mainPool.length > 0) {
      picked =
        mainPool.find((p) => !usedUrls.has(p.url)) ||
        mainPool[idx % mainPool.length];
    }

    if (!backup && mainPool.length > 0) {
      backup =
        mainPool.find((p) => p.url !== picked?.url) ||
        mainPool[(idx + 1) % mainPool.length];
    }

    if (picked) {
      usedUrls.add(picked.url);
      enriched.push({
        ...slide,
        imageUrl: picked.url,
        fallbackImageUrl: backup?.url || '',
        imageCaption: picked.caption || `${topic} — ${slide.title}`,
      });
    } else {
      enriched.push(slide);
    }
  }

  return enriched;
}
