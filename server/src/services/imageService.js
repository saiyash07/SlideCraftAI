import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { env } from '../config/env.js';
import { buildTopicIllustrationDataUri } from '../utils/aiIllustrationEngine.js';
import { extractCoreSubject } from './researchService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const UPLOADS_DIR = path.resolve(__dirname, '../../data/uploads');

if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

const IMAGE_QUERY_CACHE = new Map();

const BAD_URL_OR_TITLE =
  /\.svg|\.pdf|\.tif|flag_of|coat_of_arms|emblem|signature|logo|icon|watermark|alamy|shutterstock|istock|gettyimages|dreamstime|123rf|depositphotos|blank_map|map_of|chart_of|diagram_of|hearing|committee|draft_|poster|brochure|scan_|page_|book_cover|newspaper|monument_plaque/i;

const STOPWORDS = new Set([
  'the', 'and', 'for', 'with', 'into', 'from', 'that', 'this', 'your', 'how',
  'why', 'what', 'when', 'where', 'overview', 'introduction', 'conclusion',
  'summary', 'takeaways', 'slide', 'slides', 'presentation', 'modern', 'future',
  'impact', 'role', 'importance', 'strategies', 'applications', 'using', 'based',
  'study', 'guide', 'analysis', 'key', 'core', 'practical', 'global', 'world',
  'benefit', 'benefits', 'pointer', 'pointers', 'essential', 'matter', 'matters',
]);

