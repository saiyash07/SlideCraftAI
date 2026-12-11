import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  ChevronUp,
  Copy,
  FileDown,
  Globe,
  Image as ImageIcon,
  Layers,
  Loader2,
  MessageSquareText,
  Palette,
  Play,
  Plus,
  Redo2,
  RefreshCw,
  Search,
  Sparkles,
  Square,
  Trash2,
  Type,
  Undo2,
  Upload,
  X,
} from 'lucide-react';
import { api } from '../services/api';
import { useSlideCraftStore } from '../hooks/useSlideCraftStore';
import { useToast } from '../components/ToastProvider';
import { SlideCanvas } from '../components/SlideCanvas';
import { FloatingElementToolbar } from '../components/FloatingElementToolbar';
import { PresentationPlayer } from '../components/PresentationPlayer';
import { PRESENTATION_THEMES, getThemeById } from '../utils/themeRegistry';
import {
  buildClientSlideElements,
  createNewShapeElement,
  createNewTextElement,
  ensureSlideElements,
  rethemeSlideElements,
} from '../utils/slideCoordinateLayout';

function syncElementEditsToSlideFields(slide, elements) {
  const next = { ...slide, elements };
  const titleEl = elements.find((e) => e.role === 'title' && e.type === 'text');
  const subEl = elements.find((e) => e.role === 'subtitle' && e.type === 'text');
  const bulletsEl = elements.find((e) => e.role === 'bullets' && e.type === 'text');
  const imgEl = elements.find((e) => (e.role === 'hero-image' || e.role === 'visual') && e.type === 'image');

  if (titleEl && typeof titleEl.text === 'string') next.title = titleEl.text;
  if (subEl && typeof subEl.text === 'string') next.mainContent = subEl.text;
  if (bulletsEl && Array.isArray(bulletsEl.items)) next.bulletPoints = bulletsEl.items;
  if (imgEl && imgEl.src) {
    next.imageUrl = imgEl.src;
    next.imageCaption = imgEl.caption || next.imageCaption;
    next.imageFit = imgEl.style?.fit || 'cover';
    next.imageCrop = imgEl.crop || { zoom: 1, offsetX: 0, offsetY: 0 };
  }
  return next;
}

