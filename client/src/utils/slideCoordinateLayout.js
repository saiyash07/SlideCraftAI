import { getThemeById } from './themeRegistry';

export const SLIDE_W = 13.333;
export const SLIDE_H = 7.5;

function makeId(prefix = 'el') {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

const SMALL_WORDS = new Set(['a', 'an', 'and', 'as', 'at', 'but', 'by', 'for', 'in', 'nor', 'of', 'on', 'or', 'so', 'the', 'to', 'up', 'via', 'vs', 'with']);

export function formatSlideHeading(raw = '') {
  const clean = String(raw || '').trim();
  if (!clean) return clean;
  const words = clean.split(/\s+/);
  return words
    .map((word, idx) => {
      if (!/[a-zA-Z]/.test(word)) return word;
      if (word.length > 1 && word === word.toUpperCase() && /^[A-Z0-9-]+$/.test(word)) {
        return word;
      }
      const lower = word.toLowerCase();
      if (idx > 0 && idx < words.length - 1 && SMALL_WORDS.has(lower)) {
        return lower;
      }
      return word.charAt(0).toUpperCase() + word.slice(1);
    })
    .join(' ');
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
 * Generates unified 16:9 elements[] for a slide whenever elements don't exist yet (e.g. legacy localStorage decks)
 * or when resetting a slide layout cleanly to match a selected theme.
 */
const KICKER_BY_LANG = {
  English: 'PRESENTATION STUDIO',
  Hindi: 'प्रस्तुति स्टूडियो',
  Spanish: 'ESTUDIO DE PRESENTACIÓN',
  French: 'STUDIO DE PRÉSENTATION',
};

export function buildClientSlideElements(slide, index = 0, totalSlides = 1, themeId = 'editorial', topic = '', language = 'English') {
  const pal = getThemeById(themeId);
  const kickerLabel = KICKER_BY_LANG[language] || KICKER_BY_LANG.English;
  const layout =
    slide?.layout ||
    (index === 0 ? 'cover' : index === totalSlides - 1 ? 'thank-you' : 'text-image');
  const title = formatSlideHeading(String(slide?.title || topic || `Slide ${index + 1}`));
  const mainContent = String(slide?.mainContent || '');
  const bullets = Array.isArray(slide?.bulletPoints) ? slide.bulletPoints.filter(Boolean) : [];
  const explanation = String(slide?.explanation || '');
  const example = String(slide?.example || '');
  const hasImage = Boolean(slide?.imageUrl);
  const hasDiagram = Boolean(slide?.diagram?.nodes?.length);
  const hasChart = Boolean(slide?.chartData?.categories?.length);
  const hasTable = Boolean(slide?.tableData?.headers?.length);

  const elements = [];

  elements.push({
    id: makeId('line'),
    type: 'line',
    role: 'accent-bar',
    ...clampBox({ x: 0.65, y: 0.34, w: 0.95, h: 0.055 }),
    zIndex: 5,
    orientation: 'horizontal',
    style: { fill: pal.accent, borderRadius: 0.03, opacity: 1 },
  });

  elements.push({
    id: makeId('txt'),
    type: 'text',
    role: 'slide-number',
    ...clampBox({ x: 11.4, y: 0.32, w: 1.3, h: 0.34 }),
    zIndex: 20,
    text: `${String(index + 1).padStart(2, '0')} / ${String(totalSlides).padStart(2, '0')}`,
    style: { fontFamily: pal.bodyFont, fontSize: 10, fontWeight: 'bold', color: pal.muted, align: 'right' },
  });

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
      text: kickerLabel,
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

  if (layout === 'thank-you') {
    const isHindi = String(language || '').trim().toLowerCase() === 'hindi' || String(language || '').trim() === 'हिन्दी';
    const hasLatinTopic = isHindi && /[a-z]{2,}/i.test(String(topic || ''));
    const safeKicker = topic && !hasLatinTopic ? topic.toUpperCase() : kickerLabel;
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
      text: safeKicker,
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
      style: { fontFamily: pal.bodyFont, fontSize: 9.5, fontWeight: 'normal', color: pal.muted, align: 'left' },
    });
  }

  return elements;
}

export function ensureSlideElements(slide, index = 0, total = 1, themeId = 'editorial', topic = '', language = 'English') {
  if (Array.isArray(slide?.elements) && slide.elements.length > 0) {
    return slide.elements;
  }
  return buildClientSlideElements(slide, index, total, themeId, topic, language);
}

/**
 * Updates theme palette colors on existing elements smoothly without wiping user text or layout positions.
 */
export function rethemeSlideElements(elements = [], nextThemeId = 'editorial') {
  const pal = getThemeById(nextThemeId);
  return elements.map((el) => {
    const next = { ...el, style: { ...(el.style || {}) } };
    if (el.type === 'line') {
      next.style.fill = pal.accent;
    } else if (el.type === 'shape') {
      next.style.fill = pal.surface;
      next.style.borderColor = el.role === 'callout-bg' ? pal.accent : pal.border;
    } else if (el.type === 'text') {
      if (el.role === 'title') {
        next.style.fontFamily = pal.headingFont;
        next.style.color = pal.text;
      } else if (el.role === 'kicker') {
        next.style.color = pal.accent;
      } else if (el.role === 'subtitle' || el.role === 'caption' || el.role === 'slide-number') {
        next.style.color = pal.muted;
      } else {
        next.style.fontFamily = pal.bodyFont;
        next.style.color = pal.text;
      }
    } else if (el.type === 'diagram' || el.type === 'chart' || el.type === 'table') {
      next.style.fill = pal.surface;
      next.style.borderColor = pal.border;
      next.style.color = pal.text;
      next.style.accent = pal.accent;
    }
    return next;
  });
}

export function createNewTextElement(text = 'Click to edit text', themeId = 'editorial') {
  const pal = getThemeById(themeId);
  return {
    id: makeId('txt'),
    type: 'text',
    role: 'custom-text',
    ...clampBox({ x: 2.2, y: 2.4, w: 4.5, h: 1.0 }),
    zIndex: 25,
    text,
    style: {
      fontFamily: pal.bodyFont,
      fontSize: 16,
      fontWeight: 'normal',
      color: pal.text,
      align: 'left',
    },
  };
}

export function createNewShapeElement(shapeType = 'roundRect', themeId = 'editorial') {
  const pal = getThemeById(themeId);
  return {
    id: makeId('shp'),
    type: 'shape',
    role: 'custom-shape',
    ...clampBox({ x: 3.5, y: 2.2, w: 3.0, h: 1.6 }),
    zIndex: 15,
    shapeType,
    style: {
      fill: pal.surface,
      borderColor: pal.accent,
      borderWidth: 1.5,
      borderRadius: 0.14,
      opacity: 1,
    },
  };
}
