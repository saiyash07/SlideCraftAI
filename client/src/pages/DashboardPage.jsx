import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Plus, Sparkles } from 'lucide-react';
import { useSlideCraftStore } from '../hooks/useSlideCraftStore';
import { SlideCanvas } from '../components/SlideCanvas';
import { StatusBadge } from '../components/StatusBadge';

const QUICK_START_TEMPLATES = [
  {
    topic: 'Artificial Intelligence in Education',
    audience: 'College Students',
    slideCount: 8,
    durationMinutes: 10,
    objective: 'Explain how AI is transforming education.',
    tone: 'Educational',
    complexity: 'Intermediate',
    language: 'English',
    theme: 'neon-cyber',
  },
  {
    topic: 'Climate Change and Sustainability',
    audience: 'General Audience',
    slideCount: 10,
    durationMinutes: 12,
    objective: 'Explain climate change and practical sustainability solutions.',
    tone: 'Informative',
    complexity: 'Beginner',
    language: 'English',
    theme: 'emerald-biotech',
  },
  {
    topic: 'Space Exploration and Future Technology',
    audience: 'School Students',
    slideCount: 8,
    durationMinutes: 10,
    objective: 'Introduce space exploration and emerging technologies.',
    tone: 'Educational',
    complexity: 'Beginner',
    language: 'English',
    theme: 'aurora-dream',
  },
];