export function sanitizeImageQuery(raw = '', topic = '') {
  const words = String(raw || '')
    .replace(/[^a-zA-Z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOPWORDS.has(w.toLowerCase()));

  if (words.length >= 2) {
    return words.slice(0, 4).join(' ');
  }
  const topicWords = String(topic || '')
    .replace(/[^a-zA-Z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOPWORDS.has(w.toLowerCase()));
  return [...new Set([...words, ...topicWords])].slice(0, 4).join(' ') || String(topic || '').trim();
}

function extractKeywords(text = '') {
  return Array.from(
    new Set(
      String(text || '')
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, ' ')
        .split(/\s+/)
        .filter((w) => w.length > 2 && !STOPWORDS.has(w))
    )
  );
}

async function fetchJson(url, options = {}, timeoutMs = 3600) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      ...options,
      signal: controller.signal,
      headers: {
        'User-Agent': 'SlideCraftAI/2.0 (Educational Presentation Studio)',
        Accept: 'application/json',
        ...(options.headers || {}),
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

async function searchUnsplash(query, limit = 6) {
  if (!env.unsplashAccessKey || !query) return [];
  const url = `https://api.unsplash.com/search/photos?query=${encodeURIComponent(
    query
  )}&per_page=${limit}&orientation=landscape&content_filter=high`;
  const data = await fetchJson(url, {
    headers: { Authorization: `Client-ID ${env.unsplashAccessKey}` },
  });
  const results = Array.isArray(data?.results) ? data.results : [];
  return results
    .filter((r) => r?.urls?.regular && !BAD_URL_OR_TITLE.test(r.urls.regular))
    .map((r) => ({
      url: r.urls.regular,
      thumbnail: r.urls.small || r.urls.regular,
      caption: (r.alt_description || r.description || query).slice(0, 80),
      credit: r.user?.name ? `Unsplash • ${r.user.name}` : 'Unsplash',
      source: 'unsplash',
      width: r.width || 1200,
      height: r.height || 800,
    }));
}

async function searchPexels(query, limit = 6) {
  if (!env.pexelsApiKey || !query) return [];
  const url = `https://api.pexels.com/v1/search?query=${encodeURIComponent(
    query
  )}&per_page=${limit}&orientation=landscape`;
  const data = await fetchJson(url, {
    headers: { Authorization: env.pexelsApiKey },
  });
  const photos = Array.isArray(data?.photos) ? data.photos : [];
  return photos
    .filter((p) => p?.src?.large && !BAD_URL_OR_TITLE.test(p.src.large))
    .map((p) => ({
      url: p.src.large,
      thumbnail: p.src.medium || p.src.large,
      caption: (p.alt || query).slice(0, 80),
      credit: p.photographer ? `Pexels • ${p.photographer}` : 'Pexels',
      source: 'pexels',
      width: p.width || 1200,
      height: p.height || 800,
    }));
}

async function searchPixabay(query, limit = 6) {
  if (!env.pixabayApiKey || !query) return [];
  const url = `https://pixabay.com/api/?key=${encodeURIComponent(
    env.pixabayApiKey
  )}&q=${encodeURIComponent(query)}&image_type=photo&orientation=horizontal&safesearch=true&per_page=${limit}`;
  const data = await fetchJson(url);
  const hits = Array.isArray(data?.hits) ? data.hits : [];
  return hits
    .filter((h) => h?.webformatURL && !BAD_URL_OR_TITLE.test(h.webformatURL))
    .map((h) => ({
      url: h.largeImageURL || h.webformatURL,
      thumbnail: h.webformatURL,
      caption: (h.tags || query).slice(0, 80),
      credit: h.user ? `Pixabay • ${h.user}` : 'Pixabay',
      source: 'pixabay',
      width: h.imageWidth || 1200,
      height: h.imageHeight || 800,
    }));
}

async function searchOpenverse(query, limit = 8) {
  if (!query) return [];
  const url = `https://api.openverse.org/v1/images/?q=${encodeURIComponent(
    query
  )}&mature=false&page_size=${Math.min(18, limit * 2)}`;
  const data = await fetchJson(url, {}, 3800);
  const results = Array.isArray(data?.results) ? data.results : [];
  const out = [];
  for (const r of results) {
    const imgUrl = r.url || r.thumbnail;
    const title = String(r.title || '');
    if (!imgUrl || !title) continue;
    if (BAD_URL_OR_TITLE.test(imgUrl) || BAD_URL_OR_TITLE.test(title)) continue;
    if ((r.width && r.width < 550) || (r.height && r.height < 350)) continue;
    out.push({
      url: imgUrl,
      thumbnail: r.thumbnail || imgUrl,
      caption: title.replace(/[_-]+/g, ' ').slice(0, 80),
      tags: Array.isArray(r.tags) ? r.tags.map((t) => t.name).join(' ') : '',
      credit: r.creator ? `Openverse • ${r.creator}` : 'Openverse',
      source: 'openverse',
      width: r.width || 1000,
      height: r.height || 700,
    });
    if (out.length >= limit) break;
  }
  return out;
}

async function searchWikimediaCommons(query, limit = 8) {
  if (!query) return [];
  const url = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrsearch=${encodeURIComponent(
    query
  )}&gsrlimit=${Math.min(14, limit * 2)}&prop=imageinfo&iiprop=url|mime|size&iiurlwidth=1200&format=json`;
  const data = await fetchJson(url, {}, 3400);
  const pages = Object.values(data?.query?.pages || {});
  const out = [];
  for (const p of pages) {
    const info = p.imageinfo?.[0];
    const mime = String(info?.mime || '').toLowerCase();
    const imgUrl = info?.thumburl || info?.url;
    const title = String(p.title || '').replace(/^File:/i, '');
    if (!imgUrl || !mime.startsWith('image/') || mime.includes('svg')) continue;
    if (BAD_URL_OR_TITLE.test(imgUrl) || BAD_URL_OR_TITLE.test(title)) continue;
    if ((info.width && info.width < 550) || (info.height && info.height < 350)) continue;
    out.push({
      url: imgUrl,
      thumbnail: imgUrl,
      caption: title.replace(/\.[a-z0-9]+$/i, '').replace(/[_-]+/g, ' ').slice(0, 80),
      credit: 'Wikimedia Commons',
      source: 'wikimedia',
      width: info.width || 1000,
      height: info.height || 700,
    });
    if (out.length >= limit) break;
  }
  return out;
}

async function searchWikipediaPhotos(query, limit = 6) {
  if (!query) return [];
  const url = `https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(
    query
  )}&gsrlimit=${Math.min(12, limit + 4)}&prop=pageimages&piprop=thumbnail&pithumbsize=1000&format=json`;
  const data = await fetchJson(url, {}, 3200);
  const pages = Object.values(data?.query?.pages || {});
  const out = [];
  for (const p of pages) {
    const src = p.thumbnail?.source;
    const title = String(p.title || '');
    if (!src || BAD_URL_OR_TITLE.test(src) || BAD_URL_OR_TITLE.test(title)) continue;
    if ((p.thumbnail?.width && p.thumbnail.width < 400)) continue;
    out.push({
      url: src,
      thumbnail: src,
      caption: title.slice(0, 80),
      credit: 'Wikipedia',
      source: 'wikipedia',
      width: p.thumbnail?.width || 900,
      height: p.thumbnail?.height || 600,
    });
    if (out.length >= limit) break;
  }
  return out;
}

function scoreImageRelevance(candidate, queryWords = [], topicWords = []) {
  const hay = `${candidate.caption || ''} ${candidate.tags || ''} ${candidate.url || ''}`.toLowerCase();
  let keywordMatches = 0;
  let topicMatches = 0;

  for (const w of queryWords) {
    if (hay.includes(w)) keywordMatches += 1;
  }
  for (const tw of topicWords) {
    if (hay.includes(tw)) topicMatches += 1;
  }

  let score = keywordMatches * 12 + topicMatches * 10;
  const isCuratedStock =
    candidate.source === 'unsplash' ||
    candidate.source === 'pexels' ||
    candidate.source === 'pixabay';

  if (isCuratedStock) {
    // Curated stock search APIs return photos indexed directly for the query;
    // still boost when metadata explicitly confirms keywords.
    score += 12;
  } else {
    // Openverse / Wikimedia / Wikipedia MUST explicitly match at least one topic/query keyword
    if (keywordMatches === 0 && topicMatches === 0) {
      return -1;
    }
    if (candidate.source === 'wikimedia') score += 6;
    else if (candidate.source === 'openverse') score += 5;
    else if (candidate.source === 'wikipedia') score += 4;
  }

  if (candidate.width && candidate.height && candidate.width > candidate.height) score += 3;
  return score;
}

export async function searchImagesForQuery(rawQuery, limit = 8, topicHint = '') {
  const cleanQuery = sanitizeImageQuery(rawQuery, topicHint);
  if (!cleanQuery) return [];
  const cacheKey = `${cleanQuery.toLowerCase()}::${topicHint.toLowerCase()}::${limit}`;
  if (IMAGE_QUERY_CACHE.has(cacheKey)) {
    return IMAGE_QUERY_CACHE.get(cacheKey);
  }

  const queryWords = extractKeywords(cleanQuery);
  const topicWords = extractKeywords(topicHint);

  const [unsplash, pexels, pixabay, wikimedia, openverse, wiki] = await Promise.all([
    searchUnsplash(cleanQuery, limit),
    searchPexels(cleanQuery, limit),
    searchPixabay(cleanQuery, limit),
    searchWikimediaCommons(cleanQuery, limit),
    searchOpenverse(cleanQuery, limit),
    searchWikipediaPhotos(cleanQuery, limit),
  ]);

  let combined = [...unsplash, ...pexels, ...pixabay, ...wikimedia, ...openverse, ...wiki];

  // Try concise topic query if slide query yielded too few strictly relevant photos
  if (combined.length < 2 && topicHint) {
    const shortTopic = sanitizeImageQuery(topicHint, '');
    if (shortTopic && shortTopic.toLowerCase() !== cleanQuery.toLowerCase()) {
      const [u2, p2, px2, wm2, ov2] = await Promise.all([
        searchUnsplash(shortTopic, 5),
        searchPexels(shortTopic, 5),
        searchPixabay(shortTopic, 5),
        searchWikimediaCommons(shortTopic, 6),
        searchOpenverse(shortTopic, 6),
      ]);
      combined = [...combined, ...u2, ...p2, ...px2, ...wm2, ...ov2];
    }
  }

  const seen = new Set();
  const strictlyRelevant = [];
  for (const item of combined) {
    const norm = (item.url || '').split('?')[0].toLowerCase();
    if (!norm || seen.has(norm)) continue;
    seen.add(norm);
    const relevanceScore = scoreImageRelevance(item, queryWords, topicWords);
    // Reject unrelated photos completely
    if (relevanceScore < 10) continue;
    strictlyRelevant.push({
      ...item,
      relevanceScore,
    });
  }

  strictlyRelevant.sort((a, b) => b.relevanceScore - a.relevanceScore);
  const finalList = strictlyRelevant.slice(0, limit);

  if (finalList.length > 0) {
    IMAGE_QUERY_CACHE.set(cacheKey, finalList);
  }
  return finalList;
}

async function fetchTopicLeadImage(topic = '') {
  const core = extractCoreSubject(topic);
  const candidates = Array.from(new Set([core, String(topic || '').trim()].filter(Boolean)));
  for (const title of candidates) {
    const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(
      title.replace(/\s+/g, '_')
    )}?redirect=true`;
    const data = await fetchJson(url, {}, 3400);
    if (!data || data.type === 'disambiguation') continue;
    const src = data.originalimage?.source || data.thumbnail?.source;
    if (!src || BAD_URL_OR_TITLE.test(src)) continue;
    return {
      url: src,
      thumbnail: data.thumbnail?.source || src,
      caption: data.title || title,
      credit: 'Wikipedia Commons',
      source: 'wikipedia-lead',
      width: data.originalimage?.width || 1200,
      height: data.originalimage?.height || 800,
      relevanceScore: 50,
    };
  }
  return null;
}