export function PresentationEditorPage() {
  const navigate = useNavigate();
  const { addToast } = useToast();
  const {
    activeProject,
    updateProject,
    preferences,
    setPreferences,
    effectiveDemoMode,
    forceDemoRequest,
    recordExport,
  } = useSlideCraftStore();

  const [selectedSlideIdx, setSelectedSlideIdx] = useState(0);
  const [selectedElementId, setSelectedElementId] = useState(null);
  const [undoStack, setUndoStack] = useState([]);
  const [redoStack, setRedoStack] = useState([]);

  const [notesOpen, setNotesOpen] = useState(true);
  const [sourcesOpen, setSourcesOpen] = useState(false);
  const [playerOpen, setPlayerOpen] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [regenerating, setRegenerating] = useState(false);
  const [regenPrompt, setRegenPrompt] = useState('');
  const [showRegenBox, setShowRegenBox] = useState(false);
  const notesPanelRef = useRef(null);

  // Image Search & Replace Modal
  const [imageModalElId, setImageModalElId] = useState(null);
  const [imageSearchQuery, setImageSearchQuery] = useState('');
  const [imageResults, setImageResults] = useState([]);
  const [searchingImages, setSearchingImages] = useState(false);
  const uploadInputRef = useRef(null);

  const slides = activeProject?.presentation?.slides || [];
  const themeId =
    activeProject?.presentation?.theme || activeProject?.requirements?.theme || 'editorial';
  const deckLanguage =
    activeProject?.requirements?.language || activeProject?.presentation?.language || 'English';
  const deckTopic = activeProject?.presentation?.title || activeProject?.title;
  const currentTheme = getThemeById(themeId);

  useEffect(() => {
    if (selectedSlideIdx >= slides.length && slides.length > 0) {
      setSelectedSlideIdx(slides.length - 1);
    }
    setSelectedElementId(null);
  }, [selectedSlideIdx, slides.length]);

  const currentSlide = useMemo(() => {
    const raw = slides[selectedSlideIdx];
    if (!raw) return null;
    return {
      ...raw,
      elements: ensureSlideElements(
        raw,
        selectedSlideIdx,
        slides.length,
        themeId,
        deckTopic,
        deckLanguage
      ),
    };
  }, [slides, selectedSlideIdx, themeId, deckTopic, deckLanguage]);

  const selectedElement = useMemo(() => {
    if (!currentSlide || !selectedElementId) return null;
    return (currentSlide.elements || []).find((e) => e.id === selectedElementId) || null;
  }, [currentSlide, selectedElementId]);

  const commitSlidesMutation = useCallback(
    (mutator, recordUndo = true) => {
      if (!activeProject?.presentation) return;
      const prevSlides = activeProject.presentation.slides;
      if (recordUndo) {
        setUndoStack((u) => [...u.slice(-24), JSON.parse(JSON.stringify(prevSlides))]);
        setRedoStack([]);
      }
      const nextSlides = mutator(prevSlides);
      updateProject(activeProject.id, {
        presentation: {
          ...activeProject.presentation,
          slides: nextSlides.map((s, idx) => ({ ...s, slideNumber: idx + 1 })),
        },
      });
    },
    [activeProject, updateProject]
  );

  const handleUndo = () => {
    if (undoStack.length === 0 || !activeProject?.presentation) return;
    const prev = undoStack[undoStack.length - 1];
    setRedoStack((r) => [...r, JSON.parse(JSON.stringify(activeProject.presentation.slides))]);
    setUndoStack((u) => u.slice(0, -1));
    updateProject(activeProject.id, {
      presentation: { ...activeProject.presentation, slides: prev },
    });
    setSelectedElementId(null);
  };

  const handleRedo = () => {
    if (redoStack.length === 0 || !activeProject?.presentation) return;
    const next = redoStack[redoStack.length - 1];
    setUndoStack((u) => [...u, JSON.parse(JSON.stringify(activeProject.presentation.slides))]);
    setRedoStack((r) => r.slice(0, -1));
    updateProject(activeProject.id, {
      presentation: { ...activeProject.presentation, slides: next },
    });
    setSelectedElementId(null);
  };

  const handleUpdateElement = useCallback(
    (elementId, patch) => {
      commitSlidesMutation((prevSlides) =>
        prevSlides.map((s, idx) => {
          if (idx !== selectedSlideIdx) return s;
          const baseEls = ensureSlideElements(
            s,
            idx,
            prevSlides.length,
            themeId,
            deckTopic,
            deckLanguage
          );
          const nextEls = baseEls.map((el) =>
            el.id === elementId
              ? {
                  ...el,
                  ...patch,
                  style: patch.style ? { ...(el.style || {}), ...patch.style } : el.style,
                  crop: patch.crop ? { ...(el.crop || {}), ...patch.crop } : el.crop,
                }
              : el
          );
          return syncElementEditsToSlideFields(s, nextEls);
        })
      );
    },
    [commitSlidesMutation, selectedSlideIdx, themeId, deckTopic, deckLanguage]
  );

  const handleDuplicateElement = (elementId) => {
    commitSlidesMutation((prevSlides) =>
      prevSlides.map((s, idx) => {
        if (idx !== selectedSlideIdx) return s;
        const baseEls = ensureSlideElements(s, idx, prevSlides.length, themeId, deckTopic, deckLanguage);
        const target = baseEls.find((e) => e.id === elementId);
        if (!target) return s;
        const copy = {
          ...JSON.parse(JSON.stringify(target)),
          id: `el-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          x: Math.min(12.2, (target.x || 0) + 0.35),
          y: Math.min(6.6, (target.y || 0) + 0.35),
          zIndex: (target.zIndex || 10) + 1,
        };
        setSelectedElementId(copy.id);
        return { ...s, elements: [...baseEls, copy] };
      })
    );
  };

  const handleDeleteElement = (elementId) => {
    commitSlidesMutation((prevSlides) =>
      prevSlides.map((s, idx) => {
        if (idx !== selectedSlideIdx) return s;
        const baseEls = ensureSlideElements(s, idx, prevSlides.length, themeId, deckTopic, deckLanguage);
        const nextEls = baseEls.filter((e) => e.id !== elementId);
        return syncElementEditsToSlideFields(s, nextEls);
      })
    );
    setSelectedElementId(null);
  };

  const handleLayerStep = (elementId, delta) => {
    commitSlidesMutation((prevSlides) =>
      prevSlides.map((s, idx) => {
        if (idx !== selectedSlideIdx) return s;
        const baseEls = ensureSlideElements(s, idx, prevSlides.length, themeId, deckTopic, deckLanguage);
        const nextEls = baseEls.map((e) =>
          e.id === elementId
            ? { ...e, zIndex: Math.max(1, (Number(e.zIndex) || 10) + delta) }
            : e
        );
        return { ...s, elements: nextEls };
      })
    );
  };

  const handleAddTextElement = () => {
    const defaultText =
      deckLanguage === 'Hindi'
        ? 'संपादित करने के लिए डबल-क्लिक करें'
        : deckLanguage === 'Spanish'
        ? 'Haz doble clic para editar el texto'
        : deckLanguage === 'French'
        ? 'Double-cliquez pour modifier le texte'
        : 'Double-click to edit text';
    const el = createNewTextElement(defaultText, themeId);
    commitSlidesMutation((prevSlides) =>
      prevSlides.map((s, idx) => {
        if (idx !== selectedSlideIdx) return s;
        const baseEls = ensureSlideElements(s, idx, prevSlides.length, themeId, deckTopic, deckLanguage);
        return { ...s, elements: [...baseEls, el] };
      })
    );
    setSelectedElementId(el.id);
  };

  const handleAddShapeElement = () => {
    const el = createNewShapeElement('roundRect', themeId);
    commitSlidesMutation((prevSlides) =>
      prevSlides.map((s, idx) => {
        if (idx !== selectedSlideIdx) return s;
        const baseEls = ensureSlideElements(s, idx, prevSlides.length, themeId, deckTopic, deckLanguage);
        return { ...s, elements: [...baseEls, el] };
      })
    );
    setSelectedElementId(el.id);
  };

  const handleThemeSwitch = (nextThemeId) => {
    if (!activeProject?.presentation) return;
    commitSlidesMutation((prevSlides) =>
      prevSlides.map((s, idx) => {
        const currentEls = ensureSlideElements(
          s,
          idx,
          prevSlides.length,
          nextThemeId,
          deckTopic,
          deckLanguage
        );
        return {
          ...s,
          backgroundColor: undefined,
          elements: rethemeSlideElements(currentEls, nextThemeId),
        };
      })
    );
    updateProject(activeProject.id, (p) => ({
      requirements: { ...p.requirements, theme: nextThemeId },
      presentation: { ...p.presentation, theme: nextThemeId },
    }));
    addToast(`Switched theme to ${getThemeById(nextThemeId).name}`, 'success');
  };

  const handleUploadImageFile = (elementId, file) => {
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      addToast('Please upload a JPG, PNG, or WebP image.', 'error');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      addToast('Image file must be under 5 MB.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const dataUrl = reader.result;
        const res = await api.uploadImageAsset(dataUrl, file.name);
        const uploadedUrl = res.asset?.url || dataUrl;

        if (elementId) {
          handleUpdateElement(elementId, {
            src: uploadedUrl,
            imageSource: 'user-upload',
            caption: file.name,
          });
        } else {
          // Insert brand-new image element onto canvas
          const newImgEl = {
            id: `img-${Date.now()}`,
            type: 'image',
            role: 'hero-image',
            x: 7.5,
            y: 2.2,
            w: 4.8,
            h: 3.4,
            zIndex: 15,
            src: uploadedUrl,
            originalSrc: uploadedUrl,
            caption: file.name,
            imageSource: 'user-upload',
            style: { borderRadius: 0.14, fit: 'cover', opacity: 1 },
            crop: { zoom: 1, offsetX: 0, offsetY: 0 },
          };
          commitSlidesMutation((prevSlides) =>
            prevSlides.map((s, idx) =>
              idx !== selectedSlideIdx
                ? s
                : {
                    ...s,
                    imageUrl: uploadedUrl,
                    imageLocked: true,
                    elements: [...ensureSlideElements(s, idx, prevSlides.length, themeId, deckTopic, deckLanguage), newImgEl],
                  }
            )
          );
          setSelectedElementId(newImgEl.id);
        }
        addToast('Custom image added cleanly!', 'success');
      } catch (err) {
        addToast(err.message || 'Image upload failed.', 'error');
      }
    };
    reader.readAsDataURL(file);
  };

  const openImageSearchFor = async (el) => {
    const q = currentSlide?.imageQuery || currentSlide?.title || activeProject?.title || '';
    setImageModalElId(el.id);
    setImageSearchQuery(q);
    setSearchingImages(true);
    try {
      const res = await api.resolveImages(q, 8, activeProject?.title || '');
      setImageResults(res.images || []);
    } catch {
      setImageResults([]);
    } finally {
      setSearchingImages(false);
    }
  };

  const runImageSearchQuery = async (e) => {
    e?.preventDefault();
    if (!imageSearchQuery.trim()) return;
    setSearchingImages(true);
    try {
      const res = await api.resolveImages(imageSearchQuery, 8, activeProject?.title || '');
      setImageResults(res.images || []);
    } catch {
      addToast('Could not fetch images right now.', 'error');
    } finally {
      setSearchingImages(false);
    }
  };

  const handleAddSlide = () => {
    const localizedDefaults = {
      Hindi: {
        title: 'नई कस्टम स्लाइड',
        mainContent: 'यहाँ अपना मुख्य विचार जोड़ें।',
        bulletPoints: ['पहला प्रमुख सहायक बिंदु', 'दूसरा सहायक बिंदु'],
        speakerNotes: 'इस स्लाइड के लिए प्रस्तुति नोट्स जोड़ें।',
      },
      Spanish: {
        title: 'Nueva Diapositiva',
        mainContent: 'Agregue su idea principal aquí.',
        bulletPoints: ['Primer punto clave de apoyo', 'Segundo punto de apoyo'],
        speakerNotes: 'Agregue notas del presentador para esta diapositiva.',
      },
      French: {
        title: 'Nouvelle Diapositive',
        mainContent: 'Ajoutez votre idée principale ici.',
        bulletPoints: ['Premier point clé de soutien', 'Deuxième point de soutien'],
        speakerNotes: 'Ajoutez des notes du présentateur pour cette diapositive.',
      },
    }[deckLanguage] || {
      title: 'New Custom Slide',
      mainContent: 'Add your main insight here.',
      bulletPoints: ['First key supporting point', 'Second supporting point'],
      speakerNotes: 'Add presenter notes for this slide.',
    };
    const newSlide = {
      id: `slide-${Date.now()}`,
      slideNumber: slides.length + 1,
      title: localizedDefaults.title,
      layout: 'text-image',
      mainContent: localizedDefaults.mainContent,
      bulletPoints: localizedDefaults.bulletPoints,
      explanation: '',
      example: '',
      imageUrl: '',
      speakerNotes: localizedDefaults.speakerNotes,
    };
    newSlide.elements = buildClientSlideElements(
      newSlide,
      slides.length,
      slides.length + 1,
      themeId,
      deckTopic,
      deckLanguage
    );
    commitSlidesMutation((prev) => [...prev, newSlide]);
    setSelectedSlideIdx(slides.length);
  };

  const handleDeleteSlide = (idxToDelete) => {
    if (slides.length <= 1) {
      addToast('A presentation must keep at least 1 slide.', 'info');
      return;
    }
    commitSlidesMutation((prev) => prev.filter((_, i) => i !== idxToDelete));
    setSelectedSlideIdx((curr) => Math.max(0, curr >= idxToDelete ? curr - 1 : curr));
  };

  const handleDuplicateSlide = (idxToDup) => {
    const source = slides[idxToDup];
    if (!source) return;
    const copy = {
      ...JSON.parse(JSON.stringify(source)),
      id: `slide-${Date.now()}`,
      title: `${source.title} (Copy)`,
    };
    commitSlidesMutation((prev) => [
      ...prev.slice(0, idxToDup + 1),
      copy,
      ...prev.slice(idxToDup + 1),
    ]);
    setSelectedSlideIdx(idxToDup + 1);
  };

  const handleRegenerateSlide = async () => {
    if (!activeProject?.presentation) return;
    setRegenerating(true);
    try {
      const res = await api.regenerateSlide(
        activeProject.requirements,
        slides,
        selectedSlideIdx,
        regenPrompt,
        forceDemoRequest
      );
      // Safety check: never replace a slide with an empty result
      if (!res?.slide) {
        throw new Error('AI did not return a slide. Please try again.');
      }
      commitSlidesMutation((prev) =>
        prev.map((s, idx) => (idx === selectedSlideIdx ? res.slide : s))
      );
      setShowRegenBox(false);
      setRegenPrompt('');
      addToast(`Regenerated Slide ${selectedSlideIdx + 1}!`, 'success');
    } catch (err) {
      addToast(err.message || 'Failed to regenerate slide.', 'error');
    } finally {
      setRegenerating(false);
    }
  };

  const handleExportPptx = async () => {
    if (!activeProject?.presentation) return;
    setExporting(true);
    try {
      const { blob, filename } = await api.exportPresentation(
        activeProject.presentation,
        activeProject.requirements,
        true
      );
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      recordExport(activeProject, filename);
      addToast(`Exported editable PowerPoint: ${filename}`, 'success');
    } catch (err) {
      addToast(err.message || 'Export failed.', 'error');
    } finally {
      setExporting(false);
    }
  };

  if (!activeProject || !activeProject.presentation || slides.length === 0) {
    return (
      <div className="rounded-2xl border border-[#E5E0D5] bg-white p-12 text-center space-y-4 max-w-xl mx-auto mt-10">
        <h2 className="font-display text-2xl font-bold text-[#151629]">
          No presentation open in the studio
        </h2>
        <p className="text-sm text-[#6E6D7A]">
          Create a new AI presentation or open an existing deck from My Presentations to edit directly on the canvas.
        </p>
        <div className="flex justify-center gap-3 pt-2">
          <button
            onClick={() => navigate('/create')}
            className="rounded-lg bg-[#FF705B] hover:bg-[#e85d49] text-white px-5 py-2.5 text-sm font-semibold cursor-pointer"
          >
            Create Presentation
          </button>
          <button
            onClick={() => navigate('/presentations')}
            className="rounded-lg border border-[#E5E0D5] px-5 py-2.5 text-sm font-semibold text-[#151629] hover:bg-[#FAF8F4] cursor-pointer"
          >
            Browse Library
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3 pb-10">
      <PresentationPlayer
        open={playerOpen}
        slides={slides}
        title={activeProject.presentation.title || activeProject.title}
        topic={activeProject.requirements?.topic || activeProject.title}
        requirements={activeProject.requirements}
        themeId={themeId}
        initialSlideIndex={selectedSlideIdx}
        defaultTransition={preferences.transitionStyle || 'fade'}
        onTransitionChange={(t) => setPreferences((p) => ({ ...p, transitionStyle: t }))}
        onClose={() => setPlayerOpen(false)}
      />

      {/* TOP COMPACT STUDIO BAR */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E5E0D5] bg-white px-4 py-2.5 shadow-sm">
        <div className="flex items-center gap-3 min-w-0">
          <input
            type="text"
            value={activeProject.title}
            onChange={(e) =>
              updateProject(activeProject.id, (p) => ({
                title: e.target.value,
                presentation: { ...p.presentation, title: e.target.value },
              }))
            }
            className="font-display text-base sm:text-lg font-bold text-[#151629] bg-transparent border-b border-transparent focus:border-[#FF705B] outline-none truncate max-w-xs sm:max-w-sm"
            title="Click to rename deck"
          />
          <span className="hidden md:inline-flex items-center rounded-full bg-[#F6F3EC] px-2.5 py-0.5 text-[11px] font-semibold text-[#37346F]">
            {activeProject.requirements?.language || 'English'} • {activeProject.requirements?.depth || 'Moderate'}
          </span>
        </div>

        {/* Canvas Insertion & History Tools */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={handleUndo}
            disabled={undoStack.length === 0}
            className="p-2 rounded-lg border border-[#E5E0D5] hover:bg-[#FAF8F4] disabled:opacity-40 cursor-pointer"
            title="Undo"
          >
            <Undo2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleRedo}
            disabled={redoStack.length === 0}
            className="p-2 rounded-lg border border-[#E5E0D5] hover:bg-[#FAF8F4] disabled:opacity-40 cursor-pointer"
            title="Redo"
          >
            <Redo2 className="w-4 h-4" />
          </button>

          <span className="h-5 w-px bg-[#E5E0D5] mx-1 hidden sm:block" />

          <button
            type="button"
            onClick={handleAddTextElement}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E0D5] hover:border-[#151629] px-2.5 py-1.5 text-xs font-semibold cursor-pointer"
          >
            <Type className="w-3.5 h-3.5 text-[#37346F]" />
            <span className="hidden sm:inline">Text</span>
          </button>

          <button
            type="button"
            onClick={handleAddShapeElement}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E0D5] hover:border-[#151629] px-2.5 py-1.5 text-xs font-semibold cursor-pointer"
          >
            <Square className="w-3.5 h-3.5 text-[#FF705B]" />
            <span className="hidden sm:inline">Shape</span>
          </button>

          <input
            ref={uploadInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleUploadImageFile(null, file);
              e.target.value = '';
            }}
          />
          <button
            type="button"
            onClick={() => uploadInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E0D5] hover:border-[#151629] px-2.5 py-1.5 text-xs font-semibold cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5 text-emerald-600" />
            <span className="hidden sm:inline">Upload Image</span>
          </button>

          {/* 12 Creative Themes Quick Switcher */}
          <div className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E0D5] px-2.5 py-1.5 text-xs">
            <Palette className="w-3.5 h-3.5 text-[#FF705B]" />
            <select
              value={currentTheme.id}
              onChange={(e) => handleThemeSwitch(e.target.value)}
              className="bg-transparent font-semibold text-[#151629] outline-none cursor-pointer"
              title="Switch creative presentation theme"
            >
              {PRESENTATION_THEMES.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={() => setShowRegenBox((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E0D5] hover:border-[#37346F] px-2.5 py-1.5 text-xs font-semibold text-[#37346F] cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span className="hidden md:inline">AI Rewrite Slide</span>
          </button>

          <button
            type="button"
            onClick={() => {
              const next = !notesOpen;
              setNotesOpen(next);
              if (next) {
                setTimeout(() => {
                  notesPanelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                }, 60);
              }
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold cursor-pointer transition-colors ${
              notesOpen
                ? 'border-[#7C5CFF] bg-[#7C5CFF]/10 text-[#7C5CFF]'
                : 'border-[#E5E0D5] hover:border-[#7C5CFF] text-[#151629]'
            }`}
            title="Toggle Speaker Notes"
          >
            <MessageSquareText className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Speaker Notes</span>
          </button>

          <button
            type="button"
            onClick={() => setPlayerOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#151629] hover:bg-[#37346F] text-white px-3.5 py-1.5 text-xs font-semibold cursor-pointer shadow-sm"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Present</span>
          </button>

          <button
            type="button"
            onClick={handleExportPptx}
            disabled={exporting}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#FF705B] hover:bg-[#e85d49] text-white px-3.5 py-1.5 text-xs font-semibold cursor-pointer shadow-sm disabled:opacity-60"
          >
            {exporting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <FileDown className="w-3.5 h-3.5" />}
            <span>Export PPTX</span>
          </button>
        </div>
      </div>

      {/* Optional inline AI Slide Rewrite bar */}
      {showRegenBox && (
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#A89AE8]/50 bg-white px-4 py-2.5 shadow-sm">
          <Sparkles className="w-4 h-4 text-[#7C5CFF]" />
          <input
            type="text"
            value={regenPrompt}
            onChange={(e) => setRegenPrompt(e.target.value)}
            placeholder={`Tell AI how to improve Slide ${selectedSlideIdx + 1} (e.g., "Add statistics and make concise")...`}
            className="flex-1 min-w-[220px] text-xs outline-none bg-transparent"
          />
          <button
            type="button"
            onClick={handleRegenerateSlide}
            disabled={regenerating}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#37346F] text-white px-3 py-1.5 text-xs font-semibold cursor-pointer"
          >
            {regenerating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
            <span>Regenerate Slide</span>
          </button>
          <button
            type="button"
            onClick={() => setShowRegenBox(false)}
            className="p-1 text-[#6E6D7A] hover:text-[#151629] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* WORKSPACE: COMPACT LEFT FILMSTRIP + CENTER DIRECT CANVAS STAGE */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Compact Slide Filmstrip */}
        <div className="lg:col-span-2 rounded-xl border border-[#E5E0D5] bg-white p-2.5 space-y-2 max-h-[72vh] overflow-y-auto">
          <div className="flex items-center justify-between px-1 pb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#6E6D7A]">
              Slides ({slides.length})
            </span>
            <button
              type="button"
              onClick={handleAddSlide}
              className="inline-flex items-center gap-1 rounded-md bg-[#F6F3EC] hover:bg-[#151629] hover:text-white px-2 py-1 text-[11px] font-semibold transition-colors cursor-pointer"
              title="Add slide"
            >
              <Plus className="w-3 h-3" />
              <span>Add</span>
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-1 gap-2">
            {slides.map((s, idx) => {
              const active = idx === selectedSlideIdx;
              return (
                <div
                  key={s.id || idx}
                  className={`group relative rounded-lg border-2 p-1 transition-all cursor-pointer ${
                    active
                      ? 'border-[#FF705B] bg-[#FFF8F6] shadow-sm'
                      : 'border-transparent hover:border-[#E5E0D5]'
                  }`}
                  onClick={() => setSelectedSlideIdx(idx)}
                >
                  <div className="flex items-center justify-between px-1 mb-1 text-[10px] font-semibold text-[#6E6D7A]">
                    <span>{String(idx + 1).padStart(2, '0')}</span>
                    <div className="hidden group-hover:flex items-center gap-1">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDuplicateSlide(idx);
                        }}
                        className="p-0.5 hover:text-[#151629]"
                        title="Duplicate slide"
                      >
                        <Copy className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteSlide(idx);
                        }}
                        className="p-0.5 hover:text-rose-600"
                        title="Delete slide"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                  <div className="rounded overflow-hidden border border-black/10 pointer-events-none">
                    <SlideCanvas
                      slide={s}
                      index={idx}
                      totalSlides={slides.length}
                      topic={deckTopic}
                      language={deckLanguage}
                      themeId={themeId}
                      compact
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Direct Visual Manipulation Canvas */}
        <div className="lg:col-span-10 space-y-3">
          {/* Contextual Floating Toolbar when element is selected, OR helpful quick hint */}
          {selectedElement ? (
            <FloatingElementToolbar
              element={selectedElement}
              onUpdateElement={handleUpdateElement}
              onDuplicateElement={handleDuplicateElement}
              onDeleteElement={handleDeleteElement}
              onLayerStep={handleLayerStep}
              onOpenImageSearch={openImageSearchFor}
              onUploadImageFile={handleUploadImageFile}
              onRestoreOriginalImage={(elId) => {
                if (selectedElement.originalSrc) {
                  handleUpdateElement(elId, { src: selectedElement.originalSrc, imageSource: 'resolved' });
                  addToast('Restored original AI photograph.', 'info');
                }
              }}
            />
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-dashed border-[#D6D0C4] bg-white/75 px-4 py-2 text-xs text-[#6E6D7A]">
              <span>
                Click any slide element to format, drag, resize, swap photos, or double-click any text to edit inline.
              </span>
              <div className="flex items-center gap-3">
                {activeProject.presentation?.sources?.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setSourcesOpen((v) => !v)}
                    className="inline-flex items-center gap-1 text-[#37346F] font-semibold hover:underline cursor-pointer"
                  >
                    <Globe className="w-3.5 h-3.5" />
                    <span>{activeProject.presentation.sources.length} Research Sources</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setNotesOpen((v) => !v)}
                  className="inline-flex items-center gap-1 text-[#151629] font-semibold hover:underline cursor-pointer"
                >
                  <MessageSquareText className="w-3.5 h-3.5 text-[#FF705B]" />
                  <span>Speaker Notes</span>
                  {notesOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
          )}

          {/* Main 16:9 Interactive Canvas */}
          <div className="rounded-2xl border border-[#E5E0D5] bg-[#EAE6DC]/50 p-3 sm:p-5 shadow-inner">
            <div className="max-w-5xl mx-auto rounded-xl overflow-hidden shadow-2xl border border-black/10">
              <SlideCanvas
                slide={currentSlide}
                index={selectedSlideIdx}
                totalSlides={slides.length}
                topic={deckTopic}
                language={deckLanguage}
                themeId={themeId}
                interactive
                selectedElementId={selectedElementId}
                onSelectElement={setSelectedElementId}
                onUpdateElement={handleUpdateElement}
              />
            </div>
          </div>

          {/* Speaker Notes Drawer (Always reliable & accessible) */}
          {notesOpen && (
            <div
              ref={notesPanelRef}
              className="rounded-xl border border-[#7C5CFF]/30 bg-white p-4 space-y-2.5 shadow-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-[#151629]">
                <div className="flex items-center gap-2">
                  <MessageSquareText className="w-4 h-4 text-[#7C5CFF]" />
                  <span>Speaker Notes — Slide {selectedSlideIdx + 1}</span>
                  <span className="rounded-full bg-[#F6F3EC] px-2 py-0.5 text-[10px] font-medium text-[#6E6D7A]">
                    {(currentSlide?.speakerNotes || '').trim().split(/\s+/).filter(Boolean).length} words
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      const title = currentSlide?.title || deckTopic;
                      const main = currentSlide?.mainContent || '';
                      const pts = (currentSlide?.bulletPoints || []).slice(0, 3).join('; ');
                      const drafted =
                        deckLanguage === 'Hindi'
                          ? `"${title}" का परिचय दें। ${main}${pts ? ` प्रमुख बिंदु: ${pts}।` : ''}`
                          : deckLanguage === 'Spanish'
                          ? `Presente "${title}". ${main}${pts ? ` Puntos clave: ${pts}.` : ''}`
                          : deckLanguage === 'French'
                          ? `Présentez « ${title} ». ${main}${pts ? ` Points clés : ${pts}.` : ''}`
                          : `Introduce "${title}". ${main}${pts ? ` Key points to emphasize: ${pts}.` : ''}`;
                      commitSlidesMutation(
                        (prev) =>
                          prev.map((s, idx) =>
                            idx === selectedSlideIdx ? { ...s, speakerNotes: drafted } : s
                          ),
                        false
                      );
                      addToast(`Drafted speaker notes for Slide ${selectedSlideIdx + 1}.`, 'success');
                    }}
                    className="inline-flex items-center gap-1 text-[#7C5CFF] hover:underline cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Auto-Draft Notes</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setNotesOpen(false)}
                    className="text-[#6E6D7A] hover:text-[#151629] cursor-pointer"
                  >
                    Hide
                  </button>
                </div>
              </div>
              <textarea
                rows={3}
                value={currentSlide?.speakerNotes || ''}
                onChange={(e) =>
                  commitSlidesMutation(
                    (prev) =>
                      prev.map((s, idx) =>
                        idx === selectedSlideIdx ? { ...s, speakerNotes: e.target.value } : s
                      ),
                    false
                  )
                }
                placeholder="Write talking points for presenter mode and PowerPoint notes..."
                className="w-full rounded-lg border border-[#E5E0D5] p-3 text-xs text-[#25252C] outline-none focus:border-[#7C5CFF]"
              />
            </div>
          )}

          {/* Optional Research Grounding Panel */}
          {sourcesOpen && activeProject.presentation?.sources?.length > 0 && (
            <div className="rounded-xl border border-[#E5E0D5] bg-white p-4 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-[#151629]">
                <span>Verified Research References ({activeProject.presentation.researchStatus})</span>
                <button
                  type="button"
                  onClick={() => setSourcesOpen(false)}
                  className="text-[#6E6D7A] hover:text-[#151629] cursor-pointer"
                >
                  Close
                </button>
              </div>
              <div className="grid sm:grid-cols-2 gap-2.5">
                {activeProject.presentation.sources.map((src, i) => (
                  <a
                    key={i}
                    href={src.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg border border-[#E5E0D5] p-3 hover:border-[#37346F] transition-colors text-xs block"
                  >
                    <p className="font-bold text-[#37346F] truncate">{src.title}</p>
                    <p className="text-[#6E6D7A] line-clamp-2 mt-1">{src.snippet}</p>
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* IMAGE SEARCH & REPLACE MODAL */}
      {imageModalElId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-2xl rounded-2xl border border-[#E5E0D5] bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-[#FF705B]" />
                <h3 className="font-display text-lg font-bold text-[#151629]">
                  Search & Replace Slide Photo
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setImageModalElId(null)}
                className="p-1 text-[#6E6D7A] hover:text-[#151629] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={runImageSearchQuery} className="flex gap-2">
              <input
                type="text"
                value={imageSearchQuery}
                onChange={(e) => setImageSearchQuery(e.target.value)}
                placeholder="Describe desired photograph..."
                className="flex-1 rounded-lg border border-[#E5E0D5] px-3.5 py-2 text-sm outline-none focus:border-[#151629]"
              />
              <button
                type="submit"
                disabled={searchingImages}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#151629] text-white px-4 py-2 text-xs font-semibold cursor-pointer"
              >
                {searchingImages ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5" />}
                <span>Search Web</span>
              </button>
            </form>

            {searchingImages ? (
              <div className="py-12 flex items-center justify-center gap-2 text-xs text-[#6E6D7A]">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Searching real topic-relevant photographs...</span>
              </div>
            ) : imageResults.length === 0 ? (
              <p className="py-10 text-center text-xs text-[#6E6D7A]">
                No photos found for that query. Try broader keywords or upload your own JPG/PNG/WebP image.
              </p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-80 overflow-y-auto pr-1">
                {imageResults.map((img, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => {
                      handleUpdateElement(imageModalElId, {
                        src: img.url,
                        caption: img.caption || imageSearchQuery,
                        imageSource: img.source,
                      });
                      setImageModalElId(null);
                      addToast('Slide photo updated!', 'success');
                    }}
                    className="group relative aspect-[16/10] rounded-lg overflow-hidden border border-[#E5E0D5] hover:border-[#FF705B] cursor-pointer text-left"
                  >
                    <img
                      src={img.thumbnail || img.url}
                      alt={img.caption}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    />
                    <span className="absolute inset-x-0 bottom-0 bg-black/65 text-white text-[10px] px-2 py-1 truncate">
                      {img.credit || img.caption}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