export function DashboardPage() {
  const navigate = useNavigate();
  const {
    projects,
    totalPromptsOptimised,
    setActiveProjectId,
    createOrSelectDraftProject,
  } = useSlideCraftStore();

  const generatedCount = projects.filter((p) => Boolean(p.presentation)).length;
  const promptsCount =
    typeof totalPromptsOptimised === 'number'
      ? totalPromptsOptimised
      : projects.filter((p) => Boolean(p.prompts?.v3 || p.prompts?.v2 || p.prompts?.v1)).length;

  const handleLoadTemplate = (tpl) => {
    const created = createOrSelectDraftProject({
      ...tpl,
      style: tpl.theme,
      additionalInstructions: '',
    });
    setActiveProjectId(created.id);
    navigate('/create', { state: { prefill: tpl, projectId: created.id } });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-9"
    >
      {/* Futuristic Tech Studio Hero Card */}
      <section className="relative overflow-hidden rounded-2xl bg-[#090B16] text-white p-7 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8 border border-white/10 shadow-xl">
        <div
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(0,229,255,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(124,92,255,0.22) 1px, transparent 1px)',
            backgroundSize: '36px 36px',
          }}
        />
        <div className="pointer-events-none absolute -right-12 -top-12 w-72 h-72 rounded-full bg-[#7C5CFF]/25 blur-[90px]" />

        <div className="relative z-10 space-y-3 max-w-xl">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#00E5FF]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>SlideCraft Command Studio</span>
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold leading-tight">
            Good evening. What are we creating today?
          </h1>
          <p className="text-sm text-slate-300">
            Choose from 18 creative visual slide engines with automatic topic-matched imagery and
            three-stage prompt optimisation.
          </p>
        </div>

        <div className="relative z-10 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
          <button
            onClick={() => {
              setActiveProjectId(null);
              navigate('/create');
            }}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#FF5E7E] to-[#7C5CFF] hover:brightness-110 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#7C5CFF]/25 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>New presentation</span>
          </button>
          <button
            onClick={() => navigate('/test-validate')}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/20 bg-white/5 hover:bg-white/10 px-5 py-3.5 text-sm font-medium text-white cursor-pointer"
          >
            <span>Test suite</span>
            <ArrowUpRight className="w-4 h-4 text-[#00E5FF]" />
          </button>
        </div>
      </section>

      {/* Essential Metrics */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="rounded-xl border border-[#E2E5F1] bg-white p-6">
          <p className="text-xs font-medium text-slate-500">Presentations created</p>
          <p className="font-display text-4xl font-bold text-[#151629] mt-2">
            {generatedCount}
          </p>
        </div>
        <div className="rounded-xl border border-[#E2E5F1] bg-white p-6">
          <p className="text-xs font-medium text-slate-500">Prompts optimised</p>
          <p className="font-display text-4xl font-bold text-[#7C5CFF] mt-2">
            {promptsCount}
          </p>
        </div>
      </section>

      {/* Recent Presentations */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl font-bold text-[#151629]">
              Recent presentations
            </h2>
            <p className="text-xs text-slate-500">
              Click any deck thumbnail to jump directly into the editor.
            </p>
          </div>
          {projects.length > 0 && (
            <button
              onClick={() => navigate('/presentations')}
              className="text-xs font-semibold text-[#7C5CFF] hover:underline cursor-pointer"
            >
              View library →
            </button>
          )}
        </div>

        {projects.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center space-y-2">
            <p className="font-display text-base font-bold text-[#151629]">
              No saved presentations yet
            </p>
            <p className="text-xs text-slate-500">
              Launch one of the live visual templates below or start from a custom idea.
            </p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.slice(0, 6).map((proj) => {
              const firstSlide = proj.presentation?.slides?.[0] || {
                title: proj.title,
                mainContent: proj.requirements?.objective || '',
                bulletPoints: [],
                layout: 'cover',
              };
              return (
                <motion.div
                  key={proj.id}
                  whileHover={{ y: -4 }}
                  onClick={() => {
                    setActiveProjectId(proj.id);
                    navigate(proj.presentation ? '/editor' : '/prompt-lab');
                  }}
                  className="group rounded-xl border border-[#E2E5F1] bg-white overflow-hidden cursor-pointer shadow-xs hover:shadow-xl hover:border-[#7C5CFF]/50 transition-all"
                >
                  <div className="border-b border-[#E2E5F1]">
                    <SlideCanvas
                      slide={firstSlide}
                      index={0}
                      totalSlides={
                        proj.presentation?.slides?.length ||
                        proj.requirements?.slideCount ||
                        8
                      }
                      topic={proj.title}
                      requirements={proj.requirements}
                      themeId={proj.requirements?.theme || 'cyber-pulse'}
                      compact
                    />
                  </div>
                  <div className="p-4 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#151629] truncate group-hover:text-[#7C5CFF] transition-colors">
                        {proj.title}
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5 truncate">
                        {proj.requirements?.audience} •{' '}
                        {proj.presentation?.slides?.length || proj.requirements?.slideCount}{' '}
                        slides
                      </p>
                    </div>
                    <StatusBadge
                      status={
                        proj.status === 'Exported'
                          ? 'EXPORTED'
                          : proj.approved
                          ? 'APPROVED'
                          : proj.validation?.overallStatus || 'INFO'
                      }
                      label={proj.status}
                    />
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </section>

      {/* Quick-Start Visual Templates */}
      <section className="space-y-4">
        <div>
          <h2 className="font-display text-lg font-bold text-[#151629]">
            Quick-start visual templates
          </h2>
          <p className="text-xs text-slate-500">
            Live previews with topic-matched photography ready to customise.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {QUICK_START_TEMPLATES.map((tpl) => (
            <motion.div
              key={tpl.topic}
              whileHover={{ y: -4 }}
              onClick={() => handleLoadTemplate(tpl)}
              className="group rounded-xl border border-[#E2E5F1] bg-white hover:border-[#7C5CFF] overflow-hidden flex flex-col justify-between cursor-pointer shadow-xs hover:shadow-xl transition-all"
            >
              <SlideCanvas
                slide={{
                  title: tpl.topic,
                  mainContent: tpl.objective,
                  bulletPoints: [tpl.audience, `${tpl.slideCount} slides`],
                  layout: 'cover',
                }}
                index={0}
                totalSlides={tpl.slideCount}
                topic={tpl.topic}
                requirements={tpl}
                themeId={tpl.theme}
                compact
              />
              <div className="p-4 flex items-center justify-between text-xs border-t border-[#E2E5F1]">
                <div>
                  <p className="font-bold text-[#151629] group-hover:text-[#7C5CFF]">
                    {tpl.topic}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {tpl.audience} • {tpl.slideCount} slides
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-[#FF5E7E] shrink-0" />
              </div>
            </motion.div>
          ))}
        </div>
      </section>
    </motion.div>
  );
}
