import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Loader2, Play, PlayCircle } from 'lucide-react';
import { api } from '../services/api';
import { useSlideCraftStore } from '../hooks/useSlideCraftStore';
import { useToast } from '../components/ToastProvider';
import { StatusBadge } from '../components/StatusBadge';
import { SlideCanvas } from '../components/SlideCanvas';

export function TestAndValidatePage() {
  const navigate = useNavigate();
  const { addToast } = useToast();
  const { testCaseResults, setTestCaseResults, forceDemoRequest, logActivity } =
    useSlideCraftStore();

  const [predefined, setPredefined] = useState([]);
  const [runningId, setRunningId] = useState(null);

  useEffect(() => {
    api
      .getTestCases()
      .then((res) => setPredefined(res.testCases || []))
      .catch(() => {});
  }, []);

  const mergeResult = (incoming) => {
    setTestCaseResults((prev) => {
      const map = new Map(prev.map((r) => [r.id, r]));
      for (const item of incoming) map.set(item.id, item);
      return Array.from(map.values());
    });
  };

  const handleRun = async (id = null) => {
    setRunningId(id || 'all');
    try {
      const res = await api.runTestCases(id, forceDemoRequest);
      mergeResult(res.results || []);
      logActivity(
        id ? `Executed ${id.toUpperCase()}` : 'Executed all 5 test cases',
        `${res.executedCount} evaluated`,
        'Test & Validate'
      );
      addToast(
        id ? 'Test case evaluated.' : 'All 5 test cases evaluated!',
        'success'
      );
    } catch (err) {
      addToast(err.message || 'Test execution failed.', 'error');
    } finally {
      setRunningId(null);
    }
  };

  const getResult = (id) => testCaseResults.find((r) => r.id === id);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-8"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E5E0D5] pb-5">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#37346F]">
            Case Study Evaluation Suite
          </span>
          <h1 className="font-display text-3xl font-bold text-[#151629] mt-1">
            Test &amp; validate
          </h1>
          <p className="text-xs text-[#6E6D7A] mt-1">
            Five benchmark topics verified end-to-end across prompt optimisation and
            programmatic content checks.
          </p>
        </div>

        <button
          onClick={() => handleRun(null)}
          disabled={runningId !== null}
          className="inline-flex items-center gap-2 rounded-md bg-[#FF705B] hover:bg-[#ef5f49] disabled:opacity-50 px-5 py-2.5 text-xs font-semibold text-white cursor-pointer self-start"
        >
          {runningId === 'all' ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Running 5 test cases...</span>
            </>
          ) : (
            <>
              <PlayCircle className="w-4 h-4" />
              <span>Run all 5 test cases</span>
            </>
          )}
        </button>
      </div>

      {/* 5 Test Case Cards with Slide Preview */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
        {predefined.map((tc) => {
          const res = getResult(tc.id);
          const isRunning = runningId === tc.id || runningId === 'all';
          const coverSlide = res?.presentation?.slides?.[0] || {
            title: tc.topic,
            mainContent: tc.objective,
            layout: 'cover',
          };

          return (
            <div
              key={tc.id}
              className="rounded-xl border border-[#E5E0D5] bg-white overflow-hidden flex flex-col justify-between shadow-xs hover:border-[#151629] transition-all"
            >
              <div
                onClick={() => res && navigate(`/test-validate/${tc.id}`)}
                className={res ? 'cursor-pointer' : ''}
              >
                <div className="border-b border-[#E5E0D5]">
                  <SlideCanvas
                    slide={coverSlide}
                    index={0}
                    totalSlides={tc.slideCount}
                    topic={res?.presentation?.title || tc.topic}
                    language={tc.language || 'English'}
                    requirements={{
                      audience: tc.audience,
                      durationMinutes: tc.durationMinutes,
                      tone: tc.tone,
                      language: tc.language,
                    }}
                    themeId="editorial"
                    compact
                  />
                </div>
                <div className="p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#FF705B]">
                      {tc.name}
                    </span>
                    {res ? (
                      <StatusBadge
                        status={
                          res.overallResult === 'PASS'
                            ? 'PASS'
                            : res.overallResult.includes('WARNING')
                            ? 'WARNING'
                            : 'FAIL'
                        }
                        label={res.overallResult}
                      />
                    ) : (
                      <span className="text-[11px] text-[#6E6D7A]">Not run</span>
                    )}
                  </div>
                  <h3 className="font-display text-sm font-bold text-[#151629]">
                    {tc.topic}
                  </h3>
                  <p className="text-xs text-[#6E6D7A]">
                    {tc.audience} • {tc.slideCount} slides • {tc.durationMinutes} min
                  </p>
                </div>
              </div>

              <div className="px-4 py-3 border-t border-[#F2EFE8] bg-[#FAF8F4] flex items-center justify-between">
                <button
                  onClick={() => handleRun(tc.id)}
                  disabled={runningId !== null}
                  className="inline-flex items-center gap-1.5 rounded bg-[#151629] hover:bg-[#232544] disabled:opacity-50 px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                >
                  {isRunning ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : (
                    <Play className="w-3 h-3" />
                  )}
                  <span>{res ? 'Re-run' : 'Run test'}</span>
                </button>

                {res && (
                  <button
                    onClick={() => navigate(`/test-validate/${tc.id}`)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#37346F] hover:text-[#FF705B] cursor-pointer"
                  >
                    <span>Open detail</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Comparison Matrix */}
      <div className="rounded-xl border border-[#E5E0D5] bg-white overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E5E0D5]">
          <h2 className="font-display text-base font-bold text-[#151629]">
            Comparison matrix
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FAF8F4] text-[#6E6D7A] uppercase text-[10px] font-bold border-b border-[#E5E0D5]">
              <tr>
                <th className="px-4 py-3">Case</th>
                <th className="px-4 py-3">Topic</th>
                <th className="px-4 py-3 text-center">Slides</th>
                <th className="px-4 py-3">Prompt Stage</th>
                <th className="px-4 py-3">Validation</th>
                <th className="px-4 py-3">Repetition</th>
                <th className="px-4 py-3">Evaluation</th>
                <th className="px-4 py-3 text-right">Detail</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E0D5]">
              {predefined.map((tc) => {
                const r = getResult(tc.id);
                return (
                  <tr key={tc.id} className="hover:bg-[#FAF8F4]">
                    <td className="px-4 py-3 font-bold text-[#151629]">{tc.name}</td>
                    <td className="px-4 py-3 font-medium">{tc.topic}</td>
                    <td className="px-4 py-3 text-center">
                      {r ? `${r.generatedSlides}/${r.requestedSlides}` : tc.slideCount}
                    </td>
                    <td className="px-4 py-3 text-[#37346F] font-semibold">
                      {r ? r.promptOptimisationStatus : 'Pending'}
                    </td>
                    <td className="px-4 py-3">
                      {r ? <StatusBadge status={r.contentValidationStatus} /> : '—'}
                    </td>
                    <td className="px-4 py-3">
                      {r ? <StatusBadge status={r.repetitionStatus} /> : '—'}
                    </td>
                    <td className="px-4 py-3">
                      {r ? (
                        <StatusBadge
                          status={
                            r.overallResult === 'PASS'
                              ? 'PASS'
                              : r.overallResult.includes('WARNING')
                              ? 'WARNING'
                              : 'FAIL'
                          }
                          label={r.overallResult}
                        />
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {r ? (
                        <button
                          onClick={() => navigate(`/test-validate/${tc.id}`)}
                          className="font-semibold text-[#FF705B] hover:underline cursor-pointer"
                        >
                          Inspect →
                        </button>
                      ) : (
                        '—'
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  );
}
