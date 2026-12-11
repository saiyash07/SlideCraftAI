import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Columns2,
  ExternalLink,
  Grid2x2,
  Maximize2,
  Minimize2,
  MonitorPlay,
  RotateCcw,
  Settings2,
  SlidersHorizontal,
  StickyNote,
  X,
} from 'lucide-react';
import { SlideCanvas } from './SlideCanvas';

export const TRANSITION_OPTIONS = [
  { id: 'none', label: 'None' },
  { id: 'fade', label: 'Fade' },
  { id: 'slide-left', label: 'Slide Left' },
  { id: 'slide-right', label: 'Slide Right' },
  { id: 'zoom', label: 'Zoom' },
  { id: 'dissolve', label: 'Dissolve' },
];

function getTransitionVariants(style) {
  switch (style) {
    case 'none':
      return {
        initial: { opacity: 1 },
        animate: { opacity: 1 },
        exit: { opacity: 1 },
        transition: { duration: 0 },
      };
    case 'slide-left':
      return {
        initial: { opacity: 0, x: 72 },
        animate: { opacity: 1, x: 0 },
        exit: { opacity: 0, x: -72 },
        transition: { duration: 0.34, ease: [0.22, 1, 0.36, 1] },
      };
    case 'slide-right':
      return {
        initial: { opacity: 0, x: -72 },
        animate: { opacity: 1, x: 0 },
        exit: { opacity: 0, x: 72 },
        transition: { duration: 0.34, ease: [0.22, 1, 0.36, 1] },
      };
    case 'zoom':
      return {
        initial: { opacity: 0, scale: 0.92 },
        animate: { opacity: 1, scale: 1 },
        exit: { opacity: 0, scale: 1.05 },
        transition: { duration: 0.32, ease: [0.22, 1, 0.36, 1] },
      };
    case 'dissolve':
      return {
        initial: { opacity: 0, filter: 'blur(6px)' },
        animate: { opacity: 1, filter: 'blur(0px)' },
        exit: { opacity: 0, filter: 'blur(6px)' },
        transition: { duration: 0.42, ease: 'easeInOut' },
      };
    case 'fade':
    default:
      return {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: 0.3, ease: 'easeInOut' },
      };
  }
}

