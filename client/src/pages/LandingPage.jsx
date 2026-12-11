import React, { memo, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion';
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Grid2x2,
  Image as ImageIcon,
  Layers,
  Leaf,
  Mail,
  Play,
  Rocket,
  Sparkles,
  Wand2,
} from 'lucide-react';
import { Logo } from '../components/Logo';
import { SlideCanvas } from '../components/SlideCanvas';
import { PRESENTATION_THEMES } from '../utils/themeRegistry';

const LIVE_TOPIC_DEMOS = [
  {
    shortLabel: 'Quantum Tech',
    icon: Cpu,
    accent: '#00E5FF',
    topic: 'Quantum Computing & Qubits',
    audience: 'Engineering Leaders',
    mainContent: 'Superposition, entanglement, and next-generation processor scale.',
    bullets: ['Coherent qubit arrays', 'Cryogenic error correction', 'Post-quantum cryptography'],
  },
  {
    shortLabel: 'Clinical AI',
    icon: Activity,
    accent: '#FF5E7E',
    topic: 'AI in Clinical Healthcare',
    audience: 'Hospital Executives',
    mainContent: 'Diagnostic imaging, triage speed, and patient safety guardrails.',
    bullets: ['Radiology vision models', 'Automated clinical notes', 'HIPAA-safe validation'],
  },
  {
    shortLabel: 'Clean Energy',
    icon: Leaf,
    accent: '#2AF598',
    topic: 'Clean Energy & Smart Grids',
    audience: 'Policy & Investors',
    mainContent: 'Grid-scale storage, solar efficiency, and urban decarbonisation.',
    bullets: ['Utility battery balancing', 'AI demand forecasting', 'Circular hardware design'],
  },
  {
    shortLabel: 'Space & Mars',
    icon: Rocket,
    accent: '#A89AE8',
    topic: 'Space Exploration & Mars Tech',
    audience: 'STEM Innovators',
    mainContent: 'Reusable orbital boosters, autonomous rovers, and lunar habitats.',
    bullets: ['Self-landing rockets', 'Autonomous rover vision', 'Laser deep-space links'],
  },
];

const PROMPT_EVOLUTION = [
  {
    id: '01',
    label: '01 — Raw Prompt',
    score: '38 / 100',
    color: '#94A3B8',
    text: 'Make an 8-slide presentation on Quantum Computing for students in 10 minutes.',
    note: 'Generic baseline — high risk of repetitive slides and missing visuals.',
  },
  {
    id: '02',
    label: '02 — Refined',
    score: '78 / 100',
    color: '#00E5FF',
    text: 'Act as a physics educator. Build an 8-slide, 10-min deck assigning each slide a distinct concept from superposition to quantum gates with zero overlap.',
    note: 'Role clarity, pacing, and non-overlapping slide ownership added.',
  },
  {
    id: '03',
    label: '03 — Optimised',
    score: '94 / 100',
    color: '#FF5E7E',
    text: 'Principal visual strategist: Enforce 3–4 crisp bullets (<14 words), topic-matched imagery, grounded analogies, speaker scripts, and factual accuracy checks.',
    note: 'Production-grade structure ready for automatic images and .pptx export.',
  },
];

