import React from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Image as ImageIcon, Languages, Layers, Search, Sparkles } from 'lucide-react';
import { useSlideCraftStore } from '../hooks/useSlideCraftStore';
import { StudioGenerationStage } from './StudioGenerationStage';

const GENERATION_STAGES = [
  {
    id: 'research',
    title: 'Researching Subject & Context',
    detail: 'Gathering verified topic facts, audience framing & your custom input',
    icon: Search,
    color: '#00E5FF',
  },
  {
    id: 'structure',
    title: 'Structuring Narrative & Language',
    detail: 'Writing real subject slides matched to depth and language rules',
    icon: Languages,
    color: '#A89AE8',
  },
  {
    id: 'imagery',
    title: 'Fetching Slide-Specific Photographs',
    detail: 'Selecting unique topic-relevant internet photography per slide',
    icon: ImageIcon,
    color: '#FF705B',
  },
  {
    id: 'layout',
    title: 'Assembling 16:9 Coordinate Canvas',
    detail: 'Placing diagrams, charts, cards & native editable PPTX boxes',
    icon: Layers,
    color: '#2AF598',
  },
];

export function GenerationOverlay({
  open,
  currentStageIndex = 0,
  topic = '',
  language = 'English',
  slideCount = 8,
  isDemo = false,
  themeId = 'neon-cyber',
}) {
  const { preferences } = useSlideCraftStore();
  const reducedMotion = Boolean(preferences?.reducedMotion);

  if (!open || typeof document === 'undefined') return null;

  const activeStage = GENERATION_STAGES[Math.min(currentStageIndex, GENERATION_STAGES.length - 1)];

  return createPortal(
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 top-0 left-0 right-0 bottom-0 w-screen min-h-[100dvh] z-[9999] flex items-center justify-center bg-[#090B16]/95 backdrop-blur-md p-4 overflow-y-auto text-white"
      >
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-2xl rounded-3xl border border-white/15 bg-[#12162B] p-6 sm:p-8 shadow-2xl space-y-6 my-auto"
        >
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#00E5FF]/35 bg-[#00E5FF]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-[#00E5FF]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{isDemo ? 'Studio Synthesis Engine' : 'Gemini Live Presentation Studio'}</span>
            </span>
            <span className="text-xs text-slate-400">
              {slideCount} slides • {language}
            </span>
          </div>

          <div className="space-y-1">
            <h2 className="font-display text-2xl sm:text-3xl font-bold leading-tight text-white">
              Crafting{' '}
              <span className="bg-gradient-to-r from-[#00E5FF] via-[#A89AE8] to-[#FF5E7E] bg-clip-text text-transparent">
                “{topic || 'Your Presentation'}”
              </span>
            </h2>
            <AnimatePresence mode="wait">
              <motion.p
                key={activeStage.id}
                initial={reducedMotion ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.25 }}
                className="text-xs text-slate-300"
              >
                {activeStage.detail}
              </motion.p>
            </AnimatePresence>
          </div>

          {/* Landing-style floating live slides (types the real topic) */}
          <div className="space-y-3">
            <StudioGenerationStage
              topic={topic}
              stageId={activeStage.id}
              themeId={themeId}
              reducedMotion={reducedMotion}
            />
            {/* Gradient progress line (same style as landing manifesto line) */}
            <div className="h-0.5 w-full bg-white/10 rounded-full overflow-hidden">
              <motion.div
                initial={false}
                animate={{ scaleX: Math.min(1, (currentStageIndex + 1) / GENERATION_STAGES.length) }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
                style={{ transformOrigin: 'left' }}
                className="h-full bg-gradient-to-r from-[#00E5FF] via-[#7C5CFF] to-[#FF5E7E]"
              />
            </div>
          </div>

          {/* 4 Transparent Pipeline Stages */}
          <div className="grid sm:grid-cols-2 gap-2.5">
            {GENERATION_STAGES.map((stage, idx) => {
              const Icon = stage.icon;
              const done = idx < currentStageIndex;
              const current = idx === currentStageIndex;
              return (
                <motion.div
                  key={stage.id}
                  initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: 0.15 + idx * 0.07 }}
                  className={`relative overflow-hidden flex items-center gap-3 rounded-xl border px-3.5 py-2.5 transition-all ${
                    current
                      ? 'border-[#00E5FF]/60 bg-white/10'
                      : done
                      ? 'border-[#2AF598]/40 bg-[#2AF598]/10'
                      : 'border-white/10 bg-white/5 opacity-60'
                  }`}
                >
                  {current && !reducedMotion && (
                    <motion.span
                      aria-hidden
                      className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 bg-gradient-to-r from-transparent via-white/10 to-transparent"
                      animate={{ x: ['0%', '400%'] }}
                      transition={{ repeat: Infinity, duration: 2.4, ease: 'easeInOut', repeatDelay: 0.6 }}
                    />
                  )}
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                    style={{
                      backgroundColor: done ? 'rgba(42,245,152,0.2)' : `${stage.color}22`,
                      color: done ? '#2AF598' : stage.color,
                    }}
                  >
                    {done ? <CheckCircle2 className="w-4 h-4" /> : <Icon className="w-4 h-4" />}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-white truncate">{stage.title}</p>
                    <p className="text-[11px] text-slate-400 truncate">
                      {done ? 'Completed' : current ? 'In progress...' : 'Queued'}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>,
    document.body
  );
}