function formatTimer(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function PresentationPlayer({
  open,
  slides = [],
  title = 'Presentation',
  topic = '',
  requirements = {},
  themeId = 'editorial',
  initialSlideIndex = 0,
  defaultTransition = 'fade',
  onTransitionChange,
  onClose,
}) {
  const containerRef = useRef(null);
  const hideTimerRef = useRef(null);
  const audienceWindowRef = useRef(null);
  const channelRef = useRef(null);

  const [currentIndex, setCurrentIndex] = useState(initialSlideIndex);
  const [showEndScreen, setShowEndScreen] = useState(false);
  const [presenterMode, setPresenterMode] = useState(false);
  const [overviewOpen, setOverviewOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [controlsVisible, setControlsVisible] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [transitionStyle, setTransitionStyle] = useState(defaultTransition || 'fade');
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  // Sync starting slide whenever player opens
  useEffect(() => {
    if (open) {
      const clamped = Math.max(0, Math.min(slides.length - 1, initialSlideIndex));
      setCurrentIndex(clamped);
      setShowEndScreen(false);
      setOverviewOpen(false);
      setSettingsOpen(false);
      setControlsVisible(true);
      setElapsedSeconds(0);
    }
  }, [open, initialSlideIndex, slides.length]);

  useEffect(() => {
    setTransitionStyle(defaultTransition || 'fade');
  }, [defaultTransition]);

  // Elapsed timer while presenting
  useEffect(() => {
    if (!open || showEndScreen) return;
    const id = setInterval(() => setElapsedSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [open, showEndScreen]);

  // Sync with optional popped-out Audience Window via BroadcastChannel
  useEffect(() => {
    if (!open || typeof BroadcastChannel === 'undefined') return;
    const ch = new BroadcastChannel('slidecraft-presenter-sync');
    channelRef.current = ch;
    ch.postMessage({
      type: 'SYNC_STATE',
      index: currentIndex,
      showEndScreen,
      transitionStyle,
    });
    return () => {
      ch.close();
      channelRef.current = null;
    };
  }, [open]);

  useEffect(() => {
    if (channelRef.current) {
      channelRef.current.postMessage({
        type: 'SYNC_STATE',
        index: currentIndex,
        showEndScreen,
        transitionStyle,
        slides,
        title,
        topic,
      });
    }
  }, [currentIndex, showEndScreen, transitionStyle, slides, title, topic]);

  // Fullscreen listener
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  // Auto-hide controls after inactivity
  const bumpControls = useCallback(() => {
    setControlsVisible(true);
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    hideTimerRef.current = setTimeout(() => {
      if (!settingsOpen && !overviewOpen && !showEndScreen && !presenterMode) {
        setControlsVisible(false);
      }
    }, 2600);
  }, [settingsOpen, overviewOpen, showEndScreen, presenterMode]);

  useEffect(() => {
    if (!open) return;
    bumpControls();
    return () => {
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    };
  }, [open, bumpControls]);

  const toggleFullscreen = useCallback(async () => {
    try {
      if (!document.fullscreenElement && containerRef.current) {
        await containerRef.current.requestFullscreen();
      } else if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch {
      // Browser may block fullscreen if not triggered via user gesture
    }
  }, []);

  const handleExit = useCallback(async () => {
    if (document.fullscreenElement) {
      try {
        await document.exitFullscreen();
      } catch {
        // ignore
      }
    }
    if (audienceWindowRef.current && !audienceWindowRef.current.closed) {
      audienceWindowRef.current.close();
    }
    onClose();
  }, [onClose]);

  const goNext = useCallback(() => {
    if (slides.length === 0) return;
    if (showEndScreen) return;
    if (currentIndex >= slides.length - 1) {
      setShowEndScreen(true);
    } else {
      setCurrentIndex((i) => Math.min(slides.length - 1, i + 1));
    }
  }, [currentIndex, slides.length, showEndScreen]);

  const goPrev = useCallback(() => {
    if (slides.length === 0) return;
    if (showEndScreen) {
      setShowEndScreen(false);
      setCurrentIndex(slides.length - 1);
      return;
    }
    setCurrentIndex((i) => Math.max(0, i - 1));
  }, [slides.length, showEndScreen]);

  const handleOpenAudienceWindow = () => {
    const popup = window.open(
      '',
      'SlideCraftAudienceWindow',
      'width=1280,height=720,menubar=no,toolbar=no,location=no,status=no'
    );
    if (!popup) return;
    audienceWindowRef.current = popup;
    popup.document.open();
    popup.document.write(`
      <!doctype html>
      <html>
        <head>
          <title>${title} — Audience Display</title>
          <style>
            body { margin:0; background:#0b0c16; color:#f6f3ec; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; display:flex; align-items:center; justify-content:center; height:100vh; }
            .frame { width:92vw; max-width:1200px; aspect-ratio:16/9; background:#151629; border-radius:12px; padding:48px; box-sizing:border-box; display:flex; flex-direction:column; justify-content:space-between; box-shadow:0 30px 80px rgba(0,0,0,0.6); }
            .kicker { color:#ff705b; text-transform:uppercase; letter-spacing:0.16em; font-size:12px; font-weight:700; }
            h1 { font-size:40px; margin:12px 0; line-height:1.15; }
            p { font-size:18px; color:#b9d9f4; line-height:1.5; }
            ul { font-size:18px; line-height:1.6; padding-left:22px; color:#ffffff; }
            .foot { display:flex; justify-content:space-between; font-size:12px; color:rgba(255,255,255,0.55); border-top:1px solid rgba(255,255,255,0.12); padding-top:12px; }
          </style>
        </head>
        <body>
          <div id="stage" class="frame"></div>
          <script>
            function renderStage(data) {
              const stage = document.getElementById('stage');
              if (!stage) return;
              const list = data.slides || [];
              const idx = data.index || 0;
              const s = list[idx];
              if (data.showEndScreen || !s) {
                stage.innerHTML = '<div style="margin:auto;text-align:center;"><div class="kicker">End of Deck</div><h1>Presentation Complete</h1><p>' + (data.title || '') + '</p></div>';
                return;
              }
              const bullets = (s.bulletPoints || []).map(function(b) { return '<li>' + b + '</li>'; }).join('');
              stage.innerHTML = '<div><div class="kicker">Slide ' + (idx + 1) + ' of ' + list.length + '</div><h1>' + (s.title || '') + '</h1><p>' + (s.mainContent || '') + '</p><ul>' + bullets + '</ul></div><div class="foot"><span>' + (data.topic || data.title || '') + '</span><span>' + (idx + 1) + ' / ' + list.length + '</span></div>';
            }
            const initialData = ${JSON.stringify({ index: currentIndex, showEndScreen, slides, title, topic })};
            renderStage(initialData);
            const bc = new BroadcastChannel('slidecraft-presenter-sync');
            bc.onmessage = function(ev) {
              if (ev.data && ev.data.type === 'SYNC_STATE') {
                renderStage(ev.data);
              }
            };
          </script>
        </body>
      </html>
    `);
    popup.document.close();
    setPresenterMode(true);
  };

  // Keyboard shortcuts
  useEffect(() => {
    if (!open) return;

    const onKeyDown = (e) => {
      const target = e.target;
      const isEditable =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);
      if (isEditable) return;

      bumpControls();

      if (e.key === 'Escape') {
        e.preventDefault();
        if (settingsOpen) {
          setSettingsOpen(false);
          return;
        }
        if (overviewOpen) {
          setOverviewOpen(false);
          return;
        }
        handleExit();
        return;
      }

      if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        if (!overviewOpen) goNext();
        return;
      }

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        if (!overviewOpen) goPrev();
        return;
      }

      if (e.key === 'Home') {
        e.preventDefault();
        setShowEndScreen(false);
        setCurrentIndex(0);
        return;
      }

      if (e.key === 'End') {
        e.preventDefault();
        if (slides.length > 0) {
          setShowEndScreen(false);
          setCurrentIndex(slides.length - 1);
        }
        return;
      }

      if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        toggleFullscreen();
        return;
      }

      if (e.key === 'g' || e.key === 'G') {
        e.preventDefault();
        setOverviewOpen((v) => !v);
        return;
      }

      if (e.key === 'p' || e.key === 'P') {
        e.preventDefault();
        setPresenterMode((v) => !v);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    open,
    bumpControls,
    settingsOpen,
    overviewOpen,
    goNext,
    goPrev,
    slides.length,
    toggleFullscreen,
    handleExit,
  ]);

  const handleSelectTransition = (id) => {
    setTransitionStyle(id);
    if (onTransitionChange) onTransitionChange(id);
  };

  const currentSlide = slides[currentIndex] || null;
  const nextSlide = slides[currentIndex + 1] || null;
  const motionProps = getTransitionVariants(transitionStyle);
  const progressPct =
    slides.length > 0
      ? showEndScreen
        ? 100
        : ((currentIndex + 1) / slides.length) * 100
      : 0;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={containerRef}
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.98 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          onMouseMove={bumpControls}
          onTouchStart={bumpControls}
          className="fixed inset-0 z-[100] bg-[#0B0C16] text-white flex flex-col justify-between overflow-hidden select-none"
        >
          {/* EMPTY PRESENTATION GUARD */}
          {slides.length === 0 ? (
            <div className="m-auto text-center space-y-4 px-6 max-w-md">
              <MonitorPlay className="w-10 h-10 text-[#FF705B] mx-auto" />
              <h2 className="font-display text-2xl font-bold">No slides to present</h2>
              <p className="text-sm text-white/65">
                Add at least one slide in the editor before entering presentation mode.
              </p>
              <button
                onClick={handleExit}
                className="rounded-md bg-[#FF705B] px-5 py-2.5 text-sm font-semibold text-white cursor-pointer"
              >
                Return to Editor
              </button>
            </div>
          ) : (
            <>
              {/* TOP MINIMAL HEADER (Shows with controls or in Presenter Mode) */}
              <motion.div
                initial={false}
                animate={{
                  opacity: controlsVisible || presenterMode || overviewOpen || showEndScreen ? 1 : 0,
                  y: controlsVisible || presenterMode || overviewOpen || showEndScreen ? 0 : -12,
                }}
                transition={{ duration: 0.2 }}
                className={`fixed top-0 left-0 right-0 z-50 px-5 sm:px-8 py-4 flex items-center justify-between ${
                  controlsVisible || presenterMode || overviewOpen || showEndScreen
                    ? 'pointer-events-auto'
                    : 'pointer-events-none'
                }`}
              >
                <div className="flex items-center gap-3 rounded-full bg-[#151629]/80 backdrop-blur-md border border-white/10 px-4 py-1.5 text-xs">
                  <span className="font-display font-semibold text-white truncate max-w-[200px] sm:max-w-xs">
                    {title}
                  </span>
                  <span className="text-white/30">|</span>
                  <span className="text-[#B9D9F4] font-medium">
                    {presenterMode ? 'Presenter View' : 'Audience View'}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setPresenterMode((v) => !v)}
                    className={`hidden sm:inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium border backdrop-blur-md transition-colors cursor-pointer ${
                      presenterMode
                        ? 'bg-[#FF705B] border-[#FF705B] text-white'
                        : 'bg-[#151629]/80 border-white/15 text-white/85 hover:text-white'
                    }`}
                    title="Toggle Presenter Mode (P)"
                  >
                    <Columns2 className="w-3.5 h-3.5" />
                    <span>{presenterMode ? 'Audience Mode' : 'Presenter Mode'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleExit();
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#151629]/90 hover:bg-[#FF705B] backdrop-blur-md border border-white/20 px-4 py-1.5 text-xs font-semibold text-white transition-colors cursor-pointer"
                    title="Exit Presentation (Esc)"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Exit</span>
                  </button>
                </div>
              </motion.div>

              {/* MAIN STAGE */}
              <div className="flex-1 flex items-center justify-center p-3 sm:p-6 lg:p-8 min-h-0">
                {showEndScreen ? (
                  /* END OF PRESENTATION SCREEN */
                  <motion.div
                    initial={{ opacity: 0, scale: 0.96, y: 14 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    className="max-w-lg w-full text-center space-y-6 rounded-2xl bg-[#151629] border border-white/12 p-8 sm:p-12 shadow-2xl"
                  >
                    <div className="w-12 h-12 rounded-full bg-[#FF705B]/15 border border-[#FF705B]/40 flex items-center justify-center mx-auto text-[#FF705B]">
                      <MonitorPlay className="w-5 h-5" />
                    </div>
                    <div className="space-y-2">
                      <span className="text-[11px] uppercase tracking-[0.2em] text-[#A89AE8] font-semibold">
                        End of Slideshow
                      </span>
                      <h2 className="font-display text-3xl sm:text-4xl font-bold text-white">
                        Presentation Complete
                      </h2>
                      <p className="text-sm text-[#B9D9F4]/80">
                        {title} • {slides.length} slides • Elapsed{' '}
                        {formatTimer(elapsedSeconds)}
                      </p>
                    </div>
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                      <button
                        onClick={() => {
                          setShowEndScreen(false);
                          setCurrentIndex(0);
                          setElapsedSeconds(0);
                        }}
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-md bg-[#FF705B] hover:bg-[#ef5f49] px-5 py-2.5 text-xs font-semibold text-white cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Replay Presentation</span>
                      </button>
                      <button
                        onClick={handleExit}
                        className="w-full sm:w-auto rounded-md border border-white/20 hover:bg-white/10 px-5 py-2.5 text-xs font-semibold text-white cursor-pointer"
                      >
                        Return to Editor
                      </button>
                      <button
                        onClick={handleExit}
                        className="w-full sm:w-auto rounded-md px-4 py-2.5 text-xs font-medium text-white/65 hover:text-white cursor-pointer"
                      >
                        Exit
                      </button>
                    </div>
                  </motion.div>
                ) : presenterMode ? (
                  /* B. PRESENTER MODE (Current Slide + Speaker Notes + Upcoming Slide) */
                  <div className="w-full max-w-[1360px] h-full max-h-[84vh] pt-12 pb-14 grid lg:grid-cols-12 gap-5 items-stretch">
                    {/* Left: Current Live Slide */}
                    <div className="lg:col-span-7 flex flex-col justify-center gap-3">
                      <div className="flex items-center justify-between text-xs text-white/65">
                        <span className="uppercase tracking-widest font-semibold text-[#FF705B]">
                          Live Slide {currentIndex + 1} of {slides.length}
                        </span>
                        <div className="flex items-center gap-4">
                          <span className="inline-flex items-center gap-1.5 text-white/80">
                            <Clock className="w-3.5 h-3.5 text-[#A89AE8]" />
                            {formatTimer(elapsedSeconds)}
                          </span>
                          <button
                            onClick={handleOpenAudienceWindow}
                            className="inline-flex items-center gap-1 text-[#B9D9F4] hover:text-white cursor-pointer"
                            title="Open separate Audience Window for secondary display"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            <span>Audience window</span>
                          </button>
                        </div>
                      </div>

                      <div className="w-full rounded-xl overflow-hidden shadow-2xl border border-white/15">
                        <AnimatePresence mode="wait">
                          <motion.div
                            key={`${currentIndex}-${transitionStyle}`}
                            {...motionProps}
                          >
                            <SlideCanvas
                              slide={currentSlide}
                              index={currentIndex}
                              totalSlides={slides.length}
                              topic={topic || title}
                              requirements={requirements}
                              themeId={themeId}
                              present
                            />
                          </motion.div>
                        </AnimatePresence>
                      </div>
                    </div>

                    {/* Right: Upcoming Slide Preview + Speaker Notes */}
                    <div className="lg:col-span-5 flex flex-col gap-4 min-h-0">
                      <div className="rounded-xl bg-[#151629] border border-white/12 p-4 space-y-2.5">
                        <span className="text-[11px] uppercase tracking-widest text-[#A89AE8] font-semibold">
                          Next Slide
                        </span>
                        {nextSlide ? (
                          <div className="rounded-lg overflow-hidden border border-white/15 max-w-[300px]">
                            <SlideCanvas
                              slide={nextSlide}
                              index={currentIndex + 1}
                              totalSlides={slides.length}
                              topic={topic || title}
                              requirements={requirements}
                              themeId={themeId}
                              compact
                            />
                          </div>
                        ) : (
                          <div className="rounded-lg border border-dashed border-white/20 p-5 text-xs text-white/60">
                            Final slide reached — advancing next opens the completion screen.
                          </div>
                        )}
                      </div>

                      <div className="flex-1 rounded-xl bg-[#151629] border border-white/12 p-5 flex flex-col min-h-[180px]">
                        <div className="flex items-center justify-between border-b border-white/10 pb-2.5 mb-3">
                          <span className="text-[11px] uppercase tracking-widest text-[#FF705B] font-semibold">
                            Speaker Notes
                          </span>
                          <span className="text-[11px] text-white/50">
                            Slide {currentIndex + 1}
                          </span>
                        </div>
                        <div className="flex-1 overflow-y-auto pr-1 text-sm sm:text-base leading-relaxed text-[#F6F3EC]/90 whitespace-pre-wrap">
                          {currentSlide?.speakerNotes?.trim()
                            ? currentSlide.speakerNotes
                            : 'No speaker notes recorded for this slide.'}
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  /* A. AUDIENCE MODE (Pure Full-Viewport 16:9 Canvas + Optional Notes Drawer) */
                  <div className="w-full h-full flex flex-col items-center justify-center gap-3">
                    <div
                      onClick={goNext}
                      className="relative rounded-xl overflow-hidden shadow-[0_32px_90px_rgba(0,0,0,0.75)] cursor-pointer"
                      style={{ width: 'min(calc(100vw - 32px), calc((100vh - 56px) * 16 / 9))' }}
                    >
                      <AnimatePresence mode="wait">
                        <motion.div
                          key={`${currentIndex}-${transitionStyle}`}
                          {...motionProps}
                        >
                          {currentSlide && (
                            <SlideCanvas
                              slide={currentSlide}
                              index={currentIndex}
                              totalSlides={slides.length}
                              topic={topic || title}
                              requirements={requirements}
                              themeId={themeId}
                              present
                            />
                          )}
                        </motion.div>
                      </AnimatePresence>
                    </div>
                  </div>
                )}
              </div>

              {/* SLIDE OVERVIEW GRID MODAL */}
              <AnimatePresence>
                {overviewOpen && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 z-30 bg-[#0B0C16]/95 backdrop-blur-md p-6 sm:p-10 overflow-y-auto"
                  >
                    <div className="max-w-6xl mx-auto space-y-6 pb-16">
                      <div className="flex items-center justify-between border-b border-white/15 pb-4">
                        <div>
                          <span className="text-[11px] uppercase tracking-widest text-[#FF705B] font-semibold">
                            Slide Overview
                          </span>
                          <h3 className="font-display text-2xl font-bold text-white">
                            {title} ({slides.length} slides)
                          </h3>
                        </div>
                        <button
                          onClick={() => setOverviewOpen(false)}
                          className="inline-flex items-center gap-1.5 rounded-full bg-white/10 hover:bg-white/20 px-4 py-2 text-xs font-medium text-white cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                          <span>Close (G)</span>
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
                        {slides.map((s, idx) => {
                          const isCurrent = idx === currentIndex && !showEndScreen;
                          return (
                            <motion.button
                              key={idx}
                              whileHover={{ y: -4, scale: 1.01 }}
                              onClick={() => {
                                setShowEndScreen(false);
                                setCurrentIndex(idx);
                                setOverviewOpen(false);
                              }}
                              className={`text-left rounded-lg overflow-hidden border transition-all cursor-pointer ${
                                isCurrent
                                  ? 'border-[#FF705B] ring-2 ring-[#FF705B]/60'
                                  : 'border-white/15 hover:border-white/50'
                              }`}
                            >
                              <SlideCanvas
                                slide={s}
                                index={idx}
                                totalSlides={slides.length}
                                topic={topic || title}
                                requirements={requirements}
                                themeId={themeId}
                                compact
                              />
                              <div className="bg-[#151629] px-3 py-2 flex items-center justify-between text-[11px]">
                                <span className="font-semibold text-white truncate">
                                  {idx + 1}. {s.title}
                                </span>
                              </div>
                            </motion.button>
                          );
                        })}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* FLOATING BOTTOM CONTROLS */}
              <motion.div
                initial={false}
                animate={{
                  opacity: controlsVisible || settingsOpen || showEndScreen ? 1 : 0,
                  y: controlsVisible || settingsOpen || showEndScreen ? 0 : 18,
                }}
                transition={{ duration: 0.22 }}
                className={`fixed bottom-5 left-1/2 -translate-x-1/2 z-40 flex items-center gap-1.5 rounded-full bg-[#151629]/90 backdrop-blur-md border border-white/15 px-3 py-1.5 shadow-2xl ${
                  controlsVisible || settingsOpen || showEndScreen
                    ? 'pointer-events-auto'
                    : 'pointer-events-none'
                }`}
              >
                <button
                  onClick={goPrev}
                  disabled={currentIndex === 0 && !showEndScreen}
                  className="p-2 rounded-full hover:bg-white/10 disabled:opacity-30 text-white cursor-pointer"
                  title="Previous Slide (Left Arrow)"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                <span className="px-2.5 text-xs font-semibold tabular-nums text-white/90">
                  {showEndScreen
                    ? `End / ${slides.length}`
                    : `${currentIndex + 1} / ${slides.length}`}
                </span>

                <button
                  onClick={goNext}
                  disabled={showEndScreen}
                  className="p-2 rounded-full hover:bg-white/10 disabled:opacity-30 text-white cursor-pointer"
                  title="Next Slide (Right Arrow / Space)"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>

                <div className="w-px h-4 bg-white/15 mx-1" />

                <button
                  onClick={() => setOverviewOpen((v) => !v)}
                  className={`p-2 rounded-full transition-colors cursor-pointer ${
                    overviewOpen ? 'bg-[#FF705B] text-white' : 'hover:bg-white/10 text-white/85'
                  }`}
                  title="Slide Overview (G)"
                >
                  <Grid2x2 className="w-4 h-4" />
                </button>

                {/* Speaker Notes button: opens Presenter View (slide on left, notes box on right) */}
                <button
                  onClick={() => setPresenterMode((v) => !v)}
                  className={`p-2 rounded-full transition-colors cursor-pointer ${
                    presenterMode ? 'bg-[#37346F] text-white' : 'hover:bg-white/10 text-white/85'
                  }`}
                  title="Speaker Notes (P)"
                >
                  <StickyNote className="w-4 h-4" />
                </button>

                <button
                  onClick={toggleFullscreen}
                  className="p-2 rounded-full hover:bg-white/10 text-white/85 cursor-pointer"
                  title="Toggle Fullscreen (F)"
                >
                  {isFullscreen ? (
                    <Minimize2 className="w-4 h-4" />
                  ) : (
                    <Maximize2 className="w-4 h-4" />
                  )}
                </button>

                {/* Settings Menu Trigger */}
                <div className="relative">
                  <button
                    onClick={() => setSettingsOpen((v) => !v)}
                    className={`p-2 rounded-full transition-colors cursor-pointer ${
                      settingsOpen ? 'bg-white/20 text-white' : 'hover:bg-white/10 text-white/85'
                    }`}
                    title="Presentation Settings"
                  >
                    <Settings2 className="w-4 h-4" />
                  </button>

                  <AnimatePresence>
                    {settingsOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 8, scale: 0.96 }}
                        className="absolute bottom-12 right-0 w-64 rounded-xl bg-[#151629] border border-white/15 p-4 shadow-2xl space-y-4 text-xs"
                      >
                        <div className="space-y-2">
                          <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-[#A89AE8]">
                            <SlidersHorizontal className="w-3 h-3" />
                            <span>Transition Style</span>
                          </div>
                          <div className="grid grid-cols-2 gap-1.5">
                            {TRANSITION_OPTIONS.map((opt) => (
                              <button
                                key={opt.id}
                                onClick={() => handleSelectTransition(opt.id)}
                                className={`rounded-md px-2.5 py-1.5 text-left font-medium cursor-pointer transition-colors ${
                                  transitionStyle === opt.id
                                    ? 'bg-[#FF705B] text-white'
                                    : 'bg-white/8 text-white/80 hover:bg-white/15'
                                }`}
                              >
                                {opt.label}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="border-t border-white/10 pt-3 space-y-1.5">
                          <button
                            onClick={() => {
                              setPresenterMode((v) => !v);
                              setSettingsOpen(false);
                            }}
                            className="w-full flex items-center justify-between rounded-md px-2.5 py-2 hover:bg-white/10 text-white/90 cursor-pointer"
                          >
                            <span>Presenter Mode</span>
                            <span className="text-[#FF705B] font-semibold">
                              {presenterMode ? 'On' : 'Off'}
                            </span>
                          </button>

                          <button
                            onClick={() => {
                              toggleFullscreen();
                              setSettingsOpen(false);
                            }}
                            className="w-full flex items-center justify-between rounded-md px-2.5 py-2 hover:bg-white/10 text-white/90 cursor-pointer"
                          >
                            <span>Fullscreen</span>
                            <span className="text-white/50">F</span>
                          </button>

                          <button
                            onClick={handleExit}
                            className="w-full text-left rounded-md px-2.5 py-2 text-[#FF705B] hover:bg-white/10 font-semibold cursor-pointer"
                          >
                            Exit presentation (Esc)
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>

              {/* THIN BOTTOM PROGRESS BAR */}
              <div className="fixed bottom-0 left-0 right-0 h-[3px] bg-white/10 z-40">
                <motion.div
                  initial={false}
                  animate={{ width: `${progressPct}%` }}
                  transition={{ duration: 0.25, ease: 'easeOut' }}
                  className="h-full bg-[#FF705B]"
                />
              </div>
            </>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