// Isolated floating hero stage with slow continuous looping typewriter animation across all 3 PPTs
const HeroFloatingStage = memo(function HeroFloatingStage({
  activeDemo,
  heroThemeId,
  onSelectHeroTheme,
  onUseTemplate,
}) {
  const [charCount, setCharCount] = useState(0);
  const fullLen =
    activeDemo.topic.length +
    activeDemo.mainContent.length +
    activeDemo.bullets.join('').length +
    10;

  useEffect(() => {
    setCharCount(0);
    let pauseTicks = 0;
    const id = setInterval(() => {
      setCharCount((prev) => {
        if (prev >= fullLen) {
          pauseTicks += 1;
          // Hold completed text briefly (~2.1s) then loop smoothly back to start
          if (pauseTicks >= 28) {
            pauseTicks = 0;
            return 0;
          }
          return prev;
        }
        return prev + 1;
      });
    }, 72);
    return () => clearInterval(id);
  }, [activeDemo.topic, activeDemo.mainContent, activeDemo.bullets, heroThemeId, fullLen]);

  const titleLen = activeDemo.topic.length;
  const bodyEnd = titleLen + activeDemo.mainContent.length;
  const isTypingTitle = charCount < titleLen;
  const isTypingBody = charCount >= titleLen && charCount < bodyEnd;

  const typedTitle =
    activeDemo.topic.slice(0, Math.min(charCount, titleLen)) +
    (isTypingTitle ? '▌' : '');
  const typedContent =
    charCount > titleLen
      ? activeDemo.mainContent.slice(0, Math.max(0, charCount - titleLen)) +
        (isTypingBody ? '▌' : '')
      : '';

  let bulletCursor = bodyEnd;
  const typedBullets = activeDemo.bullets.map((b) => {
    const start = bulletCursor;
    bulletCursor += b.length + 2;
    if (charCount <= start) return '…';
    const slice = b.slice(0, Math.min(b.length, charCount - start));
    const active = charCount > start && charCount < start + b.length;
    return slice + (active ? '▌' : '');
  });

  return (
    <div className="lg:col-span-6 relative h-[410px] sm:h-[470px] flex items-center justify-center">
      {/* Floating Template 1 (Aurora Aura) */}
      <motion.div
        animate={{ y: [0, -10, 0] }}
        transition={{ repeat: Infinity, duration: 5.5, ease: 'easeInOut' }}
        style={{ willChange: 'transform' }}
        onClick={() => onSelectHeroTheme('aurora-dream')}
        className="hidden sm:block absolute left-0 top-2 w-[62%] rounded-xl overflow-hidden shadow-2xl border border-[#C084FC]/35 cursor-pointer"
      >
        <SlideCanvas
          slide={{
            title: typedTitle || ' ',
            mainContent: typedContent,
            bulletPoints: typedBullets,
            layout: 'stats',
          }}
          index={1}
          totalSlides={8}
          topic={activeDemo.topic}
          themeId="aurora-dream"
          compact
        />
      </motion.div>

      {/* Floating Template 2 (BioLuminescence) */}
      <motion.div
        animate={{ y: [0, 10, 0] }}
        transition={{ repeat: Infinity, duration: 6.4, ease: 'easeInOut' }}
        style={{ willChange: 'transform' }}
        onClick={() => onSelectHeroTheme('emerald-biotech')}
        className="hidden sm:block absolute right-0 bottom-2 w-[62%] rounded-xl overflow-hidden shadow-2xl border border-[#2AF598]/35 cursor-pointer"
      >
        <SlideCanvas
          slide={{
            title: typedTitle || ' ',
            mainContent: typedContent,
            bulletPoints: typedBullets,
            layout: 'text-image',
          }}
          index={2}
          totalSlides={8}
          topic={activeDemo.topic}
          themeId="emerald-biotech"
          compact
        />
      </motion.div>

      {/* Foreground Floating Hero Template */}
      <motion.div
        animate={{ y: [0, -6, 0] }}
        transition={{ repeat: Infinity, duration: 4.8, ease: 'easeInOut' }}
        style={{ willChange: 'transform' }}
        className="relative z-20 w-[94%] sm:w-[84%] rounded-xl overflow-hidden shadow-[0_32px_80px_rgba(0,0,0,0.75)] border border-[#00E5FF]/40"
      >
        <SlideCanvas
          slide={{
            title: typedTitle || ' ',
            mainContent: typedContent,
            bulletPoints: typedBullets,
            layout: 'cover',
          }}
          index={0}
          totalSlides={8}
          topic={activeDemo.topic}
          requirements={{ audience: activeDemo.audience, durationMinutes: 10, tone: 'Keynote' }}
          themeId={heroThemeId}
        />
        <div className="bg-[#0B0D1C] border-t border-white/10 px-4 py-2.5 flex items-center justify-between text-xs">
          <div className="flex items-center gap-1.5 flex-wrap">
            {['neon-cyber', 'aurora-dream', 'synthwave-grid', 'emerald-biotech', 'hologram-prism'].map(
              (tid) => (
                <button
                  key={tid}
                  onClick={() => onSelectHeroTheme(tid)}
                  className={`px-2 py-0.5 rounded text-[10px] font-semibold cursor-pointer transition-colors ${
                    heroThemeId === tid
                      ? 'bg-[#00E5FF] text-[#070812]'
                      : 'bg-white/10 text-white/75 hover:bg-white/20'
                  }`}
                >
                  {tid.split('-')[0]}
                </button>
              )
            )}
          </div>
          <button
            onClick={() => onUseTemplate(heroThemeId)}
            className="text-[#FF5E7E] font-semibold hover:underline cursor-pointer shrink-0 ml-2"
          >
            Use template →
          </button>
        </div>
      </motion.div>
    </div>
  );
});

// Scroll-driven word illumination quote section
const SCROLL_QUOTE_WORDS = [
  { text: 'From', highlight: false },
  { text: 'your', highlight: false },
  { text: 'ideas', highlight: true },
  { text: 'to', highlight: false },
  { text: 'reality', highlight: true },
  { text: '—', highlight: false },
  { text: 'every', highlight: false },
  { text: 'slide', highlight: false },
  { text: 'structured', highlight: false },
  { text: 'with', highlight: false },
  { text: 'clarity,', highlight: true },
  { text: 'intelligence,', highlight: true },
  { text: 'and', highlight: false },
  { text: 'intent.', highlight: true },
];

