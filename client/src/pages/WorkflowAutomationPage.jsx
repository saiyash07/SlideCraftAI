import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  Edit3,
  FileDown,
  Info,
  Loader2,
  Play,
  Printer,
  Sparkles,
} from 'lucide-react';
import { api } from '../services/api';
import { useSlideCraftStore } from '../hooks/useSlideCraftStore';
import { useToast } from '../components/ToastProvider';

export function WorkflowAutomationPage() {
  const navigate = useNavigate();
  const { addToast } = useToast();
  const { activeProject, recordExport, exportHistory } = useSlideCraftStore();
  const [exporting, setExporting] = useState(false);

  const stages = [
    {
      num: '01',
      title: 'Requirements & Research',
      done: Boolean(activeProject?.requirements?.topic),
      desc: activeProject
        ? `${activeProject.requirements.topic} (${activeProject.requirements.slideCount} slides • ${activeProject.requirements.depth || 'Moderate'} • ${activeProject.requirements.language || 'English'})`
        : 'Set topic, context, depth, and language.',
      cta: 'Create / Edit Brief',
      route: '/create',
    },
    {
      num: '02',
      title: 'AI Generation & Photography',
      done: Boolean(activeProject?.presentation?.slides?.length),
      desc: activeProject?.presentation
        ? `${activeProject.presentation.slides.length} slides built with automatic quality checks & topic photography.`
        : 'AI structures real subject content, diagrams, and images.',
      cta: 'Prompt Lab',
      route: '/prompt-lab',
    },
    {
      num: '03',
      title: 'Direct Visual Editing',
      done: Boolean(activeProject?.presentation?.slides?.length),
      desc: 'Click any slide text, image, chart, or diagram directly on the 16:9 canvas to customize or upload media.',
      cta: 'Open Slide Editor',
      route: '/editor',
    },
    {
      num: '04',
      title: 'Present & Export',
      done: activeProject?.status === 'Exported',
      desc: 'Launch full-screen Presentation Mode or download an editable native .pptx file directly.',
      cta: null,
      route: null,
    },
  ];

  const handleExportPptx = async () => {
    if (!activeProject?.presentation) {
      addToast('Generate or open a presentation first.', 'info');
      navigate('/create');
      return;
    }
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
      addToast(`Exported ${filename}!`, 'success');
    } catch (err) {
      addToast(err.message || 'PPTX export failed.', 'error');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl pb-12">
      <div className="border-b border-[#E5E0D5] pb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#FF705B]">
            Streamlined Studio Flow
          </span>
          <h1 className="font-display text-3xl font-bold text-[#151629] mt-1">
            Create & Export
          </h1>
          <p className="text-xs text-[#6E6D7A] mt-1">
            Generate, edit visually, present full-screen, and download editable PowerPoint files without approval bottlenecks.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => navigate('/editor')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E0D5] bg-white px-4 py-2 text-xs font-semibold hover:border-[#151629] cursor-pointer"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Open Editor</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E0D5] bg-white px-4 py-2 text-xs font-semibold hover:border-[#151629] cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print / Save PDF</span>
          </button>
          <button
            type="button"
            onClick={handleExportPptx}
            disabled={exporting}
            className="inline-flex items-center gap-2 rounded-lg bg-[#FF705B] hover:bg-[#e85d49] text-white px-5 py-2 text-xs font-semibold cursor-pointer shadow-sm disabled:opacity-60"
          >
            {exporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileDown className="w-4 h-4" />}
            <span>Export Editable .pptx</span>
          </button>
        </div>
      </div>

      {/* 4 Clean Stages */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stages.map((st) => (
          <div
            key={st.num}
            className={`rounded-xl border p-5 space-y-3 bg-white ${
              st.done ? 'border-emerald-300' : 'border-[#E5E0D5]'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#37346F]">STAGE {st.num}</span>
              {st.done ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              ) : (
                <Sparkles className="w-4 h-4 text-[#FF705B]" />
              )}
            </div>
            <h3 className="font-display text-base font-bold text-[#151629]">{st.title}</h3>
            <p className="text-xs text-[#6E6D7A] leading-relaxed">{st.desc}</p>
            {st.route && (
              <button
                type="button"
                onClick={() => navigate(st.route)}
                className="text-xs font-semibold text-[#FF705B] hover:underline cursor-pointer"
              >
                {st.cta} →
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Transparent PPTX Export Fidelity Notice */}
      <div className="rounded-xl border border-[#E5E0D5] bg-[#FAF8F4] p-4 flex items-start gap-3 text-xs text-[#6E6D7A]">
        <Info className="w-4 h-4 text-[#37346F] shrink-0 mt-0.5" />
        <div>
          <strong className="text-[#151629]">Native Editable PowerPoint Export:</strong>{' '}
          All titles, bullets, shapes, diagrams, charts, tables, images, and speaker notes are written cleanly at exact 16:9 coordinates via PptxGenJS so every element stays editable inside Microsoft PowerPoint, Apple Keynote, and Google Slides. Interactive web transitions and object entry animations apply inside SlideCraft’s Presentation Mode and may differ when imported into third-party viewers.
        </div>
      </div>

      {/* Export History */}
      <div className="rounded-xl border border-[#E5E0D5] bg-white p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-[#151629]">Recent Exports</h2>
          <button
            type="button"
            onClick={() => activeProject?.presentation && navigate('/editor')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#37346F] hover:underline cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" />
            <span>Launch Present Mode</span>
          </button>
        </div>

        {exportHistory.length === 0 ? (
          <p className="text-xs text-[#6E6D7A]">No PowerPoint downloads recorded yet.</p>
        ) : (
          <div className="divide-y divide-[#E5E0D5]">
            {exportHistory.slice(0, 8).map((item) => (
              <div key={item.id} className="py-2.5 flex items-center justify-between text-xs">
                <div>
                  <p className="font-semibold text-[#151629]">{item.filename}</p>
                  <p className="text-[#6E6D7A]">
                    {item.title} • {item.slideCount} slides
                  </p>
                </div>
                <span className="text-[#6E6D7A]">
                  {new Date(item.exportedAt).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
