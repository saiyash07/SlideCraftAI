import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { getThemeById } from '../utils/themeRegistry';
import { clampBox, ensureSlideElements, SLIDE_H, SLIDE_W } from '../utils/slideCoordinateLayout';

function getElementAnimationProps(anim, present) {
  if (!present || !anim || !anim.effect || anim.effect === 'none') {
    return {};
  }
  const duration = Math.max(0.15, (Number(anim.durationMs) || 380) / 1000);
  const delay = Math.max(0, (Number(anim.delayMs) || 0) / 1000);
  switch (anim.effect) {
    case 'rise':
      return {
        initial: { opacity: 0, y: 18 },
        animate: { opacity: 1, y: 0 },
        transition: { duration, delay },
      };
    case 'zoom':
      return {
        initial: { opacity: 0, scale: 0.92 },
        animate: { opacity: 1, scale: 1 },
        transition: { duration, delay },
      };
    case 'slideLeft':
      return {
        initial: { opacity: 0, x: 24 },
        animate: { opacity: 1, x: 0 },
        transition: { duration, delay },
      };
    case 'fade':
    default:
      return {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        transition: { duration, delay },
      };
  }
}

function DiagramNodeRenderer({ el, pal, scale }) {
  const nodes = Array.isArray(el.nodes) ? el.nodes.slice(0, 6) : [];
  const accent = el.style?.accent || pal.accent;
  const cols = nodes.length <= 2 ? Math.max(1, nodes.length) : 2;

  return (
    <div
      className="w-full h-full flex flex-col justify-between overflow-hidden"
      style={{
        backgroundColor: el.style?.fill || pal.surface,
        border: `1px solid ${el.style?.borderColor || pal.border}`,
        borderRadius: `${(el.style?.borderRadius || 0.14) * 72 * scale}px`,
        padding: `${10 * scale}px ${14 * scale}px`,
      }}
    >
      {el.title && (
        <div
          style={{
            color: accent,
            fontSize: `${Math.max(8, 12 * scale)}px`,
            fontWeight: 700,
            fontFamily: pal.headingFont,
            marginBottom: `${6 * scale}px`,
          }}
          className="truncate"
        >
          {el.title}
        </div>
      )}
      <div
        className="grid flex-1 items-stretch"
        style={{
          gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
          gap: `${8 * scale}px`,
        }}
      >
        {nodes.map((node, idx) => (
          <div
            key={idx}
            className="flex flex-col justify-start rounded-lg overflow-hidden"
            style={{
              backgroundColor: pal.bg,
              border: `1px solid ${accent}`,
              padding: `${7 * scale}px ${9 * scale}px`,
            }}
          >
            <div
              style={{
                color: accent,
                fontSize: `${Math.max(7, 11 * scale)}px`,
                fontWeight: 700,
                lineHeight: 1.2,
              }}
              className="truncate"
            >
              {idx + 1}. {node.label}
            </div>
            {node.detail && (
              <div
                style={{
                  color: pal.text,
                  fontSize: `${Math.max(6.5, 9.5 * scale)}px`,
                  lineHeight: 1.28,
                  marginTop: `${3 * scale}px`,
                }}
                className="line-clamp-3"
              >
                {node.detail}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function ChartRenderer({ el, pal, scale }) {
  const categories = Array.isArray(el.categories) ? el.categories : [];
  const series = Array.isArray(el.series) ? el.series : [];
  const firstSeries = series[0]?.values || [];
  const maxVal = Math.max(10, ...firstSeries.map((v) => Number(v) || 0));
  const accent = el.style?.accent || pal.accent;
  const secondary = pal.secondary || accent;

  return (
    <div
      className="w-full h-full flex flex-col justify-between overflow-hidden"
      style={{
        backgroundColor: el.style?.fill || pal.surface,
        border: `1px solid ${el.style?.borderColor || pal.border}`,
        borderRadius: `${(el.style?.borderRadius || 0.14) * 72 * scale}px`,
        padding: `${12 * scale}px ${14 * scale}px`,
      }}
    >
      {el.title && (
        <div
          style={{
            color: pal.text,
            fontSize: `${Math.max(8, 12 * scale)}px`,
            fontWeight: 700,
            fontFamily: pal.headingFont,
          }}
          className="truncate"
        >
          {el.title}
        </div>
      )}

      <div className="flex-1 flex items-end gap-2 pt-3 pb-1">
        {categories.map((cat, idx) => {
          const val = Number(firstSeries[idx]) || 0;
          const pct = Math.max(8, Math.min(100, Math.round((val / maxVal) * 100)));
          return (
            <div key={idx} className="flex-1 h-full flex flex-col items-center justify-end gap-1 min-w-0">
              <span
                style={{
                  color: pal.text,
                  fontSize: `${Math.max(6.5, 10 * scale)}px`,
                  fontWeight: 700,
                }}
              >
                {val}
              </span>
              <div
                className="w-full rounded-t-md transition-all"
                style={{
                  height: `${pct * 0.72}%`,
                  minHeight: '6px',
                  background: idx % 2 === 0 ? accent : secondary,
                }}
              />
              <span
                style={{
                  color: pal.muted,
                  fontSize: `${Math.max(6, 9 * scale)}px`,
                  lineHeight: 1.15,
                }}
                className="text-center truncate w-full"
                title={cat}
              >
                {cat}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function TableRenderer({ el, pal, scale }) {
  const headers = Array.isArray(el.headers) ? el.headers : [];
  const rows = Array.isArray(el.rows) ? el.rows : [];
  return (
    <div
      className="w-full h-full overflow-hidden"
      style={{
        backgroundColor: el.style?.fill || pal.surface,
        border: `1px solid ${el.style?.borderColor || pal.border}`,
        borderRadius: `${(el.style?.borderRadius || 0.12) * 72 * scale}px`,
      }}
    >
      <table className="w-full h-full border-collapse text-left">
        {headers.length > 0 && (
          <thead>
            <tr style={{ backgroundColor: pal.accent, color: '#FFFFFF' }}>
              {headers.map((h, i) => (
                <th
                  key={i}
                  style={{
                    fontSize: `${Math.max(7, 11 * scale)}px`,
                    padding: `${5 * scale}px ${8 * scale}px`,
                    fontWeight: 700,
                  }}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
        )}
        <tbody>
          {rows.map((r, rIdx) => (
            <tr
              key={rIdx}
              style={{
                backgroundColor: rIdx % 2 === 0 ? pal.surface : pal.bg,
                color: pal.text,
                borderTop: `1px solid ${pal.border}`,
              }}
            >
              {(Array.isArray(r) ? r : [r]).map((c, cIdx) => (
                <td
                  key={cIdx}
                  style={{
                    fontSize: `${Math.max(6.5, 10 * scale)}px`,
                    padding: `${4 * scale}px ${8 * scale}px`,
                  }}
                >
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function SlideCanvas({
  slide,
  index = 0,
  totalSlides = 1,
  topic = '',
  language,
  requirements = null,
  themeId = 'editorial',
  compact = false,
  present = false,
  interactive = false,
  selectedElementId = null,
  onSelectElement,
  onUpdateElement,
  className = '',
}) {
  const stageRef = useRef(null);
  const [stageWidth, setStageWidth] = useState(compact ? 260 : 880);
  const [editingId, setEditingId] = useState(null);
  const [dragState, setDragState] = useState(null);

  const pal = getThemeById(themeId);
  const effectiveLanguage = language || requirements?.language || 'English';

  useEffect(() => {
    const node = stageRef.current;
    if (!node) return;
    const measure = () => {
      const w = node.getBoundingClientRect().width;
      if (w > 20) setStageWidth(w);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(node);
    return () => ro.disconnect();
  }, []);

  // 13.333 in * 72 pt/in = 960pt width
  const scale = stageWidth / 960;

  const elements = useMemo(
    () =>
      [...ensureSlideElements(slide, index, totalSlides, themeId, topic, effectiveLanguage)].sort(
        (a, b) => (Number(a.zIndex) || 0) - (Number(b.zIndex) || 0)
      ),
    [slide, index, totalSlides, themeId, topic, effectiveLanguage]
  );

  // Interactive Pointer Drag / Resize in inches
  useEffect(() => {
    if (!dragState || !interactive || !onUpdateElement) return;

    const handleMove = (e) => {
      const rect = stageRef.current?.getBoundingClientRect();
      if (!rect || rect.width <= 0 || rect.height <= 0) return;
      const dxIn = ((e.clientX - dragState.startX) / rect.width) * SLIDE_W;
      const dyIn = ((e.clientY - dragState.startY) / rect.height) * SLIDE_H;

      if (dragState.mode === 'move') {
        const nextBox = clampBox({
          x: dragState.origBox.x + dxIn,
          y: dragState.origBox.y + dyIn,
          w: dragState.origBox.w,
          h: dragState.origBox.h,
        });
        onUpdateElement(dragState.elementId, nextBox);
      } else if (dragState.mode === 'resize') {
        const nextBox = clampBox({
          x: dragState.origBox.x,
          y: dragState.origBox.y,
          w: Math.max(0.6, dragState.origBox.w + dxIn),
          h: Math.max(0.35, dragState.origBox.h + dyIn),
        });
        onUpdateElement(dragState.elementId, nextBox);
      }
    };

    const handleUp = () => setDragState(null);
    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };
  }, [dragState, interactive, onUpdateElement]);

  const startDrag = (e, el, mode) => {
    if (!interactive || editingId === el.id) return;
    e.stopPropagation();
    onSelectElement?.(el.id);
    setDragState({
      mode,
      elementId: el.id,
      startX: e.clientX,
      startY: e.clientY,
      origBox: { x: el.x, y: el.y, w: el.w, h: el.h },
    });
  };

  return (
    <div
      ref={stageRef}
      onClick={() => interactive && onSelectElement?.(null)}
      className={`relative w-full aspect-[16/9] overflow-hidden select-none ${className}`}
      style={{
        background: slide?.backgroundColor || pal.gradient || pal.bg,
        color: pal.text,
        fontFamily: pal.bodyFont,
      }}
    >
      {/* Rich Theme Architectural & Animated Pattern Overlays */}
      {pal.pattern === 'grid' && (
        <div
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage: `linear-gradient(to right, ${pal.accent}30 1px, transparent 1px), linear-gradient(to bottom, ${pal.accent}30 1px, transparent 1px)`,
            backgroundSize: `${24 * scale}px ${24 * scale}px`,
          }}
        />
      )}

      {pal.pattern === 'circuit' && (
        <div
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage: `radial-gradient(${pal.accent}55 1.2px, transparent 1.2px), linear-gradient(to right, ${pal.accent}1A 1px, transparent 1px), linear-gradient(to bottom, ${pal.secondary}1A 1px, transparent 1px)`,
            backgroundSize: `${28 * scale}px ${28 * scale}px`,
          }}
        />
      )}

      {pal.pattern === 'dots' && (
        <div
          className="pointer-events-none absolute inset-0 opacity-25"
          style={{
            backgroundImage: `radial-gradient(${pal.accent}55 1.3px, transparent 1.3px)`,
            backgroundSize: `${18 * scale}px ${18 * scale}px`,
          }}
        />
      )}

      {pal.pattern === 'diagonal' && (
        <div
          className="pointer-events-none absolute inset-0 opacity-15"
          style={{
            backgroundImage: `repeating-linear-gradient(135deg, ${pal.accent}30 0px, ${pal.accent}30 1px, transparent 1px, transparent ${16 * scale}px)`,
          }}
        />
      )}

      {(pal.pattern === 'aurora' || pal.pattern === 'orb') && (
        <>
          <motion.div
            animate={
              compact
                ? undefined
                : { x: [0, 14, -8, 0], y: [0, -10, 8, 0], scale: [1, 1.08, 0.96, 1] }
            }
            transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
            className="pointer-events-none absolute -top-12 -right-12 rounded-full blur-2xl opacity-35"
            style={{
              width: `${220 * scale}px`,
              height: `${220 * scale}px`,
              background: pal.accent,
            }}
          />
          <motion.div
            animate={
              compact
                ? undefined
                : { x: [0, -12, 10, 0], y: [0, 12, -8, 0], scale: [1, 0.94, 1.06, 1] }
            }
            transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
            className="pointer-events-none absolute -bottom-14 -left-10 rounded-full blur-2xl opacity-30"
            style={{
              width: `${240 * scale}px`,
              height: `${240 * scale}px`,
              background: pal.secondary || pal.accent,
            }}
          />
        </>
      )}

      {elements.map((el) => {
        const isSelected = interactive && selectedElementId === el.id;
        const isEditingText = interactive && editingId === el.id && el.type === 'text';

        const leftPct = `${(el.x / SLIDE_W) * 100}%`;
        const topPct = `${(el.y / SLIDE_H) * 100}%`;
        const widthPct = `${(el.w / SLIDE_W) * 100}%`;
        const heightPct = `${(el.h / SLIDE_H) * 100}%`;

        const Wrapper = present && el.animation?.effect && el.animation.effect !== 'none' ? motion.div : 'div';
        const animProps = getElementAnimationProps(el.animation, present);

        return (
          <Wrapper
            key={el.id}
            {...animProps}
            onPointerDown={(e) => {
              if (!interactive) return;
              startDrag(e, el, 'move');
            }}
            onClick={(e) => {
              if (!interactive) return;
              e.stopPropagation();
              onSelectElement?.(el.id);
            }}
            onDoubleClick={(e) => {
              if (!interactive) return;
              e.stopPropagation();
              if (el.type === 'text') {
                onSelectElement?.(el.id);
                setEditingId(el.id);
              }
            }}
            style={{
              position: 'absolute',
              left: leftPct,
              top: topPct,
              width: widthPct,
              height: heightPct,
              zIndex: Number(el.zIndex) || 10,
              cursor: interactive ? (isEditingText ? 'text' : 'move') : 'default',
            }}
            className={`group ${
              isSelected
                ? 'ring-2 ring-[#FF705B] ring-offset-1 ring-offset-transparent'
                : interactive
                ? 'hover:ring-1 hover:ring-[#00E5FF]/70'
                : ''
            }`}
          >
            {el.type === 'line' && (
              <div
                className="w-full h-full"
                style={{
                  backgroundColor: el.style?.fill || pal.accent,
                  borderRadius: '999px',
                  opacity: el.style?.opacity ?? 1,
                }}
              />
            )}

            {el.type === 'shape' && (
              <div
                className="w-full h-full"
                style={{
                  backgroundColor: el.style?.fill || pal.surface,
                  border: el.style?.borderColor
                    ? `${Math.max(1, (el.style?.borderWidth || 1) * scale)}px solid ${el.style.borderColor}`
                    : 'none',
                  borderRadius:
                    el.shapeType === 'ellipse'
                      ? '9999px'
                      : el.shapeType === 'rect'
                      ? '0px'
                      : `${(el.style?.borderRadius || 0.14) * 72 * scale}px`,
                  opacity: el.style?.opacity ?? 1,
                }}
              />
            )}

            {el.type === 'image' && (
              <div
                className="w-full h-full overflow-hidden bg-black/10"
                style={{
                  borderRadius: `${(el.style?.borderRadius || 0.12) * 72 * scale}px`,
                  opacity: el.style?.opacity ?? 1,
                }}
              >
                <img
                  src={el.src}
                  alt={el.caption || topic || 'Slide Visual'}
                  draggable={false}
                  className="w-full h-full transition-transform duration-150"
                  style={{
                    objectFit: el.style?.fit === 'contain' ? 'contain' : 'cover',
                    transform: el.crop
                      ? `scale(${el.crop.zoom || 1}) translate(${el.crop.offsetX || 0}%, ${el.crop.offsetY || 0}%)`
                      : undefined,
                  }}
                />
              </div>
            )}

            {el.type === 'diagram' && <DiagramNodeRenderer el={el} pal={pal} scale={scale} />}

            {el.type === 'chart' && <ChartRenderer el={el} pal={pal} scale={scale} />}

            {el.type === 'table' && <TableRenderer el={el} pal={pal} scale={scale} />}

            {el.type === 'text' && (
              isEditingText ? (
                <textarea
                  autoFocus
                  value={
                    Array.isArray(el.items)
                      ? el.items.join('\n')
                      : String(el.text || '')
                  }
                  onChange={(e) => {
                    const val = e.target.value;
                    if (Array.isArray(el.items)) {
                      const nextItems = val.split('\n');
                      onUpdateElement?.(el.id, {
                        items: nextItems,
                        text: nextItems.map((line) => (line.trim() ? `• ${line.trim()}` : '')).join('\n'),
                      });
                    } else {
                      onUpdateElement?.(el.id, { text: val });
                    }
                  }}
                  onBlur={() => setEditingId(null)}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape' || ((e.metaKey || e.ctrlKey) && e.key === 'Enter')) {
                      setEditingId(null);
                    }
                  }}
                  style={{
                    fontFamily: el.style?.fontFamily || pal.bodyFont,
                    fontSize: `${Math.max(8, (el.style?.fontSize || 14) * scale)}px`,
                    fontWeight: el.style?.fontWeight || 'normal',
                    fontStyle: el.style?.italic ? 'italic' : 'normal',
                    textDecoration: el.style?.underline ? 'underline' : 'none',
                    color: el.style?.color || pal.text,
                    textAlign: el.style?.align || 'left',
                    lineHeight: 1.32,
                  }}
                  className="w-full h-full bg-black/5 rounded p-0.5 outline-none resize-none select-text"
                />
              ) : (
                <div
                  style={{
                    fontFamily: el.style?.fontFamily || pal.bodyFont,
                    fontSize: `${Math.max(6, (el.style?.fontSize || 14) * scale)}px`,
                    fontWeight: el.style?.fontWeight || 'normal',
                    fontStyle: el.style?.italic ? 'italic' : 'normal',
                    textDecoration: el.style?.underline ? 'underline' : 'none',
                    color: el.style?.color || pal.text,
                    textAlign: el.style?.align || 'left',
                    lineHeight: 1.32,
                    opacity: el.style?.opacity ?? 1,
                  }}
                  className="w-full h-full overflow-hidden whitespace-pre-wrap break-words"
                >
                  {Array.isArray(el.items) && el.items.length > 0 ? (
                    <ul className="space-y-1">
                      {el.items.map((item, i) => (
                        <li key={i} className="flex items-start gap-1.5">
                          <span style={{ color: pal.accent }} className="shrink-0 font-bold">
                            •
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    el.text
                  )}
                </div>
              )
            )}

            {/* Resize corner handle when selected */}
            {isSelected && !isEditingText && (
              <button
                type="button"
                aria-label="Resize element"
                onPointerDown={(e) => startDrag(e, el, 'resize')}
                className="absolute -bottom-1.5 -right-1.5 w-3.5 h-3.5 rounded-full bg-[#FF705B] border-2 border-white shadow cursor-nwse-resize z-50"
              />
            )}
          </Wrapper>
        );
      })}
    </div>
  );
}
