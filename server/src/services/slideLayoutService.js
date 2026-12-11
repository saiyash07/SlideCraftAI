import crypto from 'crypto';
import { findEnglishLeaksInHindi, getDeckChrome, getLanguageConfig } from './languageService.js';

/**
 * Unified 16:9 Slide Coordinate System (in inches):
 *   WIDTH  = 13.333 in  (exact 16:9 widescreen matching PptxGenJS LAYOUT_WIDE)
 *   HEIGHT = 7.5 in
 *
 * Both Browser Canvas / Editor, Presentation Player, and PPTX Exporter render directly
 * from `slide.elements[]` using exact coordinates (x, y, w, h) in inches so
 * positioning, text wrapping, typography, colors, images, charts, tables, and diagrams stay 1:1.
 */
export const SLIDE_W = 13.333;
export const SLIDE_H = 7.5;

export const THEME_PALETTES = {
  'neon-cyber': {
    id: 'neon-cyber',
    bg: '#080B18',
    surface: '#111833',
    text: '#F8FAFC',
    muted: '#94A3B8',
    accent: '#00E5FF',
    secondary: '#FF2E93',
    border: '#1E2A52',
    headingFont: 'Orbitron',
    bodyFont: 'Space Grotesk',
    dark: true,
  },
  'aurora-dream': {
    id: 'aurora-dream',
    bg: '#130D2A',
    surface: '#1F1642',
    text: '#FFFFFF',
    muted: '#D6CCFA',
    accent: '#2AF598',
    secondary: '#C084FC',
    border: '#3C2B78',
    headingFont: 'Syne',
    bodyFont: 'DM Sans',
    dark: true,
  },
  'hologram-prism': {
    id: 'hologram-prism',
    bg: '#EEF2FF',
    surface: '#FFFFFF',
    text: '#13113A',
    muted: '#4C4A78',
    accent: '#7C3AED',
    secondary: '#06B6D4',
    border: '#D8DCFE',
    headingFont: 'Outfit',
    bodyFont: 'Plus Jakarta Sans',
    dark: false,
  },
  'synthwave-grid': {
    id: 'synthwave-grid',
    bg: '#1A082E',
    surface: '#2A1048',
    text: '#FFF7FD',
    muted: '#E8BDF4',
    accent: '#FF5E7E',
    secondary: '#FACC15',
    border: '#57238A',
    headingFont: 'Orbitron',
    bodyFont: 'DM Sans',
    dark: true,
  },
  'cosmic-nebula': {
    id: 'cosmic-nebula',
    bg: '#0B1026',
    surface: '#151D40',
    text: '#F8FAFC',
    muted: '#CBD5E1',
    accent: '#FBBF24',
    secondary: '#38BDF8',
    border: '#27346B',
    headingFont: 'Space Grotesk',
    bodyFont: 'Inter',
    dark: true,
  },
  'solaris-glow': {
    id: 'solaris-glow',
    bg: '#FFF4ED',
    surface: '#FFFFFF',
    text: '#241023',
    muted: '#6B465F',
    accent: '#FF5E5B',
    secondary: '#F59E0B',
    border: '#F7D7C8',
    headingFont: 'Bricolage Grotesque',
    bodyFont: 'DM Sans',
    dark: false,
  },
  'emerald-biotech': {
    id: 'emerald-biotech',
    bg: '#071F1A',
    surface: '#0F3029',
    text: '#ECFDF5',
    muted: '#A7F3D0',
    accent: '#2AF598',
    secondary: '#38BDF8',
    border: '#1D5245',
    headingFont: 'Syne',
    bodyFont: 'Inter',
    dark: true,
  },
  'quantum-matrix': {
    id: 'quantum-matrix',
    bg: '#090D0B',
    surface: '#121A16',
    text: '#F0FDF4',
    muted: '#86EFAC',
    accent: '#39FF14',
    secondary: '#00E5FF',
    border: '#1E3A2A',
    headingFont: 'JetBrains Mono',
    bodyFont: 'Inter',
    dark: true,
  },
  'cotton-candy': {
    id: 'cotton-candy',
    bg: '#FBF7FF',
    surface: '#FFFFFF',
    text: '#231651',
    muted: '#645A8A',
    accent: '#EC4899',
    secondary: '#8B5CF6',
    border: '#E9D5FF',
    headingFont: 'Fredoka',
    bodyFont: 'Plus Jakarta Sans',
    dark: false,
  },
  'velvet-sunset': {
    id: 'velvet-sunset',
    bg: '#1E0E24',
    surface: '#2D1636',
    text: '#FFF7F2',
    muted: '#E6C6D8',
    accent: '#FF705B',
    secondary: '#FBBF24',
    border: '#532A61',
    headingFont: 'Playfair Display',
    bodyFont: 'DM Sans',
    dark: true,
  },
  'cyber-cherry': {
    id: 'cyber-cherry',
    bg: '#FFF1F5',
    surface: '#FFFFFF',
    text: '#1F0B1B',
    muted: '#6E455F',
    accent: '#F43F5E',
    secondary: '#7C3AED',
    border: '#FECDD3',
    headingFont: 'Bricolage Grotesque',
    bodyFont: 'DM Sans',
    dark: false,
  },
  'oceanic-depth': {
    id: 'oceanic-depth',
    bg: '#061826',
    surface: '#0D293F',
    text: '#F0F9FF',
    muted: '#93C5FD',
    accent: '#06B6D4',
    secondary: '#FF705B',
    border: '#1B496B',
    headingFont: 'Outfit',
    bodyFont: 'Inter',
    dark: true,
  },
  'acid-pop': {
    id: 'acid-pop',
    bg: '#F4FFE0',
    surface: '#FFFFFF',
    text: '#111827',
    muted: '#4B5563',
    accent: '#2563EB',
    secondary: '#84CC16',
    border: '#D9F99D',
    headingFont: 'Syne',
    bodyFont: 'DM Sans',
    dark: false,
  },
  editorial: {
    id: 'editorial',
    bg: '#F6F3EC',
    surface: '#FFFFFF',
    text: '#151629',
    muted: '#5D5C6B',
    accent: '#FF705B',
    secondary: '#6D28D9',
    border: '#DDD6C7',
    headingFont: 'Playfair Display',
    bodyFont: 'DM Sans',
    dark: false,
  },
  'dark-academia': {
    id: 'dark-academia',
    bg: '#1B1714',
    surface: '#28211C',
    text: '#F5EDE1',
    muted: '#C7B8A5',
    accent: '#D4A359',
    secondary: '#E11D48',
    border: '#42362D',
    headingFont: 'Fraunces',
    bodyFont: 'Lora',
    dark: true,
  },
  'swiss-design': {
    id: 'swiss-design',
    bg: '#F4F4F0',
    surface: '#FFFFFF',
    text: '#111111',
    muted: '#525252',
    accent: '#E11D48',
    secondary: '#4F46E5',
    border: '#D4D4D4',
    headingFont: 'Space Grotesk',
    bodyFont: 'Inter',
    dark: false,
  },
  infographic: {
    id: 'infographic',
    bg: '#ECF6FF',
    surface: '#FFFFFF',
    text: '#0F172A',
    muted: '#475569',
    accent: '#0EA5E9',
    secondary: '#F97316',
    border: '#BAE6FD',
    headingFont: 'Plus Jakarta Sans',
    bodyFont: 'DM Sans',
    dark: false,
  },
  playful: {
    id: 'playful',
    bg: '#FFF8F0',
    surface: '#FFFFFF',
    text: '#231F20',
    muted: '#665D5A',
    accent: '#FF6B6B',
    secondary: '#06B6D4',
    border: '#FDE2C8',
    headingFont: 'Fredoka',
    bodyFont: 'DM Sans',
    dark: false,
  },
};