/**
 * Resolves unique, strictly topic-relevant photographs for each slide in parallel.
 * Always guarantees Slide 1 (cover) has a main topic image via lead encyclopedia/stock search.
 * Guarantees no duplicate image URL across slides and never inserts unrelated fallback images on body slides.
 */
export async function resolveImagesForDeckSlides(slides = [], topic = '', displayTitle = '') {
  const usedUrls = new Set();
  const coreTopic = extractCoreSubject(topic);
  const labelTitle = String(displayTitle || topic || 'Presentation').trim();

  const [leadHero, ...candidateBatches] = await Promise.all([
    fetchTopicLeadImage(topic),
    ...slides.map(async (slide, idx) => {
      if (slide.imageLocked && slide.imageUrl) {
        return { idx, locked: true, candidates: [] };
      }
      const query = idx === 0 ? (coreTopic || slide.imageQuery || topic) : (slide.imageQuery || `${topic} ${slide.title || ''}`);
      let candidates = await searchImagesForQuery(query, 8, topic);
      if (idx === 0 && candidates.length === 0 && coreTopic) {
        candidates = await searchImagesForQuery(coreTopic, 8, coreTopic);
      }
      return { idx, locked: false, query, candidates };
    }),
  ]);

  return slides.map((slide, idx) => {
    const batch = candidateBatches[idx];
    if (batch?.locked) {
      return slide;
    }

    let candidates = batch?.candidates || [];
    if (idx === 0 && leadHero) {
      // Put encyclopedic lead photo in candidate pool for Slide 1 (preferring curated stock if present)
      candidates = [...candidates, leadHero];
    }

    const pick = candidates.find((c) => {
      const norm = c.url.split('?')[0].toLowerCase();
      return !usedUrls.has(norm);
    });

    if (pick) {
      usedUrls.add(pick.url.split('?')[0].toLowerCase());
      return {
        ...slide,
        imageQuery: slide.imageQuery || sanitizeImageQuery(slide.title, topic),
        imageUrl: pick.url,
        originalImageUrl: slide.originalImageUrl || pick.url,
        imageCaption: pick.caption || slide.title || topic,
        imageSource: pick.source,
        imageCredit: pick.credit || pick.source,
        imageCandidates: candidates.slice(0, 6),
        imageStatus: 'resolved',
      };
    }

    // Slide 1 must always display a main topic visual even if completely offline
    if (idx === 0) {
      const heroFallback = buildTopicIllustrationDataUri({
        topic: labelTitle,
        slideTitle: slide.title || labelTitle,
        slideIndex: 0,
      });
      return {
        ...slide,
        imageQuery: slide.imageQuery || sanitizeImageQuery(slide.title, topic),
        imageUrl: heroFallback,
        originalImageUrl: heroFallback,
        imageCaption: slide.title || labelTitle,
        imageSource: 'topic-illustration',
        imageCredit: 'SlideCraft Visual',
        imageCandidates: [],
        imageStatus: 'fallback-illustration',
      };
    }

    // Body slides: do NOT attach unrelated images — omit image so layout expands cleanly
    return {
      ...slide,
      imageQuery: slide.imageQuery || sanitizeImageQuery(slide.title, topic),
      imageUrl: '',
      originalImageUrl: '',
      imageCaption: '',
      imageSource: 'none',
      imageCredit: '',
      imageCandidates: [],
      imageStatus: 'none',
    };
  });
}

