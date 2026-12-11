import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  BarChart3,
  Check,
  Copy,
  Edit3,
  FlaskConical,
  History,
  Info,
  Layers,
  Loader2,
  Plus,
  RefreshCw,
  Sparkles,
  Wand2,
  Zap,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { api } from '../services/api';
import { useSlideCraftStore } from '../hooks/useSlideCraftStore';
import { useToast } from '../components/ToastProvider';
import { GenerationOverlay } from '../components/GenerationOverlay';

const CRITERIA_LIST = [
  { key: 'clarity', label: 'Clarity', desc: 'Clear role, goal, and clean instructions.', color: '#00E5FF' },
  { key: 'specificity', label: 'Specificity', desc: 'Exact slide count, pacing, and bullet limits.', color: '#7C5CFF' },
  { key: 'audienceRelevance', label: 'Audience Fit', desc: 'Vocabulary and examples matched to listeners.', color: '#EC4899' },
  { key: 'logicalOrganisation', label: 'Story Flow', desc: 'Each slide covers a distinct, ordered idea.', color: '#2AF598' },
  { key: 'contentCompleteness', label: 'Visuals & Notes', desc: 'Includes diagrams, photos, and speaker notes.', color: '#F59E0B' },
  { key: 'repetitionControl', label: 'No Repetition', desc: 'Prevents duplicate slides or filler text.', color: '#38BDF8' },
];

function LoopingPromptTypewriter({ text = '', accent = '#00E5FF' }) {
  const snippet = String(text || '').slice(0, 220);
  const [count, setCount] = useState(0);

  useEffect(() => {
    setCount(0);
    if (!snippet) return undefined;
    let pause = 0;
    const id = setInterval(() => {
      setCount((prev) => {
        if (prev >= snippet.length) {
          pause += 1;
          if (pause >= 26) {
            pause = 0;
            return 0;
          }
          return prev;
        }
        return prev + 1;
      });
    }, 45);
    return () => clearInterval(id);
  }, [snippet]);

  if (!snippet) {
    return (
      <span className="text-slate-400 italic">
        Click “Evolve all 3 stages” to watch your prompt transform step by step...
      </span>
    );
  }

  return (
    <span className="font-mono text-xs sm:text-sm leading-relaxed text-slate-100">
      {snippet.slice(0, count)}
      <span
        className="inline-block w-2 h-4 ml-0.5 align-middle animate-pulse"
        style={{ backgroundColor: accent }}
      />
      {snippet.length >= 220 && count >= snippet.length ? '…' : ''}
    </span>
  );
}