// Backwards-compatible ID aliases from prior versions
const THEME_ALIASES = {
  'cyber-pulse': 'neon-cyber',
  'modern-tech': 'neon-cyber',
  'aurora-mesh': 'aurora-dream',
  'creative-studio': 'aurora-dream',
  'solaris-sunset': 'solaris-glow',
  'bold-vibrant': 'synthwave-grid',
  nature: 'emerald-biotech',
  'quantum-blueprint': 'infographic',
  'neon-matrix': 'quantum-matrix',
  'swiss-mono': 'swiss-design',
  'swiss-grid': 'swiss-design',
  'sky-horizon': 'infographic',
  'terracotta-warm': 'editorial',
  'editorial-serif': 'editorial',
  'midnight-velvet': 'cosmic-nebula',
  'frost-glass': 'hologram-prism',
  minimal: 'hologram-prism',
  magazine: 'editorial',
  cinematic: 'cosmic-nebula',
  corporate: 'hologram-prism',
  'bold-creative': 'synthwave-grid',
  academic: 'dark-academia',
  'dark-modern': 'cosmic-nebula',
};

export function getPalette(themeId = 'neon-cyber') {
  const mapped = THEME_ALIASES[themeId] || themeId;
  return THEME_PALETTES[mapped] || THEME_PALETTES['neon-cyber'];
}