const ALLOWED_IMAGE_MIMES = new Map([
  ['image/jpeg', '.jpg'],
  ['image/jpg', '.jpg'],
  ['image/png', '.png'],
  ['image/webp', '.webp'],
]);

/**
 * Validates and persists a base64 image upload (JPG, PNG, WebP up to 5MB) to server/data/uploads.
 */
export function saveUploadedImageAsset({ dataUrl, filename = 'upload' }) {
  const raw = String(dataUrl || '').trim();
  const match = raw.match(/^data:(image\/(?:jpeg|jpg|png|webp));base64,([A-Za-z0-9+/=]+)$/i);
  if (!match) {
    throw new Error('Invalid image format. Only JPG, PNG, and WebP images are supported.');
  }

  const mimeType = match[1].toLowerCase();
  const ext = ALLOWED_IMAGE_MIMES.get(mimeType) || '.png';
  const buffer = Buffer.from(match[2], 'base64');

  if (buffer.length > 5 * 1024 * 1024) {
    throw new Error('Image exceeds the 5 MB upload limit.');
  }

  const safeBase = String(filename)
    .replace(/[^a-zA-Z0-9_-]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 32) || 'asset';
  const assetName = `${safeBase}-${Date.now()}-${crypto.randomBytes(3).toString('hex')}${ext}`;
  const fullPath = path.join(UPLOADS_DIR, assetName);
  fs.writeFileSync(fullPath, buffer);

  return {
    assetId: assetName,
    url: `/api/assets/${assetName}`,
    mimeType,
    sizeBytes: buffer.length,
  };
}
