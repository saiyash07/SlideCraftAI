import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Check,
  FlaskConical,
  Globe,
  GraduationCap,
  Languages,
  Layers,
  Microscope,
  Sparkles,
  UserCog,
  Users,
  Zap,
} from 'lucide-react';
import { api } from '../services/api';
import { useSlideCraftStore } from '../hooks/useSlideCraftStore';
import { useToast } from '../components/ToastProvider';
import { PRESENTATION_THEMES } from '../utils/themeRegistry';
import { SlideCanvas } from '../components/SlideCanvas';
import { GenerationOverlay } from '../components/GenerationOverlay';
import { LanguageAvatarCompanion } from '../components/LanguageAvatarCompanion';

const STEPS = [
  { num: 1, label: 'Topic & Context', color: '#00E5FF' },
  { num: 2, label: 'Audience', color: '#FF5E7E' },
  { num: 3, label: 'Depth & Language', color: '#7C5CFF' },
  { num: 4, label: '18 Themes', color: '#2AF598' },
  { num: 5, label: 'Create Deck', color: '#FFB84D' },
];

const TOPIC_SPARKS = [
  'Importance of Trees',
  'Artificial Intelligence in Healthcare',
  'Renewable Energy',
  'Digital Marketing Strategies',
  'Space Exploration',
];

const AUDIENCE_OPTIONS = [
  { id: 'Students', label: 'College Students', desc: 'Academic & structured learning', icon: GraduationCap, accent: '#00E5FF' },
  { id: 'Professionals', label: 'Professionals', desc: 'Industry & product teams', icon: Briefcase, accent: '#7C5CFF' },
  { id: 'Business audience', label: 'Business audience', desc: 'Executives, clients & leadership', icon: Users, accent: '#FF5E7E' },
  { id: 'General audience', label: 'General audience', desc: 'Clear public storytelling', icon: Globe, accent: '#2AF598' },
  { id: 'Researchers', label: 'Researchers', desc: 'Evidence & analytical rigor', icon: Microscope, accent: '#FFB84D' },
  { id: 'Custom', label: 'Custom audience', desc: 'Define your exact group', icon: UserCog, accent: '#A89AE8' },
];

const DEPTH_OPTIONS = [
  { id: 'Brief', label: 'Brief', hint: '2–3 punchy bullets' },
  { id: 'Moderate', label: 'Moderate', hint: 'Balanced depth & example' },
  { id: 'Detailed', label: 'Detailed', hint: '4–5 analytical points' },
  { id: 'Comprehensive', label: 'Comprehensive', hint: 'Exhaustive data & notes' },
];

const LANGUAGE_OPTIONS = [
  { id: 'English', label: 'English', native: 'EN' },
  { id: 'Hindi', label: 'Hindi', native: 'हिन्दी' },
  { id: 'Spanish', label: 'Spanish', native: 'Español' },
  { id: 'French', label: 'French', native: 'Français' },
];

const TONES = [
  { label: 'Professional', color: '#00E5FF' },
  { label: 'Educational', color: '#2AF598' },
  { label: 'Academic', color: '#A89AE8' },
  { label: 'Persuasive', color: '#FF5E7E' },
  { label: 'Creative', color: '#FFB84D' },
  { label: 'Informative', color: '#38BDF8' },
];