const SMALL_WORDS = new Set(['a', 'an', 'and', 'as', 'at', 'but', 'by', 'for', 'in', 'nor', 'of', 'on', 'or', 'so', 'the', 'to', 'up', 'via', 'vs', 'with']);

export function formatSlideHeading(raw = '') {
  const clean = String(raw || '').trim();
  if (!clean) return clean;
  // Preserve non-Latin scripts cleanly while capitalizing Latin words
  const words = clean.split(/\s+/);
  return words
    .map((word, idx) => {
      if (!/[a-zA-Z]/.test(word)) return word;
      if (word.length > 1 && word === word.toUpperCase() && /^[A-Z0-9-]+$/.test(word)) {
        return word; // keep acronyms like AI, DNA, NASA, CO2
      }
      const lower = word.toLowerCase();
      if (idx > 0 && idx < words.length - 1 && SMALL_WORDS.has(lower)) {
        return lower;
      }
      return word.charAt(0).toUpperCase() + word.slice(1);
    })
    .join(' ');
}

function makeId(prefix = 'el') {
  return `${prefix}-${crypto.randomBytes(3).toString('hex')}`;
}

export function clampBox(box) {
  const w = Math.max(0.4, Math.min(SLIDE_W, Number(box.w) || 2));
  const h = Math.max(0.25, Math.min(SLIDE_H, Number(box.h) || 1));
  const x = Math.max(0, Math.min(SLIDE_W - w, Number(box.x) || 0));
  const y = Math.max(0, Math.min(SLIDE_H - h, Number(box.y) || 0));
  return {
    x: Number(x.toFixed(3)),
    y: Number(y.toFixed(3)),
    w: Number(w.toFixed(3)),
    h: Number(h.toFixed(3)),
  };
}

/**
 * Estimates whether text will exceed box height and scales fontSize cleanly so neither Browser nor PPTX clips.
 */
export function fitFontSize(text = '', wIn = 5, hIn = 2, preferredPt = 16, minPt = 10) {
  const str = String(text || '');
  if (!str) return preferredPt;
  let pt = preferredPt;
  while (pt > minPt) {
    const charsPerLine = Math.max(12, Math.floor((wIn * 72) / (pt * 0.52)));
    const lines = str
      .split('\n')
      .reduce((acc, line) => acc + Math.max(1, Math.ceil(line.length / charsPerLine)), 0);
    const estHeightIn = (lines * pt * 1.38) / 72;
    if (estHeightIn <= hIn * 0.94) return pt;
    pt -= 1;
  }
  return minPt;
}

export function fitBulletsFontSize(bullets = [], wIn = 5, hIn = 3.2, preferredPt = 14, minPt = 10) {
  const text = (Array.isArray(bullets) ? bullets : []).map((b) => `• ${b}`).join('\n');
  return fitFontSize(text, wIn, hIn, preferredPt, minPt);
}

/**
 * Builds deterministic, non-overlapping 16:9 elements[] for any structured slide.
 */
