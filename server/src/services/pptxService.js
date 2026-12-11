import fs from 'fs';
import path from 'path';
import PptxGenJS from 'pptxgenjs';
import { UPLOADS_DIR } from './imageService.js';
import {
  applyCoordinateLayoutToPresentation,
  getPalette,
  SLIDE_H,
  SLIDE_W,
} from './slideLayoutService.js';
import { buildTopicIllustrationSvg } from '../utils/aiIllustrationEngine.js';

function cleanHex(hex = '151629', fallback = '151629') {
  const cleaned = String(hex || '')
    .trim()
    .replace(/^#/, '')
    .toUpperCase();
  if (/^[0-9A-F]{6}$/.test(cleaned)) return cleaned;
  if (/^[0-9A-F]{3}$/.test(cleaned)) {
    return cleaned
      .split('')
      .map((c) => c + c)
      .join('');
  }
  return fallback;
}

async function resolveImageDataForPptx(src = '', topic = '', title = '', idx = 0, pal) {
  if (typeof src === 'string' && src.startsWith('/api/assets/')) {
    const fname = path.basename(src);
    const diskPath = path.join(UPLOADS_DIR, fname);
    if (fs.existsSync(diskPath)) {
      const ext = path.extname(fname).toLowerCase();
      const mime =
        ext === '.jpg' || ext === '.jpeg'
          ? 'image/jpeg'
          : ext === '.webp'
          ? 'image/webp'
          : 'image/png';
      const buf = fs.readFileSync(diskPath);
      return `${mime};base64,${buf.toString('base64')}`;
    }
  }

  if (typeof src === 'string' && src.startsWith('data:image/')) {
    return src.replace(/^data:/, '');
  }

  if (typeof src === 'string' && src.startsWith('http')) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3200);
    try {
      const res = await fetch(src, {
        signal: controller.signal,
        headers: { 'User-Agent': 'SlideCraftAI/2.0' },
      });
      if (res.ok) {
        const ct = (res.headers.get('content-type') || '').toLowerCase();
        if (ct.startsWith('image/jpeg') || ct.startsWith('image/png') || ct.startsWith('image/webp')) {
          const buf = Buffer.from(await res.arrayBuffer());
          if (buf.length > 800) {
            return `${ct.split(';')[0]};base64,${buf.toString('base64')}`;
          }
        }
      }
    } catch {
      // fall through to topic SVG
    } finally {
      clearTimeout(timer);
    }
  }

  const svg = buildTopicIllustrationSvg({
    topic: topic || 'Presentation',
    slideTitle: title || `Slide ${idx + 1}`,
    slideIndex: idx,
    bg: pal.bg,
    accent: pal.accent,
    secondary: pal.secondary,
  });
  return `image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
}

function renderDiagramNative(pptxSlide, el, pal) {
  const { x, y, w, h } = el;
  const nodes = Array.isArray(el.nodes) ? el.nodes.slice(0, 6) : [];
  const accentHex = cleanHex(el.style?.accent || pal.accent);
  const surfaceHex = cleanHex(el.style?.fill || pal.surface);
  const borderHex = cleanHex(el.style?.borderColor || pal.border);
  const textHex = cleanHex(el.style?.color || pal.text);
  const mutedHex = cleanHex(pal.muted);

  // Outer diagram container card
  pptxSlide.addShape('roundRect', {
    x,
    y,
    w,
    h,
    rectRadius: 0.12,
    fill: { color: surfaceHex },
    line: { color: borderHex, width: 1 },
  });

  if (el.title) {
    pptxSlide.addText(el.title, {
      x: x + 0.2,
      y: y + 0.12,
      w: w - 0.4,
      h: 0.36,
      fontFace: pal.headingFont || 'DM Sans',
      fontSize: 12,
      bold: true,
      color: accentHex,
    });
  }

  if (nodes.length === 0) return;

  const innerTop = y + (el.title ? 0.56 : 0.22);
  const innerH = h - (el.title ? 0.72 : 0.44);
  const cols = nodes.length <= 2 ? nodes.length : 2;
  const rows = Math.ceil(nodes.length / cols);
  const gapX = 0.24;
  const gapY = 0.22;
  const boxW = (w - 0.4 - gapX * (cols - 1)) / cols;
  const boxH = Math.max(0.7, (innerH - gapY * (rows - 1)) / rows);

  nodes.forEach((node, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const nx = x + 0.2 + col * (boxW + gapX);
    const ny = innerTop + row * (boxH + gapY);

    // Connector line between sequential horizontal nodes
    if (col < cols - 1 && i + 1 < nodes.length) {
      pptxSlide.addShape('rect', {
        x: nx + boxW,
        y: ny + boxH / 2 - 0.02,
        w: gapX,
        h: 0.04,
        fill: { color: accentHex },
      });
    }

    // Native editable node card
    pptxSlide.addShape('roundRect', {
      x: nx,
      y: ny,
      w: boxW,
      h: boxH,
      rectRadius: 0.08,
      fill: { color: cleanHex(pal.bg) },
      line: { color: accentHex, width: 1.2 },
    });

    pptxSlide.addText(`${i + 1}. ${node.label || ''}`, {
      x: nx + 0.12,
      y: ny + 0.08,
      w: boxW - 0.24,
      h: 0.34,
      fontFace: pal.headingFont || 'DM Sans',
      fontSize: 11,
      bold: true,
      color: accentHex,
      valign: 'top',
    });

    if (node.detail) {
      pptxSlide.addText(String(node.detail), {
        x: nx + 0.12,
        y: ny + 0.42,
        w: boxW - 0.24,
        h: Math.max(0.3, boxH - 0.48),
        fontFace: pal.bodyFont || 'DM Sans',
        fontSize: 9.5,
        color: textHex || mutedHex,
        valign: 'top',
      });
    }
  });
}

function renderChartNative(pptx, pptxSlide, el, pal) {
  const { x, y, w, h } = el;
  const categories = Array.isArray(el.categories) ? el.categories : [];
  const series = Array.isArray(el.series) ? el.series : [];
  const surfaceHex = cleanHex(el.style?.fill || pal.surface);
  const borderHex = cleanHex(el.style?.borderColor || pal.border);
  const textHex = cleanHex(pal.text);
  const accentHex = cleanHex(pal.accent);
  const secondaryHex = cleanHex(pal.secondary);

  pptxSlide.addShape('roundRect', {
    x,
    y,
    w,
    h,
    rectRadius: 0.12,
    fill: { color: surfaceHex },
    line: { color: borderHex, width: 1 },
  });

  if (el.title) {
    pptxSlide.addText(el.title, {
      x: x + 0.22,
      y: y + 0.14,
      w: w - 0.44,
      h: 0.35,
      fontFace: pal.headingFont || 'DM Sans',
      fontSize: 12,
      bold: true,
      color: textHex,
    });
  }

  if (categories.length === 0 || series.length === 0) return;

  const chartData = series.map((s) => ({
    name: String(s.name || 'Series'),
    labels: categories.map(String),
    values: (Array.isArray(s.values) ? s.values : []).map((v) => Number(v) || 0),
  }));

  const chartType =
    el.chartType === 'line'
      ? pptx.ChartType.line
      : el.chartType === 'pie'
      ? pptx.ChartType.pie
      : pptx.ChartType.bar;

  pptxSlide.addChart(chartType, chartData, {
    x: x + 0.18,
    y: y + 0.56,
    w: w - 0.36,
    h: h - 0.72,
    barDir: 'col',
    chartColors: [accentHex, secondaryHex, '22C55E', 'F59E0B'],
    showLegend: series.length > 1,
    showValue: true,
    dataLabelColor: textHex,
    catAxisLabelColor: textHex,
    valAxisLabelColor: cleanHex(pal.muted),
    valGridLine: { color: borderHex, style: 'dash', size: 0.5 },
  });
}

function renderTableNative(pptxSlide, el, pal) {
  const { x, y, w, h } = el;
  const headers = Array.isArray(el.headers) ? el.headers : [];
  const rows = Array.isArray(el.rows) ? el.rows : [];
  if (headers.length === 0 && rows.length === 0) return;

  const tableRows = [];
  if (headers.length > 0) {
    tableRows.push(
      headers.map((hd) => ({
        text: String(hd),
        options: {
          bold: true,
          color: 'FFFFFF',
          fill: { color: cleanHex(pal.accent) },
          fontFace: pal.headingFont || 'DM Sans',
          fontSize: 11,
        },
      }))
    );
  }
  rows.forEach((row, rIdx) => {
    tableRows.push(
      (Array.isArray(row) ? row : [row]).map((cell) => ({
        text: String(cell ?? ''),
        options: {
          color: cleanHex(pal.text),
          fill: { color: rIdx % 2 === 0 ? cleanHex(pal.surface) : cleanHex(pal.bg) },
          fontFace: pal.bodyFont || 'DM Sans',
          fontSize: 10,
        },
      }))
    );
  });

  pptxSlide.addTable(tableRows, {
    x,
    y,
    w,
    h,
    border: { pt: 1, color: cleanHex(pal.border) },
    valign: 'middle',
  });
}

export async function generatePptxBuffer(presentation, requirements = {}) {
  const themeId = presentation?.theme || requirements?.theme || 'editorial';
  const normalizedDeck = applyCoordinateLayoutToPresentation(presentation, themeId);
  const pal = getPalette(themeId);

  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_WIDE'; // 13.333 × 7.5 inches exact 16:9
  pptx.author = 'SlideCraft AI Studio';
  pptx.company = 'SlideCraft AI';
  pptx.subject = normalizedDeck.title || requirements?.topic || 'Presentation';
  pptx.title = normalizedDeck.title || requirements?.topic || 'SlideCraft Presentation';

  const slides = normalizedDeck.slides || [];

  // Resolve all image elements in parallel first for fast export
  const imageDataMap = new Map();
  const imageJobs = [];
  slides.forEach((s, sIdx) => {
    (s.elements || []).forEach((el) => {
      if (el.type === 'image' && el.src) {
        imageJobs.push(
          resolveImageDataForPptx(el.src, normalizedDeck.title, s.title, sIdx, pal).then((data) => {
            imageDataMap.set(el.id, data);
          })
        );
      }
    });
  });
  await Promise.all(imageJobs);

  for (let sIdx = 0; sIdx < slides.length; sIdx++) {
    const s = slides[sIdx];
    const pptxSlide = pptx.addSlide();
    pptxSlide.background = { color: cleanHex(s.backgroundColor || pal.bg) };

    const sortedElements = [...(s.elements || [])].sort(
      (a, b) => (Number(a.zIndex) || 0) - (Number(b.zIndex) || 0)
    );

    for (const el of sortedElements) {
      const x = Math.max(0, Math.min(SLIDE_W, Number(el.x) || 0));
      const y = Math.max(0, Math.min(SLIDE_H, Number(el.y) || 0));
      const w = Math.max(0.05, Math.min(SLIDE_W - x, Number(el.w) || 1));
      const h = Math.max(0.05, Math.min(SLIDE_H - y, Number(el.h) || 0.4));

      if (el.type === 'line') {
        pptxSlide.addShape('rect', {
          x,
          y,
          w,
          h,
          fill: { color: cleanHex(el.style?.fill || pal.accent) },
        });
      } else if (el.type === 'shape') {
        const shapeName =
          el.shapeType === 'ellipse'
            ? 'ellipse'
            : el.shapeType === 'rect'
            ? 'rect'
            : 'roundRect';
        const opts = {
          x,
          y,
          w,
          h,
          fill: {
            color: cleanHex(el.style?.fill || pal.surface),
            transparency: Math.round((1 - (el.style?.opacity ?? 1)) * 100),
          },
        };
        if (shapeName === 'roundRect') {
          opts.rectRadius = Number(el.style?.borderRadius) || 0.12;
        }
        if (el.style?.borderColor) {
          opts.line = {
            color: cleanHex(el.style.borderColor),
            width: Number(el.style.borderWidth) || 1,
          };
        }
        pptxSlide.addShape(shapeName, opts);
      } else if (el.type === 'image') {
        const data = imageDataMap.get(el.id);
        if (data) {
          pptxSlide.addImage({
            data,
            x,
            y,
            w,
            h,
            sizing: {
              type: el.style?.fit === 'contain' ? 'contain' : 'cover',
              w,
              h,
            },
          });
        }
      } else if (el.type === 'diagram') {
        renderDiagramNative(pptxSlide, { ...el, x, y, w, h }, pal);
      } else if (el.type === 'chart') {
        renderChartNative(pptx, pptxSlide, { ...el, x, y, w, h }, pal);
      } else if (el.type === 'table') {
        renderTableNative(pptxSlide, { ...el, x, y, w, h }, pal);
      } else if (el.type === 'text') {
        const fontFace = el.style?.fontFamily || pal.bodyFont || 'DM Sans';
        const fontSize = Number(el.style?.fontSize) || 14;
        const color = cleanHex(el.style?.color || pal.text);
        const align = el.style?.align || 'left';
        const bold = el.style?.fontWeight === 'bold' || el.style?.bold === true;
        const italic = Boolean(el.style?.italic);
        const underline = Boolean(el.style?.underline);

        if (Array.isArray(el.items) && el.items.length > 0) {
          const runs = el.items.map((item) => ({
            text: String(item),
            options: {
              bullet: { code: '2022', color: cleanHex(pal.accent) },
              paraSpaceAfter: 6,
              breakLine: true,
              fontFace,
              fontSize,
              color,
              bold,
              italic,
            },
          }));
          pptxSlide.addText(runs, {
            x,
            y,
            w,
            h,
            align,
            valign: 'top',
            wrap: true,
          });
        } else {
          pptxSlide.addText(String(el.text || ''), {
            x,
            y,
            w,
            h,
            fontFace,
            fontSize,
            color,
            bold,
            italic,
            underline: underline ? { style: 'sng' } : undefined,
            align,
            valign: 'top',
            wrap: true,
          });
        }
      }
    }

    if (s.speakerNotes) {
      pptxSlide.addNotes(String(s.speakerNotes));
    }
  }

  return pptx.write({ outputType: 'nodebuffer' });
}