export function CreatePresentationPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { addToast } = useToast();
  const {
    preferences,
    user,
    effectiveDemoMode,
    forceDemoRequest,
    createOrSelectDraftProject,
    updateProject,
    logActivity,
  } = useSlideCraftStore();

  const prefill = location.state?.prefill || null;

  const [step, setStep] = useState(1);
  const [themeCategory, setThemeCategory] = useState('All');
  const [langChangedTick, setLangChangedTick] = useState(0);
  const [audiencePreset, setAudiencePreset] = useState(
    prefill?.audience ? 'Custom' : 'Students'
  );
  const [form, setForm] = useState({
    topic: prefill?.topic || '',
    additionalInfo: prefill?.additionalInfo || prefill?.additionalInstructions || '',
    audience: prefill?.audience || 'College Students',
    slideCount: prefill?.slideCount || preferences.defaultSlideCount || 8,
    durationMinutes: prefill?.durationMinutes || 10,
    depth: prefill?.depth || preferences.defaultDepth || 'Detailed',
    language: prefill?.language || user?.preferredLanguage || preferences.defaultLanguage || 'English',
    objective: prefill?.objective || '',
    tone: prefill?.tone || preferences.defaultTone || 'Professional',
    theme: prefill?.theme || user?.defaultTheme || preferences.defaultTheme || 'editorial',
  });
  const [errors, setErrors] = useState({});
  const [generating, setGenerating] = useState(false);
  const [genStageIdx, setGenStageIdx] = useState(0);

  const setField = (key, val) => {
    setForm((prev) => ({ ...prev, [key]: val }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  useEffect(() => {
    if (!generating) {
      setGenStageIdx(0);
      return;
    }
    const timer = setInterval(() => {
      setGenStageIdx((prev) => (prev < 3 ? prev + 1 : prev));
    }, 1100);
    return () => clearInterval(timer);
  }, [generating]);

  const validateStep = (s) => {
    const nextErrors = {};
    if (s === 1 && (!form.topic || form.topic.trim().length < 2)) {
      nextErrors.topic = 'Enter a presentation topic (at least 2 characters).';
    }
    if (s === 2 && (!form.audience || form.audience.trim().length < 2)) {
      nextErrors.audience = 'Enter a target audience.';
    }
    if (s === 3) {
      const sc = Number(form.slideCount);
      if (!Number.isInteger(sc) || sc < 3 || sc > 25) {
        nextErrors.slideCount = 'Choose between 3 and 25 slides.';
      }
      const dm = Number(form.durationMinutes);
      if (!Number.isFinite(dm) || dm < 2 || dm > 180) {
        nextErrors.durationMinutes = 'Choose 2 to 180 minutes.';
      }
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(step)) {
      setStep((s) => Math.min(5, s + 1));
    }
  };

  const buildPayloadRequirements = () => ({
    topic: form.topic.trim(),
    additionalInfo: form.additionalInfo.trim(),
    additionalInstructions: form.additionalInfo.trim(),
    audience: form.audience.trim(),
    slideCount: Number(form.slideCount),
    durationMinutes: Number(form.durationMinutes),
    depth: form.depth,
    language: form.language,
    objective: form.objective.trim(),
    tone: form.tone,
    theme: form.theme,
  });

  const handleQuickGenerate = async () => {
    if (!validateStep(1) || !validateStep(2) || !validateStep(3)) return;
    const reqPayload = buildPayloadRequirements();
    const project = createOrSelectDraftProject(reqPayload);

    setGenerating(true);
    try {
      const result = await api.generateFullPipeline(reqPayload, forceDemoRequest);
      setGenStageIdx(3);
      updateProject(project.id, {
        brief: result.brief,
        prompts: result.prompts,
        presentation: {
          ...result.presentation,
          theme: form.theme,
        },
        validation: result.validation,
        approved: true,
        status: 'Ready',
      });
      logActivity(
        'Generated complete presentation',
        `${result.presentation.slides.length} slides in ${form.language}`,
        'AI Studio'
      );
      addToast(`Created "${form.topic}" (${form.language}, ${form.depth})!`, 'success');
      navigate('/editor');
    } catch (err) {
      addToast(err.message || 'Presentation generation failed.', 'error');
    } finally {
      setGenerating(false);
    }
  };

  const handleOpenPromptLab = async () => {
    if (!validateStep(1) || !validateStep(2) || !validateStep(3)) return;
    const reqPayload = buildPayloadRequirements();
    const project = createOrSelectDraftProject(reqPayload);
    setGenerating(true);
    try {
      const res = await api.analyseRequirements(reqPayload, forceDemoRequest);
      updateProject(project.id, { brief: res.brief, status: 'Brief Analysed' });
      navigate('/prompt-lab');
    } catch (err) {
      addToast(err.message || 'Analysis failed.', 'error');
    } finally {
      setGenerating(false);
    }
  };

  const themeCategories = ['All', ...new Set(PRESENTATION_THEMES.map((t) => t.category))];
  const visibleThemes =
    themeCategory === 'All'
      ? PRESENTATION_THEMES
      : PRESENTATION_THEMES.filter((t) => t.category === themeCategory);

  const pace = (Number(form.durationMinutes) / Math.max(1, Number(form.slideCount))).toFixed(1);

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-12">
      <GenerationOverlay
        open={generating}
        currentStageIndex={genStageIdx}
        topic={form.topic}
        language={form.language}
        slideCount={form.slideCount}
        isDemo={effectiveDemoMode}
        themeId={form.theme}
      />

      {/* Stepper Bar */}
      <div className="rounded-2xl bg-[#090B16] text-white p-5 border border-white/10 shadow-lg space-y-4">
        <div className="flex items-center justify-between text-xs">
          <span className="inline-flex items-center gap-1.5 font-bold uppercase tracking-[0.16em] text-[#00E5FF]">
            <Zap className="w-3.5 h-3.5" />
            <span>SlideCraft Studio Builder • Step {step} of 5</span>
          </span>
          <span className="text-slate-300 font-medium">{STEPS[step - 1].label}</span>
        </div>

        <div className="grid grid-cols-5 gap-2.5">
          {STEPS.map((s) => {
            const active = s.num === step;
            const done = s.num < step;
            return (
              <button
                key={s.num}
                type="button"
                onClick={() => s.num < step && setStep(s.num)}
                className={`text-left space-y-1.5 ${s.num < step ? 'cursor-pointer' : 'cursor-default'}`}
              >
                <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full transition-all duration-300"
                    style={{
                      width: done || active ? '100%' : '0%',
                      background: active
                        ? `linear-gradient(90deg, ${s.color}, #7C5CFF)`
                        : done
                        ? '#2AF598'
                        : 'transparent',
                    }}
                  />
                </div>
                <span
                  className={`hidden sm:block text-[11px] font-semibold ${
                    active ? 'text-white' : done ? 'text-[#2AF598]' : 'text-slate-500'
                  }`}
                >
                  0{s.num} {s.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Dark Interactive Studio Container */}
      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.22 }}
          className="relative overflow-hidden rounded-2xl border border-[#24284A] bg-[#0D1022] text-white p-6 sm:p-10 shadow-2xl"
        >
          {/* STEP 1 — TOPIC & ADDITIONAL CONTEXT */}
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#00E5FF]">
                  Step 01 — Presentation Topic & Information
                </span>
                <h1 className="font-display text-3xl sm:text-4xl font-bold mt-1">
                  What is your presentation about?
                </h1>
                <p className="text-sm text-slate-300 mt-1">
                  SlideCraft researches your topic and integrates your specific notes across every slide.
                </p>
              </div>

              <div>
                <input
                  type="text"
                  maxLength={180}
                  value={form.topic}
                  onChange={(e) => setField('topic', e.target.value)}
                  placeholder="e.g., Importance of Trees"
                  autoFocus
                  className="w-full border-b-2 border-white/20 focus:border-[#00E5FF] bg-transparent py-3.5 font-display text-2xl sm:text-3xl text-white placeholder:text-slate-500 outline-none"
                />
                {errors.topic && <p className="text-xs text-[#FF5E7E] mt-1">{errors.topic}</p>}
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-200">
                  Additional topic information, key data points, or focus areas (optional)
                </label>
                <textarea
                  rows={3}
                  maxLength={1500}
                  value={form.additionalInfo}
                  onChange={(e) => setField('additionalInfo', e.target.value)}
                  placeholder="Paste statistics, subtopics, case studies, or specific points you want covered on the slides..."
                  className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-slate-500 outline-none focus:border-[#00E5FF]"
                />
              </div>

              <div className="space-y-2">
                <p className="text-[11px] uppercase tracking-[0.16em] text-slate-400 font-semibold">
                  Sample presentation sparks:
                </p>
                <div className="flex flex-wrap gap-2">
                  {TOPIC_SPARKS.map((spark) => (
                    <button
                      key={spark}
                      type="button"
                      onClick={() => setField('topic', spark)}
                      className="rounded-full border border-white/15 bg-white/5 hover:border-[#00E5FF] hover:bg-[#00E5FF]/15 px-3.5 py-1.5 text-xs font-medium text-slate-200 transition-all cursor-pointer"
                    >
                      + {spark}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 2 — TARGET AUDIENCE */}
          {step === 2 && (
            <div className="space-y-6">
              <div>
                <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#FF5E7E]">
                  Step 02 — Target Audience
                </span>
                <h2 className="font-display text-2xl sm:text-3xl font-bold mt-1">
                  Who is this presentation designed for?
                </h2>
              </div>

              <div className="grid sm:grid-cols-3 gap-3.5">
                {AUDIENCE_OPTIONS.map(({ id, label, desc, icon: Icon, accent }) => {
                  const selected = audiencePreset === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => {
                        setAudiencePreset(id);
                        if (id !== 'Custom') setField('audience', label);
                      }}
                      className={`text-left rounded-xl border p-4 transition-all cursor-pointer ${
                        selected ? 'bg-white/12 text-white shadow-lg' : 'bg-white/5 border-white/12 text-slate-200 hover:border-white/30'
                      }`}
                      style={selected ? { borderColor: accent } : undefined}
                    >
                      <div
                        className="w-8 h-8 rounded-lg flex items-center justify-center mb-2.5"
                        style={{ backgroundColor: `${accent}22`, color: accent }}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <p className="text-sm font-bold">{label}</p>
                      <p className="text-xs text-slate-400 mt-0.5">{desc}</p>
                    </button>
                  );
                })}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Refine audience label
                </label>
                <input
                  type="text"
                  value={form.audience}
                  onChange={(e) => {
                    setAudiencePreset('Custom');
                    setField('audience', e.target.value);
                  }}
                  className="w-full rounded-lg border border-white/15 bg-white/5 px-4 py-2.5 text-sm text-white outline-none focus:border-[#FF5E7E]"
                />
                {errors.audience && <p className="text-xs text-[#FF5E7E] mt-1">{errors.audience}</p>}
              </div>
            </div>
          )}

          {/* STEP 3 — SLIDES, DURATION, CONTENT DEPTH + LANGUAGE (SIDE BY SIDE) + AVATAR */}
          {step === 3 && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#7C5CFF]">
                    Step 03 — Depth, Language & Scope
                  </span>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold mt-1">
                    Configure slide count, depth & language.
                  </h2>
                </div>
                <span className="rounded-full border border-[#00E5FF]/40 bg-[#00E5FF]/10 px-3 py-1 text-xs font-semibold text-[#00E5FF]">
                  Pacing: ~{pace} min / slide
                </span>
              </div>

              {/* Slide Count & Duration */}
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="rounded-xl border border-white/12 bg-white/5 p-4 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-200">Number of slides</span>
                    <span className="font-display text-lg font-bold text-[#00E5FF]">
                      {form.slideCount} slides
                    </span>
                  </div>
                  <input
                    type="range"
                    min={3}
                    max={25}
                    value={form.slideCount}
                    onChange={(e) => setField('slideCount', Number(e.target.value))}
                    className="w-full accent-[#00E5FF] cursor-pointer"
                  />
                </div>

                <div className="rounded-xl border border-white/12 bg-white/5 p-4 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-200">Duration</span>
                    <span className="font-display text-lg font-bold text-[#FF5E7E]">
                      {form.durationMinutes} min
                    </span>
                  </div>
                  <input
                    type="range"
                    min={2}
                    max={60}
                    value={Math.min(60, Number(form.durationMinutes) || 10)}
                    onChange={(e) => setField('durationMinutes', Number(e.target.value))}
                    className="w-full accent-[#FF5E7E] cursor-pointer"
                  />
                </div>
              </div>

              {/* CONTENT DEPTH DIRECTLY NEXT TO LANGUAGE SELECTOR */}
              <div className="grid md:grid-cols-2 gap-4 items-start">
                <div className="rounded-xl border border-white/15 bg-white/5 p-4 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#2AF598]">
                    <Layers className="w-3.5 h-3.5" />
                    <span>Content Depth</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {DEPTH_OPTIONS.map((d) => {
                      const active = form.depth === d.id;
                      return (
                        <button
                          key={d.id}
                          type="button"
                          onClick={() => setField('depth', d.id)}
                          className={`rounded-lg border px-3 py-2 text-left transition-all cursor-pointer ${
                            active
                              ? 'border-[#2AF598] bg-[#2AF598]/15 text-white'
                              : 'border-white/12 bg-white/5 text-slate-300 hover:border-white/30'
                          }`}
                        >
                          <p className="text-xs font-bold">{d.label}</p>
                          <p className="text-[10px] text-slate-400">{d.hint}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="rounded-xl border border-white/15 bg-white/5 p-4 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#00E5FF]">
                    <Languages className="w-3.5 h-3.5" />
                    <span>Presentation Language</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {LANGUAGE_OPTIONS.map((lang) => {
                      const active = form.language === lang.id;
                      return (
                        <button
                          key={lang.id}
                          type="button"
                          onClick={() => {
                            setField('language', lang.id);
                            setLangChangedTick((t) => t + 1);
                          }}
                          className={`rounded-lg border px-3 py-2 text-left transition-all cursor-pointer ${
                            active
                              ? 'border-[#00E5FF] bg-[#00E5FF]/15 text-white'
                              : 'border-white/12 bg-white/5 text-slate-300 hover:border-white/30'
                          }`}
                        >
                          <p className="text-xs font-bold">{lang.label}</p>
                          <p className="text-[10px] text-slate-400">{lang.native}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Animated Avatar Companion sliding in on Language Selection */}
              <div className="flex justify-end">
                <LanguageAvatarCompanion
                  language={form.language}
                  avatarId={user?.avatarId || preferences.avatarId}
                  customAvatarUrl={user?.customAvatarUrl || preferences.customAvatarUrl}
                  triggerKey={langChangedTick}
                />
              </div>

              {/* Optional Objective & Tone */}
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Presentation tone
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {TONES.map((t) => {
                      const active = form.tone === t.label;
                      return (
                        <button
                          key={t.label}
                          type="button"
                          onClick={() => setField('tone', t.label)}
                          className={`rounded-full px-3 py-1 text-xs font-semibold border cursor-pointer ${
                            active ? 'text-[#090B16] border-transparent' : 'bg-white/5 text-slate-300 border-white/15'
                          }`}
                          style={active ? { backgroundColor: t.color } : undefined}
                        >
                          {t.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Specific goal / takeaway (optional)
                  </label>
                  <input
                    type="text"
                    value={form.objective}
                    onChange={(e) => setField('objective', e.target.value)}
                    placeholder="Auto-derived from your topic if left blank"
                    className="w-full rounded-lg border border-white/15 bg-white/5 px-3.5 py-2 text-xs text-white placeholder:text-slate-500 outline-none focus:border-[#7C5CFF]"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 4 — 12 CREATIVE THEMES */}
          {step === 4 && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#2AF598]">
                    Step 04 — {PRESENTATION_THEMES.length} Creative Themes
                  </span>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold mt-1">
                    Pick your visual design direction.
                  </h2>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {themeCategories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setThemeCategory(cat)}
                      className={`rounded-full px-3 py-1 text-xs font-semibold cursor-pointer ${
                        themeCategory === cat
                          ? 'bg-[#2AF598] text-[#090B16]'
                          : 'bg-white/10 text-slate-300 hover:bg-white/20'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 max-h-[56vh] overflow-y-auto pr-1">
                {visibleThemes.map((t) => {
                  const selected = form.theme === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setField('theme', t.id)}
                      className={`text-left rounded-xl border-2 p-3 transition-all cursor-pointer ${
                        selected
                          ? 'border-[#2AF598] bg-white/10 shadow-lg'
                          : 'border-white/10 bg-white/5 hover:border-white/30'
                      }`}
                    >
                      <div className="rounded-lg overflow-hidden border border-black/20 pointer-events-none">
                        <SlideCanvas
                          slide={{
                            title: form.topic || 'Sample Presentation',
                            layout: 'cover',
                            mainContent: t.tagline,
                            bulletPoints: ['Topic-matched imagery', 'Native diagrams & charts'],
                          }}
                          index={0}
                          totalSlides={Number(form.slideCount) || 8}
                          topic={form.topic || 'Studio Preview'}
                          themeId={t.id}
                          compact
                        />
                      </div>
                      <div className="mt-2.5 flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-white truncate">{t.name}</p>
                          <p className="text-[11px] text-slate-400 truncate">{t.category}</p>
                        </div>
                        {selected && (
                          <span className="w-6 h-6 rounded-full bg-[#2AF598] text-[#090B16] flex items-center justify-center shrink-0">
                            <Check className="w-3.5 h-3.5" />
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 5 — LAUNCH SUMMARY */}
          {step === 5 && (
            <div className="space-y-6">
              <div>
                <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#FFB84D]">
                  Step 05 — Ready to Create
                </span>
                <h2 className="font-display text-2xl sm:text-3xl font-bold mt-1">
                  Review & Launch AI Presentation Studio
                </h2>
              </div>

              <div className="grid sm:grid-cols-3 gap-3 rounded-xl border border-white/15 bg-white/5 p-5 text-xs">
                <div>
                  <span className="text-slate-400">Topic</span>
                  <p className="font-bold text-white mt-0.5 text-sm">{form.topic}</p>
                </div>
                <div>
                  <span className="text-slate-400">Audience & Pacing</span>
                  <p className="font-bold text-white mt-0.5">
                    {form.audience} • {form.slideCount} slides ({form.durationMinutes} min)
                  </p>
                </div>
                <div>
                  <span className="text-slate-400">Depth & Language</span>
                  <p className="font-bold text-[#00E5FF] mt-0.5">
                    {form.depth} • {form.language}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleQuickGenerate}
                  disabled={generating}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#FF705B] to-[#7C5CFF] hover:brightness-110 px-6 py-3.5 text-sm font-bold text-white shadow-xl cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Generate Complete Presentation</span>
                </button>
                <button
                  type="button"
                  onClick={handleOpenPromptLab}
                  disabled={generating}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 hover:bg-white/10 px-5 py-3.5 text-sm font-semibold text-white cursor-pointer"
                >
                  <FlaskConical className="w-4 h-4 text-[#00E5FF]" />
                  <span>Open in Prompt Lab First</span>
                </button>
              </div>
            </div>
          )}

          {/* STEP NAVIGATION FOOTER */}
          <div className="mt-8 pt-6 border-t border-white/10 flex items-center justify-between">
            <button
              type="button"
              onClick={() => setStep((s) => Math.max(1, s - 1))}
              disabled={step === 1}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white disabled:opacity-40 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Previous</span>
            </button>

            {step < 5 && (
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#00E5FF] hover:brightness-110 px-5 py-2 text-xs font-bold text-[#090B16] cursor-pointer"
              >
                <span>Continue</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
