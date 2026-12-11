import React, { useRef } from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowDown,
  ArrowUp,
  Bold,
  Copy,
  Image as ImageIcon,
  Italic,
  Maximize,
  Minus,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
  Underline,
  Upload,
} from 'lucide-react';

const FONT_FAMILIES = [
  'Orbitron',
  'Syne',
  'Outfit',
  'Bricolage Grotesque',
  'Space Grotesk',
  'Playfair Display',
  'Fraunces',
  'Fredoka',
  'Plus Jakarta Sans',
  'JetBrains Mono',
  'DM Sans',
  'Inter',
  'Lora',
  'Georgia',
];

const QUICK_COLORS = ['#151629', '#FFFFFF', '#FF705B', '#37346F', '#00E5FF', '#2D8A56', '#F59E0B', '#E11D48'];

const ANIMATIONS = [
  { id: 'none', label: 'No anim' },
  { id: 'fade', label: 'Fade' },
  { id: 'rise', label: 'Rise' },
  { id: 'zoom', label: 'Zoom' },
  { id: 'slideLeft', label: 'Slide Left' },
];

export function FloatingElementToolbar({
  element,
  onUpdateElement,
  onDuplicateElement,
  onDeleteElement,
  onLayerStep,
  onOpenImageSearch,
  onUploadImageFile,
  onRestoreOriginalImage,
}) {
  const fileInputRef = useRef(null);

  if (!element) return null;

  const style = element.style || {};

  const updateStyle = (patch) => {
    onUpdateElement(element.id, {
      style: { ...style, ...patch },
    });
  };

  return (
    <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-[#E5E0D5] bg-white/95 backdrop-blur-md px-3 py-2 shadow-lg text-xs text-[#151629]">
      {/* Type Tag */}
      <span className="rounded-md bg-[#F6F3EC] px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-[#37346F]">
        {element.type}
      </span>

      {/* TEXT CONTROLS */}
      {element.type === 'text' && (
        <>
          <select
            value={style.fontFamily || 'DM Sans'}
            onChange={(e) => updateStyle({ fontFamily: e.target.value })}
            className="rounded-md border border-[#E5E0D5] bg-white px-2 py-1 text-xs font-medium outline-none"
          >
            {FONT_FAMILIES.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>

          <div className="flex items-center border border-[#E5E0D5] rounded-md overflow-hidden">
            <button
              type="button"
              onClick={() => updateStyle({ fontSize: Math.max(8, (Number(style.fontSize) || 14) - 1) })}
              className="p-1 hover:bg-[#F6F3EC] cursor-pointer"
              title="Decrease font size"
            >
              <Minus className="w-3 h-3" />
            </button>
            <span className="px-1.5 font-mono text-[11px] font-semibold">
              {Math.round(Number(style.fontSize) || 14)}pt
            </span>
            <button
              type="button"
              onClick={() => updateStyle({ fontSize: Math.min(54, (Number(style.fontSize) || 14) + 1) })}
              className="p-1 hover:bg-[#F6F3EC] cursor-pointer"
              title="Increase font size"
            >
              <Plus className="w-3 h-3" />
            </button>
          </div>

          <button
            type="button"
            onClick={() =>
              updateStyle({ fontWeight: style.fontWeight === 'bold' ? 'normal' : 'bold' })
            }
            className={`p-1.5 rounded-md border cursor-pointer ${
              style.fontWeight === 'bold'
                ? 'bg-[#151629] text-white border-[#151629]'
                : 'border-[#E5E0D5] hover:bg-[#F6F3EC]'
            }`}
            title="Bold"
          >
            <Bold className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => updateStyle({ italic: !style.italic })}
            className={`p-1.5 rounded-md border cursor-pointer ${
              style.italic
                ? 'bg-[#151629] text-white border-[#151629]'
                : 'border-[#E5E0D5] hover:bg-[#F6F3EC]'
            }`}
            title="Italic"
          >
            <Italic className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => updateStyle({ underline: !style.underline })}
            className={`p-1.5 rounded-md border cursor-pointer ${
              style.underline
                ? 'bg-[#151629] text-white border-[#151629]'
                : 'border-[#E5E0D5] hover:bg-[#F6F3EC]'
            }`}
            title="Underline"
          >
            <Underline className="w-3.5 h-3.5" />
          </button>

          <div className="flex items-center border border-[#E5E0D5] rounded-md overflow-hidden">
            {[
              { id: 'left', icon: AlignLeft },
              { id: 'center', icon: AlignCenter },
              { id: 'right', icon: AlignRight },
            ].map(({ id, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => updateStyle({ align: id })}
                className={`p-1.5 cursor-pointer ${
                  (style.align || 'left') === id ? 'bg-[#151629] text-white' : 'hover:bg-[#F6F3EC]'
                }`}
                title={`Align ${id}`}
              >
                <Icon className="w-3 h-3" />
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 pl-1">
            {QUICK_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => updateStyle({ color: c })}
                className="w-4 h-4 rounded-full border border-black/15 cursor-pointer hover:scale-110 transition-transform"
                style={{ backgroundColor: c }}
                title={`Color ${c}`}
              />
            ))}
          </div>
        </>
      )}

      {/* IMAGE CONTROLS */}
      {element.type === 'image' && (
        <>
          <button
            type="button"
            onClick={() => onOpenImageSearch?.(element)}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#E5E0D5] bg-[#FAF8F4] hover:border-[#FF705B] px-2.5 py-1 font-semibold cursor-pointer"
          >
            <Search className="w-3.5 h-3.5 text-[#FF705B]" />
            <span>Replace Photo</span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onUploadImageFile?.(element.id, file);
              e.target.value = '';
            }}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#E5E0D5] hover:bg-[#F6F3EC] px-2.5 py-1 font-semibold cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Upload</span>
          </button>

          <button
            type="button"
            onClick={() =>
              updateStyle({ fit: style.fit === 'contain' ? 'cover' : 'contain' })
            }
            className="inline-flex items-center gap-1 rounded-md border border-[#E5E0D5] hover:bg-[#F6F3EC] px-2 py-1 font-semibold cursor-pointer"
            title="Toggle Fit vs Fill"
          >
            <Maximize className="w-3.5 h-3.5" />
            <span>{style.fit === 'contain' ? 'Fit' : 'Fill'}</span>
          </button>

          <div className="flex items-center border border-[#E5E0D5] rounded-md overflow-hidden">
            <button
              type="button"
              onClick={() =>
                onUpdateElement(element.id, {
                  crop: {
                    ...(element.crop || {}),
                    zoom: Math.max(1, Number((element.crop?.zoom || 1) - 0.1).toFixed(2)),
                  },
                })
              }
              className="p-1 hover:bg-[#F6F3EC] cursor-pointer"
              title="Zoom out crop"
            >
              <Minus className="w-3 h-3" />
            </button>
            <span className="px-1.5 text-[11px] font-mono">
              {Math.round((element.crop?.zoom || 1) * 100)}%
            </span>
            <button
              type="button"
              onClick={() =>
                onUpdateElement(element.id, {
                  crop: {
                    ...(element.crop || {}),
                    zoom: Math.min(2.2, Number((element.crop?.zoom || 1) + 0.1).toFixed(2)),
                  },
                })
              }
              className="p-1 hover:bg-[#F6F3EC] cursor-pointer"
              title="Zoom in crop"
            >
              <Plus className="w-3 h-3" />
            </button>
          </div>

          {element.originalSrc && element.src !== element.originalSrc && (
            <button
              type="button"
              onClick={() => onRestoreOriginalImage?.(element.id)}
              className="inline-flex items-center gap-1 rounded-md border border-[#E5E0D5] hover:bg-[#F6F3EC] px-2 py-1 font-semibold cursor-pointer"
              title="Restore AI-selected image"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Restore</span>
            </button>
          )}
        </>
      )}

      {/* SHAPE / LINE / DIAGRAM / CHART / TABLE FILL & OPACITY */}
      {(element.type === 'shape' || element.type === 'line' || element.type === 'diagram' || element.type === 'chart') && (
        <div className="flex items-center gap-1.5">
          <span className="text-[11px] text-[#6E6D7A]">Fill:</span>
          {QUICK_COLORS.slice(0, 6).map((c) => (
            <button
              key={c}
              type="button"
              onClick={() =>
                element.type === 'diagram' || element.type === 'chart'
                  ? updateStyle({ accent: c })
                  : updateStyle({ fill: c })
              }
              className="w-4 h-4 rounded-full border border-black/15 cursor-pointer"
              style={{ backgroundColor: c }}
            />
          ))}
          <label className="inline-flex items-center gap-1 ml-1 text-[11px] text-[#6E6D7A]">
            <span>Opacity</span>
            <input
              type="range"
              min={0.2}
              max={1}
              step={0.1}
              value={style.opacity ?? 1}
              onChange={(e) => updateStyle({ opacity: Number(e.target.value) })}
              className="w-16 accent-[#FF705B]"
            />
          </label>
        </div>
      )}

      {/* UNIVERSAL CONTROLS: ANIMATION, LAYER ORDER, DUPLICATE, DELETE */}
      <div className="flex items-center gap-1 ml-auto pl-2 border-l border-[#E5E0D5]">
        <div className="inline-flex items-center gap-1 rounded-md border border-[#E5E0D5] px-1.5 py-0.5">
          <Sparkles className="w-3 h-3 text-[#7C5CFF]" />
          <select
            value={element.animation?.effect || 'none'}
            onChange={(e) =>
              onUpdateElement(element.id, {
                animation: {
                  effect: e.target.value,
                  delayMs: element.animation?.delayMs || 0,
                  durationMs: element.animation?.durationMs || 400,
                },
              })
            }
            className="bg-transparent text-[11px] font-medium outline-none cursor-pointer"
            title="Element presentation animation"
          >
            {ANIMATIONS.map((a) => (
              <option key={a.id} value={a.id}>
                {a.label}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={() => onLayerStep?.(element.id, 1)}
          className="p-1.5 rounded-md border border-[#E5E0D5] hover:bg-[#F6F3EC] cursor-pointer"
          title="Bring forward"
        >
          <ArrowUp className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => onLayerStep?.(element.id, -1)}
          className="p-1.5 rounded-md border border-[#E5E0D5] hover:bg-[#F6F3EC] cursor-pointer"
          title="Send backward"
        >
          <ArrowDown className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => onDuplicateElement?.(element.id)}
          className="p-1.5 rounded-md border border-[#E5E0D5] hover:bg-[#F6F3EC] cursor-pointer"
          title="Duplicate element"
        >
          <Copy className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => onDeleteElement?.(element.id)}
          className="p-1.5 rounded-md border border-rose-200 text-rose-600 hover:bg-rose-50 cursor-pointer"
          title="Delete element"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