export function PromptLabPage() {
  const navigate = useNavigate();
  const { addToast } = useToast();
  const {
    projects,
    activeProject,
    setActiveProjectId,
    effectiveDemoMode,
    forceDemoRequest,
    updateProject,
    logActivity,
  } = useSlideCraftStore();

  const [selectedStage, setSelectedStage] = useState('v3');
  const [compareOpen, setCompareOpen] = useState(true);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [editingKey, setEditingKey] = useState(null);
  const [loadingAction, setLoadingAction] = useState(null);
  const [genStageIdx, setGenStageIdx] = useState(0);
  const [copiedKey, setCopiedKey] = useState(null);
  const [showRubric, setShowRubric] = useState(false);

  const prompts = activeProject?.prompts || { v1: null, v2: null, v3: null };

  useEffect(() => {
    if (prompts.v3) setSelectedStage('v3');
    else if (prompts.v2) setSelectedStage('v2');
    else setSelectedStage('v1');
  }, [activeProject?.id]);

  if (!activeProject) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl border border-dashed border-[#D3CCBE] bg-white p-14 text-center max-w-xl mx-auto mt-10 space-y-4 shadow-sm"
      >
        <motion.div
          animate={{ y: [0, -6, 0] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#7C5CFF] to-[#FF5E7E] flex items-center justify-center mx-auto text-white shadow-lg"
        >
          <FlaskConical className="w-7 h-7" />
        </motion.div>
        <h2 className="font-display text-2xl font-bold text-[#151629]">
          No Active Brief in Prompt Laboratory
        </h2>
        <p className="text-sm text-[#6E6D7A]">
          Start with a presentation topic first, then watch Prompt Lab refine your prompt across three easy-to-understand stages.
        </p>
        <button
          onClick={() => navigate('/create')}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#7C5CFF] to-[#FF5E7E] px-6 py-3 text-sm font-semibold text-white shadow-lg cursor-pointer hover:brightness-110"
        >
          <Plus className="w-4 h-4" />
          <span>Create presentation</span>
        </button>
      </motion.div>
    );
  }

  const runStage = async (stageNum) => {
    setLoadingAction(stageNum);
    try {
      if (stageNum === 1) {
        const res = await api.generatePrompt(
          activeProject.requirements,
          activeProject.brief,
          forceDemoRequest
        );
        updateProject(activeProject.id, (p) => ({
          prompts: { ...p.prompts, v1: res.promptData },
        }));
        setSelectedStage('v1');
        logActivity('Generated 01 Initial prompt', activeProject.title, 'Prompt Lab');
        addToast('Stage 01 Initial prompt generated.', 'success');
      } else if (stageNum === 2) {
        const res = await api.improvePrompt(
          activeProject.requirements,
          activeProject.brief,
          prompts.v1.prompt,
          2,
          forceDemoRequest
        );
        updateProject(activeProject.id, (p) => ({
          prompts: { ...p.prompts, v2: res.promptData },
        }));
        setSelectedStage('v2');
        logActivity('Refined to 02 Refined prompt', activeProject.title, 'Prompt Lab');
        addToast('Stage 02 Refined prompt ready.', 'success');
      } else {
        const base = prompts.v2?.prompt || prompts.v1?.prompt;
        const res = await api.improvePrompt(
          activeProject.requirements,
          activeProject.brief,
          base,
          3,
          forceDemoRequest
        );
        updateProject(activeProject.id, (p) => ({
          prompts: { ...p.prompts, v3: res.promptData },
          status: 'Prompts Optimised',
        }));
        setSelectedStage('v3');
        logActivity('Optimised to 03 Optimised prompt', activeProject.title, 'Prompt Lab');
        addToast('Stage 03 Optimised prompt ready.', 'success');
      }
    } catch (err) {
      addToast(err.message || 'Prompt refinement failed.', 'error');
    } finally {
      setLoadingAction(null);
    }
  };

  const runAllStages = async () => {
    setLoadingAction('all');
    try {
      const r1 = await api.generatePrompt(
        activeProject.requirements,
        activeProject.brief,
        forceDemoRequest
      );
      const r2 = await api.improvePrompt(
        activeProject.requirements,
        activeProject.brief,
        r1.promptData.prompt,
        2,
        forceDemoRequest
      );
      const r3 = await api.improvePrompt(
        activeProject.requirements,
        activeProject.brief,
        r2.promptData.prompt,
        3,
        forceDemoRequest
      );
      updateProject(activeProject.id, {
        prompts: { v1: r1.promptData, v2: r2.promptData, v3: r3.promptData },
        status: 'Prompts Optimised',
      });
      setSelectedStage('v3');
      setCompareOpen(true);
      logActivity('Completed 3-stage prompt evolution', activeProject.title, 'Prompt Lab');
      addToast('All three prompt stages evolved!', 'success');
    } catch (err) {
      addToast(err.message || 'Failed to evolve prompts.', 'error');
    } finally {
      setLoadingAction(null);
    }
  };

  const handleSaveEdit = async (key) => {
    setEditingKey(null);
    const target = prompts[key];
    if (!target) return;
    try {
      const res = await api.scorePrompt(target.prompt, activeProject.requirements);
      updateProject(activeProject.id, (p) => ({
        prompts: {
          ...p.prompts,
          [key]: { ...p.prompts[key], scores: res.scores },
        },
      }));
      addToast('Prompt updated and scores recalculated.', 'success');
    } catch {
      addToast('Prompt updated.', 'info');
    }
  };

  const handleCopy = async (key, text) => {
    await navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1600);
    addToast('Prompt copied.', 'success');
  };

  const handleGenerateSlides = async () => {
    const finalPrompt = prompts.v3?.prompt || prompts.v2?.prompt || prompts.v1?.prompt;
    if (!finalPrompt) return;
    setLoadingAction('generate');
    setGenStageIdx(1);
    try {
      const res = await api.generatePresentation(
        activeProject.requirements,
        finalPrompt,
        forceDemoRequest
      );
      setGenStageIdx(3);
      updateProject(activeProject.id, {
        presentation: res.presentation,
        validation: res.validation,
        approved: true,
        approvedAt: new Date().toISOString(),
        status: 'Slides Generated',
      });
      logActivity(
        'Generated deck from Optimised prompt',
        `${res.presentation.slides.length} slides`,
        'Generation'
      );
      addToast('Presentation generated!', 'success');
      navigate('/editor');
    } catch (err) {
      addToast(err.message || 'Generation failed.', 'error');
    } finally {
      setLoadingAction(null);
    }
  };

  const stagesMeta = [
    {
      key: 'v1',
      num: 1,
      code: '01 — RAW IDEA',
      subtitle: 'Basic Starting Prompt',
      simpleDesc: 'Captures your topic and slide count, like a rough first draft.',
      accent: '#94A3B8',
      gradient: 'from-slate-600/25 to-slate-800/30',
      icon: Zap,
    },
    {
      key: 'v2',
      num: 2,
      code: '02 — STRUCTURED BRAIN',
      subtitle: 'Role, Audience & Flow',
      simpleDesc: 'Adds expert persona, audience tone, and stops slides from repeating.',
      accent: '#00E5FF',
      gradient: 'from-[#00E5FF]/20 to-[#7C5CFF]/25',
      icon: Layers,
    },
    {
      key: 'v3',
      num: 3,
      code: '03 — SLIDE ARCHITECT',
      subtitle: 'Full Visuals, Charts & Notes',
      simpleDesc: 'Locks in diagrams, graphs, topic photos, and presenter scripts.',
      accent: '#FF5E7E',
      gradient: 'from-[#7C5CFF]/25 to-[#FF5E7E]/25',
      icon: Sparkles,
    },
  ];

  const activeData = prompts[selectedStage];
  const activeMeta = stagesMeta.find((s) => s.key === selectedStage) || stagesMeta[2];
  const chartData = CRITERIA_LIST.map((c) => ({
    criterion: c.label,
    '01 Raw': prompts.v1?.scores?.[c.key] || 0,
    '02 Structured': prompts.v2?.scores?.[c.key] || 0,
    '03 Optimised': prompts.v3?.scores?.[c.key] || 0,
  }));

  const savedWithPrompts = projects.filter((p) => p.prompts?.v1 || p.prompts?.v3);

  return (
    <div className="space-y-8 pb-12">
      <GenerationOverlay
        open={loadingAction === 'generate'}
        currentStageIndex={genStageIdx}
        topic={activeProject.title}
        language={activeProject.requirements?.language}
        slideCount={activeProject.requirements?.slideCount}
        isDemo={effectiveDemoMode}
        themeId={activeProject.requirements?.theme}
      />

      {/* CREATIVE ANIMATED HERO HEADER WITH LIVE TYPING STREAM */}
      <div className="relative overflow-hidden rounded-2xl bg-[#090B16] text-white p-6 sm:p-8 border border-white/10 shadow-xl space-y-6">
        <motion.div
          animate={{ x: [0, 18, -10, 0], y: [0, -14, 10, 0] }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute -top-16 -right-12 w-72 h-72 rounded-full bg-[#7C5CFF]/25 blur-[90px]"
        />
        <motion.div
          animate={{ x: [0, -14, 12, 0], y: [0, 14, -10, 0] }}
          transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute -bottom-20 left-10 w-64 h-64 rounded-full bg-[#00E5FF]/20 blur-[90px]"
        />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#00E5FF]/35 bg-[#00E5FF]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-[#00E5FF]">
              <FlaskConical className="w-3.5 h-3.5" />
              <span>Interactive Prompt Evolution Lab</span>
            </span>
            <h1 className="font-display text-3xl sm:text-4xl font-bold leading-tight">
              Watch how AI turns a simple idea into a{' '}
              <span className="bg-gradient-to-r from-[#00E5FF] via-[#C084FC] to-[#FF5E7E] bg-clip-text text-transparent">
                high-craft deck prompt
              </span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-300">
              Topic: <strong className="text-white">{activeProject.title}</strong> •{' '}
              {activeProject.requirements.slideCount} slides •{' '}
              {activeProject.requirements.language || 'English'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              onClick={() => setHistoryOpen((o) => !o)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 px-3.5 py-2.5 text-xs font-medium text-white cursor-pointer"
            >
              <History className="w-3.5 h-3.5 text-[#A89AE8]" />
              <span>Saved ({savedWithPrompts.length})</span>
            </button>

            <button
              onClick={runAllStages}
              disabled={loadingAction !== null}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#00E5FF]/40 bg-[#00E5FF]/15 hover:bg-[#00E5FF]/25 px-4 py-2.5 text-xs font-bold text-[#00E5FF] cursor-pointer"
            >
              {loadingAction === 'all' ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Wand2 className="w-3.5 h-3.5" />
              )}
              <span>Evolve All 3 Stages</span>
            </button>

            <button
              onClick={handleGenerateSlides}
              disabled={!prompts.v3 || loadingAction !== null}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#FF5E7E] via-[#A855F7] to-[#7C5CFF] hover:brightness-110 disabled:opacity-40 px-5 py-2.5 text-xs font-bold text-white shadow-lg cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Create Presentation</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Live Continuous Typing Stream Preview */}
        <div className="relative z-10 rounded-xl border border-white/15 bg-[#060813]/90 p-4 sm:p-5 space-y-2">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-bold uppercase tracking-wider flex items-center gap-2" style={{ color: activeMeta.accent }}>
              <span className="w-2 h-2 rounded-full animate-ping" style={{ backgroundColor: activeMeta.accent }} />
              Live Prompt Preview — {activeMeta.code}
            </span>
            {activeData?.scores?.overall && (
              <span className="rounded-full bg-white/10 px-2.5 py-0.5 font-semibold text-white">
                Quality Score: {activeData.scores.overall}/100
              </span>
            )}
          </div>
          <div className="min-h-[48px]">
            <LoopingPromptTypewriter text={activeData?.prompt || ''} accent={activeMeta.accent} />
          </div>
        </div>
      </div>

      {/* Saved Prompts Drawer */}
      <AnimatePresence>
        {historyOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="rounded-xl border border-[#E5E0D5] bg-white p-4 grid sm:grid-cols-3 gap-3">
              {savedWithPrompts.map((p) => (
                <button
                  key={p.id}
                  onClick={() => {
                    setActiveProjectId(p.id);
                    setHistoryOpen(false);
                  }}
                  className={`text-left rounded-lg border p-3 text-xs cursor-pointer transition-colors ${
                    p.id === activeProject.id
                      ? 'border-[#7C5CFF] bg-[#FAF8F4]'
                      : 'border-[#E5E0D5] hover:border-[#151629]'
                  }`}
                >
                  <p className="font-bold text-[#151629] truncate">{p.title}</p>
                  <p className="text-[11px] text-[#6E6D7A] mt-0.5">
                    Score: {p.prompts?.v3?.scores?.overall || '—'}/100
                  </p>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* FLOATING 3-STAGE CARDS */}
      <div className="grid lg:grid-cols-3 gap-5 items-stretch">
        {stagesMeta.map((st, idx) => {
          const item = prompts[st.key];
          const isSelected = selectedStage === st.key;
          const prevReady = st.num === 1 || Boolean(prompts[`v${st.num - 1}`]);
          const Icon = st.icon;

          return (
            <motion.div
              key={st.key}
              animate={{ y: isSelected ? -4 : 0 }}
              whileHover={{ y: -5 }}
              transition={{ type: 'spring', stiffness: 260, damping: 20 }}
              onClick={() => setSelectedStage(st.key)}
              className={`relative rounded-2xl border-2 p-5 flex flex-col justify-between cursor-pointer transition-all overflow-hidden ${
                isSelected
                  ? 'border-[#7C5CFF] bg-[#0F1326] text-white shadow-2xl shadow-[#7C5CFF]/20'
                  : 'border-[#E5E0D5] bg-white text-[#25252C] hover:border-[#7C5CFF]/60'
              }`}
            >
              <div className="space-y-3 relative z-10">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <motion.div
                      animate={isSelected ? { rotate: [0, 8, -8, 0] } : undefined}
                      transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                      className="w-8 h-8 rounded-lg flex items-center justify-center"
                      style={{ backgroundColor: `${st.accent}22`, color: st.accent }}
                    >
                      <Icon className="w-4 h-4" />
                    </motion.div>
                    <span
                      className="text-[11px] font-bold tracking-[0.12em]"
                      style={{ color: isSelected ? st.accent : '#5B21B6' }}
                    >
                      {st.code}
                    </span>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      item
                        ? isSelected
                          ? 'bg-emerald-400/20 text-emerald-300'
                          : 'bg-emerald-50 text-emerald-700'
                        : isSelected
                        ? 'bg-white/10 text-white/60'
                        : 'bg-[#F6F3EC] text-[#6E6D7A]'
                    }`}
                  >
                    {item ? `${item.scores?.overall || 0}/100` : 'Ready'}
                  </span>
                </div>

                <div>
                  <h3 className="font-display text-lg font-bold">{st.subtitle}</h3>
                  <p className={`text-xs mt-1 leading-relaxed ${isSelected ? 'text-slate-300' : 'text-[#6E6D7A]'}`}>
                    {st.simpleDesc}
                  </p>
                </div>
              </div>

              <div
                className={`mt-5 pt-3 border-t flex items-center justify-between gap-2 relative z-10 ${
                  isSelected ? 'border-white/15' : 'border-[#F2EFE8]'
                }`}
                onClick={(e) => e.stopPropagation()}
              >
                {!item ? (
                  <button
                    onClick={() => runStage(st.num)}
                    disabled={!prevReady || loadingAction !== null}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#7C5CFF] to-[#FF5E7E] disabled:opacity-40 px-3.5 py-1.5 text-xs font-semibold text-white cursor-pointer"
                  >
                    {loadingAction === st.num && <Loader2 className="w-3 h-3 animate-spin" />}
                    <span>Generate Stage {st.num}</span>
                  </button>
                ) : (
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => handleCopy(st.key, item.prompt)}
                      className={`inline-flex items-center gap-1 text-xs font-semibold cursor-pointer ${
                        isSelected ? 'text-white/85 hover:text-white' : 'text-[#25252C]'
                      }`}
                    >
                      {copiedKey === st.key ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>Copy</span>
                    </button>
                    <button
                      onClick={() => {
                        setSelectedStage(st.key);
                        setEditingKey(st.key);
                      }}
                      className={`inline-flex items-center gap-1 text-xs font-semibold cursor-pointer ${
                        isSelected ? 'text-white/85 hover:text-white' : 'text-[#25252C]'
                      }`}
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                  </div>
                )}

                {idx < 2 && item && !prompts[`v${st.num + 1}`] && (
                  <button
                    onClick={() => runStage(st.num + 1)}
                    disabled={loadingAction !== null}
                    className="text-xs font-bold text-[#00E5FF] hover:underline cursor-pointer"
                  >
                    Evolve next →
                  </button>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* PROMPT EDITOR & SIMPLE QUALITY BREAKDOWN */}
      <div className="rounded-2xl border border-[#E5E0D5] bg-white p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E0D5] pb-4">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#7C5CFF]">
              Stage Inspector &amp; Customiser
            </span>
            <h2 className="font-display text-xl font-bold text-[#151629] mt-0.5">
              {activeData?.stageLabel || activeMeta.subtitle}
            </h2>
          </div>

          {activeData && (
            <div className="flex items-center gap-2">
              {editingKey === selectedStage ? (
                <button
                  onClick={() => handleSaveEdit(selectedStage)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#7C5CFF] px-3.5 py-2 text-xs font-semibold text-white cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Save &amp; Rescore</span>
                </button>
              ) : (
                <button
                  onClick={() => setEditingKey(selectedStage)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E0D5] hover:border-[#7C5CFF] px-3.5 py-2 text-xs font-semibold cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit prompt</span>
                </button>
              )}
              <button
                onClick={() => runStage(activeMeta.num)}
                disabled={loadingAction !== null}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E0D5] hover:border-[#7C5CFF] px-3.5 py-2 text-xs font-semibold cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingAction ? 'animate-spin' : ''}`} />
                <span>Regenerate</span>
              </button>
            </div>
          )}
        </div>

        {!activeData ? (
          <div className="py-10 text-center text-sm text-[#6E6D7A]">
            Click <strong>Evolve All 3 Stages</strong> above to generate and inspect this stage.
          </div>
        ) : (
          <div className="grid lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7">
              <textarea
                rows={11}
                value={activeData.prompt}
                readOnly={editingKey !== selectedStage}
                onChange={(e) =>
                  updateProject(activeProject.id, (p) => ({
                    prompts: {
                      ...p.prompts,
                      [selectedStage]: {
                        ...p.prompts[selectedStage],
                        prompt: e.target.value,
                      },
                    },
                  }))
                }
                className={`w-full rounded-xl border p-4 font-mono text-xs leading-relaxed outline-none transition-all ${
                  editingKey === selectedStage
                    ? 'border-[#7C5CFF] bg-white ring-2 ring-[#7C5CFF]/20'
                    : 'border-[#E5E0D5] bg-[#FAF8F4]'
                }`}
              />
            </div>

            {/* Easy-to-Understand Animated Score Breakdown */}
            <div className="lg:col-span-5 space-y-4">
              {activeData.scores && (
                <div className="rounded-xl border border-[#E5E0D5] bg-[#FAF8F4] p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#7C5CFF]">
                      Prompt Health Breakdown
                    </span>
                    <span className="font-display text-xl font-bold text-[#151629]">
                      {activeData.scores.overall}/100
                    </span>
                  </div>
                  <div className="space-y-2.5">
                    {CRITERIA_LIST.map((c) => {
                      const val = activeData.scores[c.key] || 0;
                      return (
                        <div key={c.key} className="space-y-1">
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="font-semibold text-[#151629]">{c.label}</span>
                            <span className="font-mono font-bold text-[#6E6D7A]">{val}%</span>
                          </div>
                          <div className="h-2 rounded-full bg-black/10 overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${val}%` }}
                              transition={{ duration: 0.65, ease: 'easeOut' }}
                              className="h-full rounded-full"
                              style={{ backgroundColor: c.color }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="rounded-xl border border-[#E5E0D5] p-4 space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-[#37346F]">
                  What This Stage Improves
                </p>
                <ul className="space-y-1.5 text-xs text-[#25252C]">
                  {(
                    activeData.critique ||
                    activeData.weaknesses ||
                    activeData.improvementsOverV1 ||
                    activeData.improvementsOverV2 ||
                    ['Adds structure, clarity, and slide-level guidance.']
                  ).map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#7C5CFF] shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* SIMPLE VISUAL COMPARISON CHART */}
      {(prompts.v1 || prompts.v2 || prompts.v3) && (
        <div className="rounded-2xl border border-[#E5E0D5] bg-white p-6 sm:p-8 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-bold text-[#151629]">
                Before vs. After: Why Stage 03 Builds Better Slides
              </h2>
              <p className="text-xs text-[#6E6D7A]">
                Side-by-side quality comparison across the 3 prompt stages.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowRubric((s) => !s)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#7C5CFF] hover:underline cursor-pointer"
              >
                <Info className="w-3.5 h-3.5" />
                <span>{showRubric ? 'Hide legend' : 'What each bar means'}</span>
              </button>
              <button
                onClick={() => setCompareOpen((o) => !o)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E0D5] px-3 py-1.5 text-xs font-semibold cursor-pointer"
              >
                <BarChart3 className="w-3.5 h-3.5" />
                <span>{compareOpen ? 'Collapse' : 'Expand'}</span>
              </button>
            </div>
          </div>

          {showRubric && (
            <div className="grid sm:grid-cols-3 gap-3 rounded-xl bg-[#FAF8F4] border border-[#E5E0D5] p-4 text-xs">
              {CRITERIA_LIST.map((c) => (
                <div key={c.key}>
                  <p className="font-bold text-[#151629]">{c.label}</p>
                  <p className="text-[#6E6D7A] mt-0.5">{c.desc}</p>
                </div>
              ))}
            </div>
          )}

          {compareOpen && (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E0D5" />
                  <XAxis dataKey="criterion" tick={{ fontSize: 11, fill: '#6E6D7A' }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#6E6D7A' }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Bar dataKey="01 Raw" fill="#94A3B8" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="02 Structured" fill="#00B4D8" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="03 Optimised" fill="#7C5CFF" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