function ScrollWord({ word, highlight, progress, range }) {
  const opacity = useTransform(progress, range, [0.16, 1]);
  const y = useTransform(progress, range, [10, 0]);

  return (
    <motion.span
      style={{ opacity, y, willChange: 'transform, opacity' }}
      className={`inline-block mr-[0.28em] ${
        highlight
          ? 'bg-gradient-to-r from-[#00E5FF] via-[#A89AE8] to-[#FF5E7E] bg-clip-text text-transparent'
          : 'text-white'
      }`}
    >
      {word}
    </motion.span>
  );
}

function ScrollManifestoSection() {
  const sectionRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start 0.88', 'center 0.38'],
  });

  const badgeOpacity = useTransform(scrollYProgress, [0, 0.35], [0.2, 1]);
  const lineScale = useTransform(scrollYProgress, [0.15, 0.95], [0, 1]);

  return (
    <section
      ref={sectionRef}
      className="relative py-28 sm:py-36 bg-[#070812] border-b border-white/10 overflow-hidden"
    >
      <div className="max-w-5xl mx-auto px-5 sm:px-10 text-center space-y-8">
        <motion.div
          style={{ opacity: badgeOpacity }}
          className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#00E5FF]"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>The SlideCraft Philosophy</span>
        </motion.div>

        <h2 className="font-display text-3xl sm:text-5xl lg:text-[56px] font-bold leading-[1.16] tracking-tight">
          {SCROLL_QUOTE_WORDS.map((item, idx) => {
            const start = (idx / SCROLL_QUOTE_WORDS.length) * 0.72;
            const end = Math.min(1, start + 0.24);
            return (
              <ScrollWord
                key={`${item.text}-${idx}`}
                word={item.text}
                highlight={item.highlight}
                progress={scrollYProgress}
                range={[start, end]}
              />
            );
          })}
        </h2>

        <div className="max-w-md mx-auto h-0.5 bg-white/10 rounded-full overflow-hidden">
          <motion.div
            style={{ scaleX: lineScale, transformOrigin: 'left' }}
            className="h-full bg-gradient-to-r from-[#00E5FF] via-[#7C5CFF] to-[#FF5E7E]"
          />
        </div>
      </div>
    </section>
  );
}

