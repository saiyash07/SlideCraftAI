import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Presentation } from 'lucide-react';
import { useSlideCraftStore } from '../hooks/useSlideCraftStore';
import { useToast } from '../components/ToastProvider';
import { StatusBadge } from '../components/StatusBadge';
import { SlideCanvas } from '../components/SlideCanvas';

export function TestCaseDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToast } = useToast();
  const { testCaseResults, createOrSelectDraftProject, updateProject } =
    useSlideCraftStore();

  const [tab, setTab] = useState('slides'); // 'slides' | 'prompts' | 'validation'
  const result = testCaseResults.find((r) => r.id === id);

  if (!result) {
    return (
      <div className="rounded-xl border border-[#E5E0D5] bg-white p-12 text-center max-w-lg mx-auto mt-10 space-y-3">
        <h2 className="font-display text-lg font-bold text-[#151629]">
          Test case not evaluated yet
        </h2>
        <p className="text-xs text-[#6E6D7A]">
          Run this test case on the Test &amp; Validate page first to inspect its output.
        </p>
        <button
          onClick={() => navigate('/test-validate')}
          className="rounded-md bg-[#151629] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
        >
          Back to Test &amp; Validate
        </button>
      </div>
    );
  }

  const handleOpenInEditor = () => {
    const reqs = {
      topic: result.topic,
      audience: result.audience,
      slideCount: result.requestedSlides,
      durationMinutes: result.durationMinutes,
      objective: result.objective,
      tone: 'Professional',
      complexity: 'Intermediate',
      language: 'English',
      theme: 'editorial',
      style: 'editorial',
      additionalInstructions: '',
    };
    const proj = createOrSelectDraftProject(reqs);
    updateProject(proj.id, {
      title: result.topic,
      brief: result.brief,
      prompts: result.prompts,
      presentation: result.presentation,
      validation: result.validation,
      status: 'Validated',
    });
    addToast(`Opened "${result.topic}" in Slide Studio.`, 'success');
    navigate('/editor');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E5E0D5] pb-5">
        <div className="space-y-1">
          <button
            onClick={() => navigate('/test-validate')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6E6D7A] hover:text-[#151629] cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to test suite</span>
          </button>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#151629]">
              {result.topic}
            </h1>
            <StatusBadge
              status={
                result.overallResult === 'PASS'
                  ? 'PASS'
                  : result.overallResult.includes('WARNING')
                  ? 'WARNING'
                  : 'FAIL'
              }
              label={result.overallResult}
            />
          </div>
          <p className="text-xs text-[#6E6D7A]">
            {result.name} • {result.audience} • {result.generatedSlides}/
            {result.requestedSlides} slides • {result.durationMinutes} min
          </p>
        </div>

        <button
          onClick={handleOpenInEditor}
          className="inline-flex items-center gap-2 rounded-md bg-[#FF705B] hover:bg-[#ef5f49] px-4 py-2.5 text-xs font-semibold text-white cursor-pointer self-start"
        >
          <Presentation className="w-4 h-4" />
          <span>Open in Slide Studio</span>
        </button>
      </div>

      {/* Requirements Summary */}
      <div className="rounded-xl border border-[#E5E0D5] bg-white p-5 grid sm:grid-cols-3 gap-4 text-xs">
        <div>
          <span className="text-[#6E6D7A]">Objective</span>
          <p className="font-medium text-[#151629] mt-0.5">{result.objective}</p>
        </div>
        <div>
          <span className="text-[#6E6D7A]">Prompt Evolution</span>
          <p className="font-bold text-[#37346F] mt-0.5">
            V1 ({result.prompts?.v1?.scores?.overall}) → V2 (
            {result.prompts?.v2?.scores?.overall}) → V3 (
            {result.prompts?.v3?.scores?.overall})
          </p>
        </div>
        <div>
          <span className="text-[#6E6D7A]">Validation Summary</span>
          <p className="font-semibold text-[#151629] mt-0.5">
            {result.validation?.passedCount} passed • {result.validation?.warningCount}{' '}
            warnings • {result.validation?.failedCount} failed
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-[#E5E0D5]">
        {[
          { id: 'slides', label: `Slide previews (${result.presentation?.slides?.length || 0})` },
          { id: 'prompts', label: 'Prompt versions (01–03)' },
          { id: 'validation', label: 'Validation checks' },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-4 py-2.5 text-xs font-semibold border-b-2 cursor-pointer transition-colors ${
              tab === t.id
                ? 'border-[#FF705B] text-[#151629]'
                : 'border-transparent text-[#6E6D7A] hover:text-[#151629]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'slides' && (
        <div className="grid md:grid-cols-2 gap-6">
          {(result.presentation?.slides || []).map((slide, idx) => (
            <div
              key={idx}
              className="rounded-xl border border-[#E5E0D5] bg-white overflow-hidden shadow-xs"
            >
              <SlideCanvas
                slide={slide}
                index={idx}
                totalSlides={result.presentation.slides.length}
                topic={result.presentation?.title || result.topic}
                language={result.language || 'English'}
                requirements={{
                  audience: result.audience,
                  durationMinutes: result.durationMinutes,
                  language: result.language,
                }}
                themeId="editorial"
              />
              <div className="p-4 border-t border-[#E5E0D5] bg-[#FAF8F4] text-xs text-[#6E6D7A]">
                <strong className="text-[#151629]">Speaker Notes:</strong>{' '}
                {slide.speakerNotes}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'prompts' && (
        <div className="grid lg:grid-cols-3 gap-4">
          {['v1', 'v2', 'v3'].map((k) => {
            const p = result.prompts?.[k];
            if (!p) return null;
            return (
              <div
                key={k}
                className="rounded-xl border border-[#E5E0D5] bg-white p-5 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#37346F]">{p.label}</span>
                  <span className="text-xs font-bold text-[#FF705B]">
                    Est. {p.scores?.overall}/100
                  </span>
                </div>
                <pre className="whitespace-pre-wrap font-mono text-[11px] text-[#25252C] bg-[#FAF8F4] border border-[#E5E0D5] rounded-lg p-3 max-h-96 overflow-y-auto">
                  {p.prompt}
                </pre>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'validation' && (
        <div className="space-y-3">
          {(result.validation?.checks || []).map((c) => (
            <div
              key={c.id}
              className="rounded-xl border border-[#E5E0D5] bg-white p-4 flex items-center justify-between gap-4"
            >
              <div>
                <p className="text-sm font-bold text-[#151629]">{c.category}</p>
                <p className="text-xs text-[#6E6D7A] mt-0.5">{c.message}</p>
              </div>
              <StatusBadge status={c.status} />
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
}