export function buildSlideElements(slide, index = 0, totalSlides = 1, themeId = 'editorial', topic = '', language = 'English') {
  const pal = getPalette(themeId);
  const chrome = getDeckChrome(language);
  const layout =
    slide.layout ||
    (index === 0 ? 'cover' : index === totalSlides - 1 ? 'thank-you' : 'text-image');
  const title = formatSlideHeading(String(slide.title || topic || `Slide ${index + 1}`));
  const mainContent = String(slide.mainContent || '');
  const bullets = Array.isArray(slide.bulletPoints) ? slide.bulletPoints.filter(Boolean) : [];
  const explanation = String(slide.explanation || '');
  const example = String(slide.example || '');
  const hasImage = Boolean(slide.imageUrl);
  const hasDiagram = Boolean(slide.diagram?.nodes?.length);
  const hasChart = Boolean(slide.chartData?.categories?.length);
  const hasTable = Boolean(slide.tableData?.headers?.length);

  const elements = [];

  // Header accent strip / subtle chrome
  elements.push({
    id: makeId('line'),
    type: 'line',
    role: 'accent-bar',
    ...clampBox({ x: 0.65, y: 0.34, w: 0.95, h: 0.055 }),
    zIndex: 5,
    orientation: 'horizontal',
    style: { fill: pal.accent, borderRadius: 0.03, opacity: 1 },
  });

  // Slide index badge top-right
  elements.push({
    id: makeId('txt'),
    type: 'text',
    role: 'slide-number',
    ...clampBox({ x: 11.4, y: 0.32, w: 1.3, h: 0.34 }),
    zIndex: 20,
    text: `${String(index + 1).padStart(2, '0')} / ${String(totalSlides).padStart(2, '0')}`,
    style: {
      fontFamily: pal.bodyFont,
      fontSize: 10,
      fontWeight: 'bold',
      color: pal.muted,
      align: 'right',
    },
  });

  // COVER SLIDE — Minimalist & Clean: ONLY Topic + Fact + Main Image
  if (layout === 'cover') {
    if (hasImage) {
      elements.push({
        id: makeId('shp'),
        type: 'shape',
        role: 'image-frame',
        ...clampBox({ x: 7.35, y: 0.82, w: 5.35, h: 5.86 }),
        zIndex: 2,
        shapeType: 'roundRect',
        style: { fill: pal.surface, borderColor: pal.border, borderWidth: 1.5, borderRadius: 0.18, opacity: 1 },
      });
      elements.push({
        id: makeId('img'),
        type: 'image',
        role: 'hero-image',
        ...clampBox({ x: 7.5, y: 0.97, w: 5.05, h: 5.56 }),
        zIndex: 10,
        src: slide.imageUrl,
        originalSrc: slide.originalImageUrl || slide.imageUrl,
        caption: slide.imageCaption || title,
        imageSource: slide.imageSource || 'resolved',
        style: { borderRadius: 0.14, fit: slide.imageFit || 'cover', opacity: 1 },
        crop: slide.imageCrop || { zoom: 1, offsetX: 0, offsetY: 0 },
      });
    }

    const leftW = hasImage ? 6.25 : 11.8;
    elements.push({
      id: makeId('txt'),
      type: 'text',
      role: 'kicker',
      ...clampBox({ x: 0.65, y: 1.15, w: leftW, h: 0.34 }),
      zIndex: 20,
      text: chrome.kicker,
      style: { fontFamily: pal.bodyFont, fontSize: 10.5, fontWeight: 'bold', color: pal.accent, align: 'left' },
    });

    elements.push({
      id: makeId('txt'),
      type: 'text',
      role: 'title',
      ...clampBox({ x: 0.65, y: 1.58, w: leftW, h: 2.0 }),
      zIndex: 20,
      text: title,
      style: {
        fontFamily: pal.headingFont,
        fontSize: fitFontSize(title, leftW, 2.0, 44, 24),
        fontWeight: 'bold',
        color: pal.text,
        align: 'left',
      },
    });

    if (mainContent) {
      elements.push({
        id: makeId('shp'),
        type: 'shape',
        role: 'callout-bg',
        ...clampBox({ x: 0.65, y: 3.85, w: leftW, h: 2.15 }),
        zIndex: 4,
        shapeType: 'roundRect',
        style: { fill: pal.surface, borderColor: pal.accent, borderWidth: 1.4, borderRadius: 0.16, opacity: 1 },
      });
      elements.push({
        id: makeId('txt'),
        type: 'text',
        role: 'subtitle',
        ...clampBox({ x: 0.92, y: 4.08, w: leftW - 0.54, h: 1.7 }),
        zIndex: 20,
        text: mainContent,
        style: {
          fontFamily: pal.bodyFont,
          fontSize: fitFontSize(mainContent, leftW - 0.54, 1.7, 16.5, 12),
          fontWeight: 'normal',
          color: pal.text,
          align: 'left',
        },
      });
    }

    return elements;
  }

  // THANK YOU CLOSING SLIDE
  if (layout === 'thank-you') {
    const langCfg = getLanguageConfig(language);
    const safeThankYouKicker =
      topic && !(langCfg.name === 'Hindi' && findEnglishLeaksInHindi(topic).length > 0)
        ? topic.toUpperCase()
        : chrome.kicker;
    elements.push({
      id: makeId('shp'),
      type: 'shape',
      role: 'card',
      ...clampBox({ x: 1.15, y: 1.25, w: 11.03, h: 5.05 }),
      zIndex: 3,
      shapeType: 'roundRect',
      style: { fill: pal.surface, borderColor: pal.accent, borderWidth: 1.6, borderRadius: 0.22, opacity: 1 },
    });
    elements.push({
      id: makeId('txt'),
      type: 'text',
      role: 'kicker',
      ...clampBox({ x: 1.6, y: 1.85, w: 10.13, h: 0.36 }),
      zIndex: 20,
      text: safeThankYouKicker,
      style: { fontFamily: pal.bodyFont, fontSize: 11, fontWeight: 'bold', color: pal.accent, align: 'center' },
    });
    elements.push({
      id: makeId('txt'),
      type: 'text',
      role: 'title',
      ...clampBox({ x: 1.6, y: 2.45, w: 10.13, h: 1.35 }),
      zIndex: 20,
      text: title,
      style: {
        fontFamily: pal.headingFont,
        fontSize: fitFontSize(title, 10.13, 1.35, 48, 28),
        fontWeight: 'bold',
        color: pal.text,
        align: 'center',
      },
    });
    if (mainContent) {
      elements.push({
        id: makeId('txt'),
        type: 'text',
        role: 'subtitle',
        ...clampBox({ x: 2.0, y: 3.95, w: 9.33, h: 1.2 }),
        zIndex: 20,
        text: mainContent,
        style: {
          fontFamily: pal.bodyFont,
          fontSize: fitFontSize(mainContent, 9.33, 1.2, 18, 13),
          fontWeight: 'normal',
          color: pal.muted,
          align: 'center',
        },
      });
    }
    return elements;
  }

  // STANDARD SLIDE HEADER (for all non-cover slides)
  elements.push({
    id: makeId('txt'),
    type: 'text',
    role: 'title',
    ...clampBox({ x: 0.65, y: 0.56, w: 11.6, h: 0.92 }),
    zIndex: 20,
    text: title,
    style: {
      fontFamily: pal.headingFont,
      fontSize: fitFontSize(title, 11.6, 0.92, 30, 20),
      fontWeight: 'bold',
      color: pal.text,
      align: 'left',
    },
  });

  if (mainContent) {
    elements.push({
      id: makeId('txt'),
      type: 'text',
      role: 'subtitle',
      ...clampBox({ x: 0.65, y: 1.52, w: 12.0, h: 0.65 }),
      zIndex: 20,
      text: mainContent,
      style: {
        fontFamily: pal.bodyFont,
        fontSize: fitFontSize(mainContent, 12.0, 0.65, 14.5, 11),
        fontWeight: 'normal',
        color: pal.muted,
        align: 'left',
      },
    });
  }

  // DIAGRAM / CHART / TABLE / IMAGE SLIDES (Two-column balanced geometry)
  const hasRichVisual = hasDiagram || hasChart || hasTable || hasImage;
  const contentTopY = 2.25;
  const contentH = 4.65;

  if (hasDiagram || hasChart || hasTable) {
    const leftW = 5.45;
    elements.push({
      id: makeId('shp'),
      type: 'shape',
      role: 'card',
      ...clampBox({ x: 0.65, y: contentTopY, w: leftW, h: 3.15 }),
      zIndex: 3,
      shapeType: 'roundRect',
      style: { fill: pal.surface, borderColor: pal.border, borderWidth: 1, borderRadius: 0.14, opacity: 1 },
    });
    elements.push({
      id: makeId('txt'),
      type: 'text',
      role: 'bullets',
      ...clampBox({ x: 0.88, y: contentTopY + 0.18, w: leftW - 0.45, h: 2.8 }),
      zIndex: 20,
      items: bullets,
      text: bullets.map((b) => `• ${b}`).join('\n'),
      style: {
        fontFamily: pal.bodyFont,
        fontSize: fitBulletsFontSize(bullets, leftW - 0.45, 2.8, 13.5, 10),
        fontWeight: 'normal',
        color: pal.text,
        align: 'left',
      },
    });

    // Bottom takeaway callout on left column
    const noteText = example || explanation;
    if (noteText) {
      elements.push({
        id: makeId('shp'),
        type: 'shape',
        role: 'callout-bg',
        ...clampBox({ x: 0.65, y: 5.58, w: leftW, h: 1.32 }),
        zIndex: 4,
        shapeType: 'roundRect',
        style: { fill: pal.surface, borderColor: pal.accent, borderWidth: 1.25, borderRadius: 0.12, opacity: 1 },
      });
      elements.push({
        id: makeId('txt'),
        type: 'text',
        role: 'callout',
        ...clampBox({ x: 0.88, y: 5.72, w: leftW - 0.45, h: 1.05 }),
        zIndex: 20,
        text: noteText,
        style: {
          fontFamily: pal.bodyFont,
          fontSize: fitFontSize(noteText, leftW - 0.45, 1.05, 12, 9.5),
          fontWeight: 'normal',
          color: pal.text,
          align: 'left',
        },
      });
    }

    // Right column: native diagram, chart, or table + small thumbnail photo if diagram has space
    if (hasDiagram) {
      elements.push({
        id: makeId('dgm'),
        type: 'diagram',
        role: 'diagram',
        ...clampBox({ x: 6.35, y: contentTopY, w: 6.33, h: hasImage ? 3.05 : 4.65 }),
        zIndex: 12,
        diagramType: slide.diagram.diagramType || 'flow',
        title: slide.diagram.title || title,
        nodes: slide.diagram.nodes,
        style: { fill: pal.surface, borderColor: pal.border, borderRadius: 0.14, color: pal.text, accent: pal.accent },
      });
      if (hasImage) {
        elements.push({
          id: makeId('img'),
          type: 'image',
          role: 'visual',
          ...clampBox({ x: 6.35, y: 5.48, w: 6.33, h: 1.42 }),
          zIndex: 10,
          src: slide.imageUrl,
          originalSrc: slide.originalImageUrl || slide.imageUrl,
          caption: slide.imageCaption || title,
          imageSource: slide.imageSource || 'resolved',
          style: { borderRadius: 0.12, fit: slide.imageFit || 'cover', opacity: 1 },
          crop: slide.imageCrop || { zoom: 1, offsetX: 0, offsetY: 0 },
        });
      }
    } else if (hasChart) {
      elements.push({
        id: makeId('cht'),
        type: 'chart',
        role: 'chart',
        ...clampBox({ x: 6.35, y: contentTopY, w: 6.33, h: 4.65 }),
        zIndex: 12,
        chartType: slide.chartData.chartType || 'bar',
        title: slide.chartData.title || title,
        categories: slide.chartData.categories,
        series: slide.chartData.series,
        style: { fill: pal.surface, borderColor: pal.border, borderRadius: 0.14, color: pal.text, accent: pal.accent },
      });
    } else if (hasTable) {
      elements.push({
        id: makeId('tbl'),
        type: 'table',
        role: 'table',
        ...clampBox({ x: 6.35, y: contentTopY, w: 6.33, h: 4.65 }),
        zIndex: 12,
        title: slide.tableData.title || title,
        headers: slide.tableData.headers,
        rows: slide.tableData.rows,
        style: { fill: pal.surface, borderColor: pal.border, borderRadius: 0.12, color: pal.text, accent: pal.accent },
      });
    }
    return elements;
  }

  // TEXT + IMAGE SLIDE OR COMPARISON / CONCLUSION
  const leftWidth = hasRichVisual ? 6.55 : 12.0;
  elements.push({
    id: makeId('shp'),
    type: 'shape',
    role: 'card',
    ...clampBox({ x: 0.65, y: contentTopY, w: leftWidth, h: 3.18 }),
    zIndex: 3,
    shapeType: 'roundRect',
    style: { fill: pal.surface, borderColor: pal.border, borderWidth: 1, borderRadius: 0.14, opacity: 1 },
  });

  elements.push({
    id: makeId('txt'),
    type: 'text',
    role: 'bullets',
    ...clampBox({ x: 0.9, y: contentTopY + 0.18, w: leftWidth - 0.5, h: 2.82 }),
    zIndex: 20,
    items: bullets,
    text: bullets.map((b) => `• ${b}`).join('\n'),
    style: {
      fontFamily: pal.bodyFont,
      fontSize: fitBulletsFontSize(bullets, leftWidth - 0.5, 2.82, 14, 10),
      fontWeight: 'normal',
      color: pal.text,
      align: 'left',
    },
  });

  const bottomCardText = [explanation, example].filter(Boolean).join(' — ');
  if (bottomCardText) {
    elements.push({
      id: makeId('shp'),
      type: 'shape',
      role: 'callout-bg',
      ...clampBox({ x: 0.65, y: 5.6, w: leftWidth, h: 1.3 }),
      zIndex: 4,
      shapeType: 'roundRect',
      style: { fill: pal.surface, borderColor: pal.accent, borderWidth: 1.25, borderRadius: 0.12, opacity: 1 },
    });
    elements.push({
      id: makeId('txt'),
      type: 'text',
      role: 'callout',
      ...clampBox({ x: 0.9, y: 5.74, w: leftWidth - 0.5, h: 1.02 }),
      zIndex: 20,
      text: bottomCardText,
      style: {
        fontFamily: pal.bodyFont,
        fontSize: fitFontSize(bottomCardText, leftWidth - 0.5, 1.02, 12, 9.5),
        fontWeight: 'normal',
        color: pal.text,
        align: 'left',
      },
    });
  }

  if (hasImage) {
    elements.push({
      id: makeId('shp'),
      type: 'shape',
      role: 'image-frame',
      ...clampBox({ x: 7.45, y: contentTopY, w: 5.23, h: contentH }),
      zIndex: 2,
      shapeType: 'roundRect',
      style: { fill: pal.surface, borderColor: pal.border, borderWidth: 1, borderRadius: 0.16, opacity: 1 },
    });
    elements.push({
      id: makeId('img'),
      type: 'image',
      role: 'hero-image',
      ...clampBox({ x: 7.6, y: contentTopY + 0.15, w: 4.93, h: contentH - 0.65 }),
      zIndex: 10,
      src: slide.imageUrl,
      originalSrc: slide.originalImageUrl || slide.imageUrl,
      caption: slide.imageCaption || title,
      imageSource: slide.imageSource || 'resolved',
      style: { borderRadius: 0.12, fit: slide.imageFit || 'cover', opacity: 1 },
      crop: slide.imageCrop || { zoom: 1, offsetX: 0, offsetY: 0 },
    });
    elements.push({
      id: makeId('txt'),
      type: 'text',
      role: 'caption',
      ...clampBox({ x: 7.6, y: contentTopY + contentH - 0.42, w: 4.93, h: 0.34 }),
      zIndex: 20,
      text: slide.imageCaption || title,
      style: {
        fontFamily: pal.bodyFont,
        fontSize: 9.5,
        fontWeight: 'normal',
        color: pal.muted,
        align: 'left',
      },
    });
  }

  return elements;
}

/**
 * Ensures a presentation and every slide contain valid unified coordinate elements + metadata.
 */
export function applyCoordinateLayoutToPresentation(presentation, themeId = 'editorial') {
  const slides = Array.isArray(presentation?.slides) ? presentation.slides : [];
  const total = slides.length;
  const effectiveTheme = presentation?.theme || themeId || 'editorial';

  return {
    ...presentation,
    theme: effectiveTheme,
    dimensions: { width: SLIDE_W, height: SLIDE_H, unit: 'in' },
    slides: slides.map((slide, idx) => {
      const elements =
        Array.isArray(slide.elements) && slide.elements.length > 0
          ? slide.elements
          : buildSlideElements(slide, idx, total, effectiveTheme, presentation.title || '', presentation.language || 'English');
      return {
        ...slide,
        id: slide.id || makeId('slide'),
        slideNumber: idx + 1,
        elements,
      };
    }),
  };
}