export function LandingPage() {
  const navigate = useNavigate();
  const [topicIdx, setTopicIdx] = useState(0);
  const [templateFilter, setTemplateFilter] = useState('All');
  const [carouselIdx, setCarouselIdx] = useState(0);
  const [carouselPaused, setCarouselPaused] = useState(false);
  const [showAllTemplates, setShowAllTemplates] = useState(false);
  const [promptStageIdx, setPromptStageIdx] = useState(2);
  const [heroThemeId, setHeroThemeId] = useState('neon-cyber');

  const activeDemo = LIVE_TOPIC_DEMOS[topicIdx];

  const categories = [
    'All',
    'Tech & Futuristic',
    'Aura & Gradients',
    'Creative & Expressive',
    'Organic & Neon',
    'Editorial & Print',
  ];
  const filteredThemes =
    templateFilter === 'All'
      ? PRESENTATION_THEMES
      : PRESENTATION_THEMES.filter((t) => t.category === templateFilter);

  // Auto-advance the 3-PPT spotlight carousel every 6 seconds
  useEffect(() => {
    if (showAllTemplates || carouselPaused || filteredThemes.length <= 1) return undefined;
    const timer = setInterval(() => {
      setCarouselIdx((i) => (i + 1) % filteredThemes.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [showAllTemplates, carouselPaused, filteredThemes.length]);

  const handleLaunchWithTemplate = (themeId, topic = activeDemo.topic) => {
    navigate('/create', {
      state: {
        prefill: {
          topic,
          audience: activeDemo.audience,
          slideCount: 8,
          durationMinutes: 10,
          objective: activeDemo.mainContent,
          tone: 'Professional',
          complexity: 'Intermediate',
          language: 'English',
          theme: themeId,
        },
      },
    });
  };

  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#070812] text-white overflow-x-hidden">
      {/* Sticky Futuristic Glass Navbar */}
      <header className="sticky top-0 z-40 bg-[#070812]/85 backdrop-blur-md border-b border-white/10">
        <div className="max-w-[1380px] mx-auto px-5 sm:px-10 h-16 flex items-center justify-between">
          <Logo light size="sm" />
          <nav className="hidden md:flex items-center gap-8 text-[13px] text-white/70">
            <button
              onClick={() => scrollTo('templates-gallery')}
              className="hover:text-[#00E5FF] transition-colors cursor-pointer"
            >
              {PRESENTATION_THEMES.length} Templates
            </button>
            <button
              onClick={() => scrollTo('auto-imagery')}
              className="hover:text-[#00E5FF] transition-colors cursor-pointer"
            >
              Auto Imagery
            </button>
            <button
              onClick={() => scrollTo('prompt-engine')}
              className="hover:text-[#00E5FF] transition-colors cursor-pointer"
            >
              Prompt Engine
            </button>
            <button
              onClick={() => navigate('/test-validate')}
              className="hover:text-[#00E5FF] transition-colors cursor-pointer"
            >
              Evaluation Suite
            </button>
          </nav>

          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/dashboard')}
              className="hidden sm:inline-flex text-[13px] font-medium text-white/80 hover:text-white px-3 py-1.5 cursor-pointer"
            >
              Studio Dashboard
            </button>
            <button
              onClick={() => navigate('/create')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#FF5E7E] to-[#7C5CFF] hover:brightness-110 px-4 py-2 text-[13px] font-semibold text-white shadow-lg shadow-[#7C5CFF]/25 transition-all cursor-pointer"
            >
              <span>Create Presentation</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* 1. HERO — Interactive Tech Studio with Smooth Floating Slides */}
      <section className="relative pt-14 pb-24 sm:pt-20 sm:pb-32 border-b border-white/10 overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(124,92,255,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(0,229,255,0.18) 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />
        <div
          className="pointer-events-none absolute inset-0 opacity-50"
          style={{
            background:
              'radial-gradient(circle at 26% 20%, rgba(124,92,255,0.22), transparent 45%), radial-gradient(circle at 78% 72%, rgba(0,229,255,0.16), transparent 45%)',
          }}
        />

        <div className="relative z-10 max-w-[1380px] mx-auto px-5 sm:px-10 grid lg:grid-cols-12 gap-12 items-center">
          {/* LEFT */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="lg:col-span-6 space-y-6"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-[#00E5FF]/35 bg-[#00E5FF]/10 px-3.5 py-1 text-xs font-semibold text-[#00E5FF]">
              <Cpu className="w-3.5 h-3.5" />
              <span>Creative Visual Presentation Studio made by Stuti Saxena</span>
            </div>

            <h1 className="font-display text-4xl sm:text-6xl lg:text-[62px] font-bold leading-[1.04] tracking-tight">
              Your ideas deserve{' '}
              <span className="bg-gradient-to-r from-[#00E5FF] via-[#A89AE8] to-[#FF5E7E] bg-clip-text text-transparent">
                electric, high-craft
              </span>{' '}
              slides.
            </h1>

            <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
              SlideCraft AI engineers your prompt across three stages, automatically inserts
              topic-matched photography per slide, and renders across {PRESENTATION_THEMES.length}{' '}
              futuristic &amp; editorial templates.
            </p>

            {/* Interactive Live Topic Switcher — All 4 buttons in one sleek row */}
            <div className="space-y-3 pt-1">
              <div className="flex items-center justify-between">
                <p className="text-[11px] uppercase tracking-[0.18em] text-[#A89AE8] font-bold flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#00E5FF]" />
                  <span>Test Live Auto-Imagery &amp; Floating Templates</span>
                </p>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {LIVE_TOPIC_DEMOS.map((d, i) => {
                  const Icon = d.icon;
                  const active = topicIdx === i;
                  return (
                    <motion.button
                      key={d.topic}
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => setTopicIdx(i)}
                      className={`group relative flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-2.5 text-xs font-semibold border transition-all cursor-pointer overflow-hidden whitespace-nowrap ${
                        active
                          ? 'bg-gradient-to-r from-[#7C5CFF] via-[#A855F7] to-[#FF5E7E] text-white border-transparent shadow-lg shadow-[#7C5CFF]/35'
                          : 'bg-white/[0.06] text-slate-200 border-white/15 hover:border-[#00E5FF]/60 hover:bg-white/12'
                      }`}
                    >
                      <Icon
                        className="w-3.5 h-3.5 shrink-0"
                        style={{ color: active ? '#FFFFFF' : d.accent }}
                      />
                      <span className="truncate">{d.shortLabel}</span>
                    </motion.button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                onClick={() => navigate('/dashboard')}
                className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-[#FF5E7E] to-[#7C5CFF] hover:brightness-110 px-6 py-3.5 text-sm font-semibold text-white shadow-xl shadow-[#FF5E7E]/20 transition-all cursor-pointer"
              >
                <span>Launch Presentation Studio</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => scrollTo('templates-gallery')}
                className="inline-flex items-center gap-2 rounded-lg border border-white/20 bg-white/5 hover:bg-white/10 px-6 py-3.5 text-sm font-semibold text-white transition-all cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 text-[#00E5FF]" />
                <span>Explore {PRESENTATION_THEMES.length} Templates</span>
              </button>
            </div>
          </motion.div>

          {/* RIGHT — Smooth Isolated Floating Slides */}
          <HeroFloatingStage
            activeDemo={activeDemo}
            heroThemeId={heroThemeId}
            onSelectHeroTheme={setHeroThemeId}
            onUseTemplate={(tid) => handleLaunchWithTemplate(tid)}
          />
        </div>
      </section>

      {/* 2. SCROLL-TRIGGERED QUOTE REVEAL & HIGHLIGHT SECTION */}
      <ScrollManifestoSection />

      {/* 3. INTERACTIVE TEMPLATE SPOTLIGHT DECK (1–2 AT A TIME + DISPLAY ALL TOGGLE) */}
      <section id="templates-gallery" className="py-24 bg-[#0B0D1C] border-b border-white/10">
        <div className="max-w-[1380px] mx-auto px-5 sm:px-10 space-y-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#00E5FF]">
                {PRESENTATION_THEMES.length} Distinct Slide Engines
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold">
                Pick a template. Watch it adapt live.
              </h2>
              <p className="text-sm text-slate-400">
                Browse templates interactively one by one or reveal all {PRESENTATION_THEMES.length}{' '}
                visual systems at once.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => {
                    setTemplateFilter(cat);
                    setCarouselIdx(0);
                  }}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold border transition-all cursor-pointer ${
                    templateFilter === cat
                      ? 'bg-gradient-to-r from-[#00E5FF] to-[#7C5CFF] text-[#070812] border-transparent'
                      : 'bg-white/5 text-slate-300 border-white/15 hover:border-white/40'
                  }`}
                >
                  {cat}
                </button>
              ))}
              <button
                onClick={() => setShowAllTemplates((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold border transition-all cursor-pointer ${
                  showAllTemplates
                    ? 'bg-[#FF5E7E] text-white border-[#FF5E7E]'
                    : 'bg-white/10 text-white border-white/25 hover:border-[#FF5E7E]'
                }`}
              >
                <Grid2x2 className="w-3.5 h-3.5" />
                <span>
                  {showAllTemplates
                    ? 'Back to Interactive Stage'
                    : `Display All ${PRESENTATION_THEMES.length} Templates`}
                </span>
              </button>
            </div>
          </div>

          {!showAllTemplates ? (
            /* 3-PPT SPOTLIGHT CAROUSEL: HUGE CENTER + LEFT & RIGHT PREVIEWS, AUTO-SWITCHING EVERY 6 SECONDS */
            (() => {
              const total = filteredThemes.length;
              const safeIdx = carouselIdx % total;
              const prevTheme = filteredThemes[(safeIdx - 1 + total) % total] || filteredThemes[0];
              const centerTheme = filteredThemes[safeIdx] || filteredThemes[0];
              const nextTheme = filteredThemes[(safeIdx + 1) % total] || filteredThemes[0];

              return (
                <div
                  className="space-y-8"
                  onMouseEnter={() => setCarouselPaused(true)}
                  onMouseLeave={() => setCarouselPaused(false)}
                >
                  <div className="relative grid lg:grid-cols-12 gap-5 items-center">
                    {/* LEFT PREVIEW PPT */}
                    <motion.div
                      key={`left-${prevTheme.id}`}
                      initial={{ opacity: 0.4, x: -20 }}
                      animate={{ opacity: 0.78, x: 0 }}
                      whileHover={{ opacity: 1, scale: 1.02 }}
                      onClick={() => setCarouselIdx((safeIdx - 1 + total) % total)}
                      className="hidden lg:block lg:col-span-3 rounded-xl border border-white/15 hover:border-[#A89AE8]/60 bg-[#12152A] overflow-hidden cursor-pointer shadow-xl transition-all"
                    >
                      <SlideCanvas
                        slide={{
                          title: activeDemo.topic,
                          mainContent: activeDemo.mainContent,
                          bulletPoints: activeDemo.bullets,
                          layout: prevTheme.previewLayout || 'text-image',
                        }}
                        index={1}
                        totalSlides={8}
                        topic={activeDemo.topic}
                        themeId={prevTheme.id}
                        compact
                      />
                      <div className="p-3 flex items-center justify-between border-t border-white/10 bg-[#0D1022]">
                        <div className="min-w-0">
                          <p className="font-display text-xs font-bold text-white truncate">
                            {prevTheme.name}
                          </p>
                          <p className="text-[10px] text-slate-400 truncate">{prevTheme.headingFont}</p>
                        </div>
                        <span className="text-[11px] font-semibold text-[#A89AE8] shrink-0">← Prev</span>
                      </div>
                    </motion.div>

                    {/* HUGE CENTER SPOTLIGHT PPT */}
                    <div className="lg:col-span-6 relative z-20">
                      <AnimatePresence mode="wait">
                        <motion.div
                          key={`${centerTheme.id}-${topicIdx}`}
                          initial={{ opacity: 0, scale: 0.94, y: 12 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.94, y: -12 }}
                          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                          className="rounded-2xl border-2 bg-[#12152A] overflow-hidden shadow-[0_32px_90px_rgba(124,92,255,0.28)]"
                          style={{ borderColor: centerTheme.accent }}
                        >
                          <SlideCanvas
                            slide={{
                              title: activeDemo.topic,
                              mainContent: activeDemo.mainContent,
                              bulletPoints: activeDemo.bullets,
                              layout: centerTheme.previewLayout || 'cover',
                            }}
                            index={0}
                            totalSlides={8}
                            topic={activeDemo.topic}
                            requirements={{
                              audience: activeDemo.audience,
                              durationMinutes: 10,
                              tone: 'Keynote',
                            }}
                            themeId={centerTheme.id}
                          />
                          <div className="px-6 py-4 bg-[#0D1022] border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <span
                                  className="w-3 h-3 rounded-full"
                                  style={{ backgroundColor: centerTheme.accent }}
                                />
                                <h3 className="font-display text-xl font-bold text-white">
                                  {centerTheme.name}
                                </h3>
                                <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-semibold text-[#00E5FF]">
                                  {centerTheme.category}
                                </span>
                                <span className="rounded-full bg-[#7C5CFF]/20 px-2 py-0.5 text-[10px] font-medium text-[#E9D5FF]">
                                  {centerTheme.headingFont}
                                </span>
                              </div>
                              <p className="text-xs text-slate-300 mt-1">
                                {centerTheme.tagline}
                              </p>
                            </div>
                            <button
                              onClick={() => handleLaunchWithTemplate(centerTheme.id)}
                              className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-[#FF5E7E] via-[#A855F7] to-[#7C5CFF] hover:brightness-110 px-5 py-2.5 text-xs font-bold text-white cursor-pointer shadow-lg"
                            >
                              <span>Use {centerTheme.name}</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </motion.div>
                      </AnimatePresence>
                    </div>

                    {/* RIGHT PREVIEW PPT */}
                    <motion.div
                      key={`right-${nextTheme.id}`}
                      initial={{ opacity: 0.4, x: 20 }}
                      animate={{ opacity: 0.78, x: 0 }}
                      whileHover={{ opacity: 1, scale: 1.02 }}
                      onClick={() => setCarouselIdx((safeIdx + 1) % total)}
                      className="hidden lg:block lg:col-span-3 rounded-xl border border-white/15 hover:border-[#00E5FF]/60 bg-[#12152A] overflow-hidden cursor-pointer shadow-xl transition-all"
                    >
                      <SlideCanvas
                        slide={{
                          title: activeDemo.topic,
                          mainContent: activeDemo.mainContent,
                          bulletPoints: activeDemo.bullets,
                          layout: nextTheme.previewLayout || 'stats',
                        }}
                        index={2}
                        totalSlides={8}
                        topic={activeDemo.topic}
                        themeId={nextTheme.id}
                        compact
                      />
                      <div className="p-3 flex items-center justify-between border-t border-white/10 bg-[#0D1022]">
                        <div className="min-w-0">
                          <p className="font-display text-xs font-bold text-white truncate">
                            {nextTheme.name}
                          </p>
                          <p className="text-[10px] text-slate-400 truncate">{nextTheme.headingFont}</p>
                        </div>
                        <span className="text-[11px] font-semibold text-[#00E5FF] shrink-0">Next →</span>
                      </div>
                    </motion.div>
                  </div>

                  {/* Controls, Auto-Switch Progress Bar & View All 18 Option */}
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-1">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setCarouselIdx((i) => (i - 1 + total) % total)}
                        className="p-2.5 rounded-lg border border-white/15 bg-white/5 hover:bg-white/15 text-white cursor-pointer"
                        aria-label="Previous template"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <span className="text-xs font-mono text-slate-300 px-2">
                        {String(safeIdx + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
                      </span>
                      <button
                        onClick={() => setCarouselIdx((i) => (i + 1) % total)}
                        className="p-2.5 rounded-lg border border-white/15 bg-white/5 hover:bg-white/15 text-white cursor-pointer"
                        aria-label="Next template"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                      <span className="text-[11px] text-slate-400 ml-2">
                        {carouselPaused ? 'Paused on hover' : 'Auto-switching every 6s'}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-center gap-1.5">
                      {filteredThemes.map((t, idx) => (
                        <button
                          key={t.id}
                          onClick={() => setCarouselIdx(idx)}
                          title={t.name}
                          className={`h-2 rounded-full transition-all cursor-pointer ${
                            idx === safeIdx
                              ? 'w-7 bg-gradient-to-r from-[#00E5FF] via-[#7C5CFF] to-[#FF5E7E]'
                              : 'w-2 bg-white/25 hover:bg-white/50'
                          }`}
                        />
                      ))}
                    </div>

                    <button
                      onClick={() => setShowAllTemplates(true)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#7C5CFF] to-[#FF5E7E] px-4 py-2 text-xs font-bold text-white shadow-md hover:brightness-110 cursor-pointer"
                    >
                      <Grid2x2 className="w-3.5 h-3.5" />
                      <span>View All {PRESENTATION_THEMES.length} Templates</span>
                    </button>
                  </div>
                </div>
              );
            })()
          ) : (
            /* EXPANDABLE ALL-16 TEMPLATES VIEW */
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
            >
              {filteredThemes.map((theme, idx) => (
                <motion.div
                  key={theme.id}
                  whileHover={{ y: -5 }}
                  onClick={() => handleLaunchWithTemplate(theme.id)}
                  className="group rounded-xl border border-white/12 hover:border-[#00E5FF]/60 bg-[#12152A] overflow-hidden cursor-pointer shadow-lg hover:shadow-[0_18px_40px_rgba(0,229,255,0.14)] transition-all"
                >
                  <div className="border-b border-white/10">
                    <SlideCanvas
                      slide={{
                        title: activeDemo.topic,
                        mainContent: activeDemo.mainContent,
                        bulletPoints: activeDemo.bullets,
                        layout: theme.previewLayout || 'text-image',
                      }}
                      index={(idx % 4) + 1}
                      totalSlides={8}
                      topic={activeDemo.topic}
                      themeId={theme.id}
                      compact
                    />
                  </div>
                  <div className="p-4 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: theme.accent }}
                        />
                        <p className="font-display text-sm font-bold text-white truncate group-hover:text-[#00E5FF] transition-colors">
                          {theme.name}
                        </p>
                      </div>
                      <p className="text-[11px] text-slate-400 truncate mt-0.5">
                        {theme.category} • {theme.tagline}
                      </p>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-[#FF5E7E] shrink-0" />
                  </div>
                </motion.div>
              ))}
            </motion.div>
          )}
        </div>
      </section>

      {/* 4. AUTOMATIC TOPIC & PROMPT IMAGE ENGINE */}
      <section id="auto-imagery" className="py-24 bg-[#070812] border-b border-white/10">
        <div className="max-w-[1380px] mx-auto px-5 sm:px-10 grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-5 space-y-5">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#2AF598]">
              <ImageIcon className="w-4 h-4" />
              <span>Automatic Topic-Aware Imagery</span>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold leading-tight">
              Every slide pulls visual context straight from your prompt.
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              SlideCraft analyses your presentation topic, objective, and individual slide
              focus to insert distinct, domain-accurate photography—and lets you swap or
              customise images inside the Studio Editor before exporting to PowerPoint.
            </p>
            <div className="grid grid-cols-2 gap-3 pt-2 text-xs">
              {[
                'AI & Neural Compute',
                'Climate & Renewables',
                'Cybersecurity & Zero-Trust',
                'Space & Quantum Hardware',
              ].map((tag) => (
                <div
                  key={tag}
                  className="rounded-lg border border-white/12 bg-white/5 px-3.5 py-2.5 text-slate-200 font-medium"
                >
                  ✓ {tag}
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7 grid sm:grid-cols-2 gap-4">
            {LIVE_TOPIC_DEMOS.map((d, idx) => (
              <motion.div
                key={d.topic}
                whileHover={{ y: -4 }}
                onClick={() => handleLaunchWithTemplate(PRESENTATION_THEMES[idx].id, d.topic)}
                className="rounded-xl overflow-hidden border border-white/15 bg-[#12152A] cursor-pointer"
              >
                <SlideCanvas
                  slide={{
                    title: d.topic,
                    mainContent: d.mainContent,
                    bulletPoints: d.bullets,
                    layout: 'text-image',
                  }}
                  index={idx + 1}
                  totalSlides={8}
                  topic={d.topic}
                  themeId={PRESENTATION_THEMES[idx].id}
                  compact
                />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. THREE-STAGE PROMPT EVOLUTION */}
      <section id="prompt-engine" className="py-24 bg-[#0B0D1C] border-b border-white/10">
        <div className="max-w-[1380px] mx-auto px-5 sm:px-10 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5 space-y-5">
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#FF5E7E]">
              <Wand2 className="w-4 h-4" />
              <span>3-Stage Prompt Lab</span>
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold leading-tight">
              From generic idea to validated deck architecture.
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Watch how SlideCraft evolves a rough prompt across three iterative passes,
              eliminating repetition and enforcing structured speaker notes.
            </p>
            <div className="flex flex-wrap gap-2">
              {PROMPT_EVOLUTION.map((p, idx) => (
                <button
                  key={p.id}
                  onClick={() => setPromptStageIdx(idx)}
                  className={`rounded-lg px-3.5 py-2 text-xs font-semibold border transition-all cursor-pointer ${
                    promptStageIdx === idx
                      ? 'bg-white text-[#070812] border-white'
                      : 'bg-white/5 text-slate-300 border-white/15 hover:border-white/40'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7">
            <motion.div
              key={promptStageIdx}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-xl border border-white/15 bg-[#12152A] p-6 sm:p-8 space-y-4 shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-3 text-xs">
                <span
                  className="font-bold uppercase tracking-widest"
                  style={{ color: PROMPT_EVOLUTION[promptStageIdx].color }}
                >
                  {PROMPT_EVOLUTION[promptStageIdx].label}
                </span>
                <span className="rounded-full bg-white/10 px-3 py-0.5 font-semibold text-white">
                  Est. {PROMPT_EVOLUTION[promptStageIdx].score}
                </span>
              </div>
              <p className="font-mono text-sm leading-relaxed text-slate-100">
                {PROMPT_EVOLUTION[promptStageIdx].text}
              </p>
              <p className="text-xs text-[#00E5FF]">
                {PROMPT_EVOLUTION[promptStageIdx].note}
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 6. FINAL CTA & FOOTER */}
      <section className="py-24 bg-gradient-to-b from-[#070812] to-[#11142B] text-center px-5">
        <div className="max-w-2xl mx-auto space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#7C5CFF]/40 bg-[#7C5CFF]/15 px-3.5 py-1 text-xs font-semibold text-[#A89AE8]">
            <Layers className="w-3.5 h-3.5" />
            <span>Prompt Engineering • Validation • Cinematic Player • .PPTX</span>
          </div>
          <h2 className="font-display text-3xl sm:text-5xl font-bold leading-tight">
            Build presentations that look designed, not templated.
          </h2>
          <div className="pt-2 flex flex-wrap justify-center gap-4">
            <button
              onClick={() => navigate('/create')}
              className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-[#FF5E7E] to-[#7C5CFF] hover:brightness-110 px-7 py-3.5 text-sm font-semibold text-white shadow-xl cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>Start Creating Now</span>
            </button>
            <button
              onClick={() => navigate('/dashboard')}
              className="rounded-lg border border-white/20 bg-white/5 hover:bg-white/10 px-6 py-3.5 text-sm font-semibold text-white cursor-pointer"
            >
              Open Studio Dashboard
            </button>
          </div>
        </div>
      </section>

      <footer className="bg-[#070812] border-t border-white/10 py-10 text-xs text-slate-400">
        <div className="max-w-[1380px] mx-auto px-5 sm:px-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-center gap-3 text-center sm:text-left">
            <Logo light size="sm" />
            <span className="hidden sm:inline text-white/20">|</span>
            <span>SlideCraft AI — Presentation Prompt Optimisation Studio</span>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 text-center">
            <span className="font-semibold text-white">Made by Stuti Saxena</span>
            <span className="hidden sm:inline text-white/25">•</span>
            <span>ITM Skills University</span>
            <span className="hidden sm:inline text-white/25">•</span>
            <a
              href="mailto:2025.stutis@isu.ac.in"
              className="inline-flex items-center gap-1.5 text-[#00E5FF] hover:underline"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>2025.stutis@isu.ac.in</span>
            </a>
          </div>

          <div className="flex items-center gap-3">
            <a
              href="https://github.com/stutisaxena44"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub profile"
              title="GitHub — stutisaxena44"
              className="p-2 rounded-lg border border-white/15 bg-white/5 hover:border-[#00E5FF] hover:text-white transition-colors"
            >
              <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
                <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.57.1.78-.25.78-.55v-1.95c-3.2.7-3.87-1.54-3.87-1.54-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.23-1.28-5.23-5.68 0-1.25.45-2.28 1.19-3.08-.12-.29-.52-1.46.11-3.04 0 0 .97-.31 3.18 1.18a11.1 11.1 0 0 1 5.79 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.58.23 2.75.11 3.04.74.8 1.19 1.83 1.19 3.08 0 4.41-2.69 5.39-5.25 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.66.79.55A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z" />
              </svg>
            </a>

            <a
              href="https://www.linkedin.com/in/stuti-saxena44/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn profile"
              title="LinkedIn — stuti-saxena44"
              className="p-2 rounded-lg border border-white/15 bg-white/5 hover:border-[#00E5FF] hover:text-[#00E5FF] transition-colors"
            >
              <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
                <path d="M19 3A2 2 0 0 1 21 5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3H19M18.5 18.5V13.2A3.26 3.26 0 0 0 15.24 9.94C14.39 9.94 13.4 10.46 12.92 11.24V10.13H10.13V18.5H12.92V13.57C12.92 12.8 13.54 12.17 14.31 12.17A1.4 1.4 0 0 1 15.71 13.57V18.5H18.5M6.88 8.56A1.68 1.68 0 0 0 8.56 6.88C8.56 5.95 7.81 5.19 6.88 5.19A1.69 1.69 0 0 0 5.19 6.88C5.19 7.81 5.95 8.56 6.88 8.56M8.27 18.5V10.13H5.5V18.5H8.27Z" />
              </svg>
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
