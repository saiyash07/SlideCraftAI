import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Copy,
  Edit3,
  ExternalLink,
  FileDown,
  LayoutGrid,
  List,
  MoreVertical,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { api } from '../services/api';
import { useSlideCraftStore } from '../hooks/useSlideCraftStore';
import { useToast } from '../components/ToastProvider';
import { SlideCanvas } from '../components/SlideCanvas';
import { StatusBadge } from '../components/StatusBadge';

export function MyPresentationsPage() {
  const navigate = useNavigate();
  const { addToast } = useToast();
  const {
    projects,
    setActiveProjectId,
    renameProject,
    duplicateProject,
    deleteProject,
    recordExport,
  } = useSlideCraftStore();

  const [viewMode, setViewMode] = useState('grid');
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState('newest');
  const [exportingId, setExportingId] = useState(null);
  const [openMenuId, setOpenMenuId] = useState(null);
  const [renameTarget, setRenameTarget] = useState(null);
  const [renameInput, setRenameInput] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = projects.filter((p) => {
      const matchesQ =
        !q ||
        (p.title || '').toLowerCase().includes(q) ||
        (p.requirements?.topic || '').toLowerCase().includes(q) ||
        (p.requirements?.audience || '').toLowerCase().includes(q) ||
        (p.requirements?.language || '').toLowerCase().includes(q);
      const matchesStatus =
        statusFilter === 'ALL' ||
        (p.status || '').toLowerCase() === statusFilter.toLowerCase();
      return matchesQ && matchesStatus;
    });

    return list.sort((a, b) => {
      if (sortBy === 'oldest') return new Date(a.updatedAt) - new Date(b.updatedAt);
      if (sortBy === 'title') return (a.title || '').localeCompare(b.title || '');
      return new Date(b.updatedAt) - new Date(a.updatedAt);
    });
  }, [projects, query, statusFilter, sortBy]);

  const handleOpen = (proj) => {
    setActiveProjectId(proj.id);
    if (proj.presentation) navigate('/editor');
    else if (proj.brief) navigate('/prompt-lab');
    else navigate('/create');
  };

  const handleExport = async (proj) => {
    if (!proj.presentation) {
      handleOpen(proj);
      return;
    }
    setExportingId(proj.id);
    try {
      const { blob, filename } = await api.exportPresentation(
        proj.presentation,
        proj.requirements,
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
      recordExport(proj, filename);
      addToast(`Downloaded ${filename}`, 'success');
    } catch (err) {
      addToast(err.message || 'Export failed.', 'error');
    } finally {
      setExportingId(null);
    }
  };

  return (
    <div className="space-y-6 pb-10">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E0D5] pb-5">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#37346F]">
            Library ({projects.length} Saved Decks)
          </span>
          <h1 className="font-display text-3xl font-bold text-[#151629] mt-1">
            My Presentations
          </h1>
        </div>

        <button
          type="button"
          onClick={() => navigate('/create')}
          className="inline-flex items-center gap-2 rounded-lg bg-[#FF705B] hover:bg-[#e85d49] text-white px-4 py-2.5 text-xs font-semibold cursor-pointer shadow-sm"
        >
          <Plus className="w-4 h-4" />
          <span>New Presentation</span>
        </button>
      </div>

      {/* Filters & View Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-[260px]">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-[#6E6D7A] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search title, topic, audience, language..."
              className="w-full rounded-lg border border-[#E5E0D5] bg-white pl-9 pr-3 py-2 text-xs outline-none focus:border-[#151629]"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-[#E5E0D5] bg-white px-3 py-2 text-xs font-semibold outline-none"
          >
            <option value="ALL">All Statuses</option>
            <option value="Draft">Draft</option>
            <option value="Ready">Ready</option>
            <option value="Exported">Exported</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="rounded-lg border border-[#E5E0D5] bg-white px-3 py-2 text-xs font-semibold outline-none"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="title">Alphabetical (A–Z)</option>
          </select>
        </div>

        <div className="flex items-center rounded-lg border border-[#E5E0D5] bg-white p-0.5">
          <button
            type="button"
            onClick={() => setViewMode('grid')}
            className={`p-1.5 rounded-md cursor-pointer ${
              viewMode === 'grid' ? 'bg-[#151629] text-white' : 'text-[#6E6D7A]'
            }`}
            title="Grid View"
          >
            <LayoutGrid className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setViewMode('list')}
            className={`p-1.5 rounded-md cursor-pointer ${
              viewMode === 'list' ? 'bg-[#151629] text-white' : 'text-[#6E6D7A]'
            }`}
            title="List View"
          >
            <List className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Empty State */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D6D0C4] bg-white p-12 text-center space-y-3">
          <p className="font-display text-lg font-bold text-[#151629]">
            {projects.length === 0 ? 'No saved presentations yet' : 'No matching presentations'}
          </p>
          <p className="text-xs text-[#6E6D7A]">
            {projects.length === 0
              ? 'Generate your first AI presentation to edit, present, and export.'
              : 'Try adjusting your search or filter settings.'}
          </p>
          <button
            type="button"
            onClick={() => navigate('/create')}
            className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-[#151629] text-white px-4 py-2 text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create Presentation</span>
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((proj) => {
            const slideCount =
              proj.presentation?.slides?.length || proj.requirements?.slideCount || 0;
            const themeId =
              proj.presentation?.theme || proj.requirements?.theme || 'editorial';
            const menuOpen = openMenuId === proj.id;

            return (
              <motion.div
                key={proj.id}
                layout
                className="relative rounded-xl border border-[#E5E0D5] bg-white overflow-visible shadow-sm hover:shadow-md transition-shadow"
              >
                <div
                  onClick={() => handleOpen(proj)}
                  className="rounded-t-xl overflow-hidden border-b border-[#E5E0D5] cursor-pointer pointer-events-auto"
                >
                  <div className="pointer-events-none">
                    <SlideCanvas
                      slide={
                        proj.presentation?.slides?.[0] || {
                          title: proj.title,
                          layout: 'cover',
                        }
                      }
                      index={0}
                      totalSlides={slideCount || 1}
                      topic={proj.presentation?.title || proj.title}
                      language={proj.requirements?.language || proj.presentation?.language || 'English'}
                      themeId={themeId}
                      compact
                    />
                  </div>
                </div>

                <div className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 cursor-pointer" onClick={() => handleOpen(proj)}>
                      <h3 className="font-display text-sm font-bold text-[#151629] truncate">
                        {proj.title}
                      </h3>
                      <p className="text-[11px] text-[#6E6D7A] mt-0.5 truncate">
                        {slideCount} slides • {proj.requirements?.language || 'English'} •{' '}
                        {proj.requirements?.depth || 'Moderate'}
                      </p>
                    </div>

                    {/* Three-Dots Action Menu */}
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => setOpenMenuId(menuOpen ? null : proj.id)}
                        className="p-1.5 rounded-lg hover:bg-[#F6F3EC] text-[#6E6D7A] hover:text-[#151629] cursor-pointer"
                        aria-label="Presentation actions"
                      >
                        <MoreVertical className="w-4 h-4" />
                      </button>

                      {menuOpen && (
                        <div
                          onMouseLeave={() => setOpenMenuId(null)}
                          className="absolute right-0 top-8 z-30 w-44 rounded-xl border border-[#E5E0D5] bg-white p-1.5 shadow-xl text-xs"
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setOpenMenuId(null);
                              handleOpen(proj);
                            }}
                            className="w-full flex items-center gap-2 rounded-lg px-2.5 py-2 hover:bg-[#F6F3EC] text-left cursor-pointer"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            <span>Open Editor</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setOpenMenuId(null);
                              setRenameTarget(proj);
                              setRenameInput(proj.title || '');
                            }}
                            className="w-full flex items-center gap-2 rounded-lg px-2.5 py-2 hover:bg-[#F6F3EC] text-left cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>Rename</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setOpenMenuId(null);
                              duplicateProject(proj.id);
                              addToast('Duplicated presentation.', 'success');
                            }}
                            className="w-full flex items-center gap-2 rounded-lg px-2.5 py-2 hover:bg-[#F6F3EC] text-left cursor-pointer"
                          >
                            <Copy className="w-3.5 h-3.5" />
                            <span>Duplicate</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setOpenMenuId(null);
                              handleExport(proj);
                            }}
                            className="w-full flex items-center gap-2 rounded-lg px-2.5 py-2 hover:bg-[#F6F3EC] text-left cursor-pointer"
                          >
                            <FileDown className="w-3.5 h-3.5" />
                            <span>Download .pptx</span>
                          </button>
                          <hr className="my-1 border-[#E5E0D5]" />
                          <button
                            type="button"
                            onClick={() => {
                              setOpenMenuId(null);
                              setDeleteTarget(proj);
                            }}
                            className="w-full flex items-center gap-2 rounded-lg px-2.5 py-2 text-rose-600 hover:bg-rose-50 text-left font-semibold cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Delete</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-[#F2EFE8]">
                    <StatusBadge
                      status={proj.status === 'Exported' ? 'EXPORTED' : 'PASS'}
                      label={proj.status || 'Ready'}
                    />

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleExport(proj)}
                        disabled={exportingId === proj.id}
                        className="p-1.5 rounded hover:bg-[#F6F3EC] text-[#151629] cursor-pointer"
                        title="Download .pptx"
                      >
                        <FileDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(proj)}
                        className="p-1.5 rounded hover:bg-rose-50 text-[#6E6D7A] hover:text-rose-600 cursor-pointer"
                        title="Delete presentation"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      ) : (
        <div className="rounded-xl border border-[#E5E0D5] bg-white divide-y divide-[#E5E0D5]">
          {filtered.map((proj) => {
            const slideCount =
              proj.presentation?.slides?.length || proj.requirements?.slideCount || 0;
            const themeId =
              proj.presentation?.theme || proj.requirements?.theme || 'editorial';
            return (
              <div
                key={proj.id}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#FAF8F4] transition-colors"
              >
                <div
                  onClick={() => handleOpen(proj)}
                  className="flex items-center gap-4 min-w-0 cursor-pointer"
                >
                  <div className="w-28 rounded overflow-hidden border border-[#E5E0D5] shrink-0 hidden sm:block pointer-events-none">
                    <SlideCanvas
                      slide={
                        proj.presentation?.slides?.[0] || {
                          title: proj.title,
                          layout: 'cover',
                        }
                      }
                      index={0}
                      totalSlides={slideCount || 1}
                      topic={proj.presentation?.title || proj.title}
                      language={proj.requirements?.language || proj.presentation?.language || 'English'}
                      themeId={themeId}
                      compact
                    />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-display text-sm font-bold text-[#151629] truncate">
                      {proj.title}
                    </h3>
                    <p className="text-xs text-[#6E6D7A] mt-0.5">
                      {proj.requirements?.audience} • {slideCount} slides •{' '}
                      {proj.requirements?.language || 'English'} • Updated{' '}
                      {new Date(proj.updatedAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleOpen(proj)}
                    className="rounded-lg border border-[#E5E0D5] px-3 py-1.5 text-xs font-semibold hover:bg-white cursor-pointer"
                  >
                    Open
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRenameTarget(proj);
                      setRenameInput(proj.title || '');
                    }}
                    className="p-1.5 rounded-lg border border-[#E5E0D5] hover:bg-white cursor-pointer"
                    title="Rename"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleExport(proj)}
                    className="p-1.5 rounded-lg border border-[#E5E0D5] hover:bg-white cursor-pointer"
                    title="Download .pptx"
                  >
                    <FileDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(proj)}
                    className="p-1.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 cursor-pointer"
                    title="Delete"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* RENAME MODAL */}
      {renameTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-sm p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (renameInput.trim()) {
                renameProject(renameTarget.id, renameInput.trim());
                addToast('Presentation renamed.', 'success');
              }
              setRenameTarget(null);
            }}
            className="w-full max-w-sm rounded-2xl border border-[#E5E0D5] bg-white p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-[#151629]">
                Rename Presentation
              </h3>
              <button type="button" onClick={() => setRenameTarget(null)} className="cursor-pointer">
                <X className="w-4 h-4 text-[#6E6D7A]" />
              </button>
            </div>
            <input
              type="text"
              autoFocus
              value={renameInput}
              onChange={(e) => setRenameInput(e.target.value)}
              className="w-full rounded-lg border border-[#E5E0D5] px-3.5 py-2 text-sm outline-none focus:border-[#151629]"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRenameTarget(null)}
                className="rounded-lg border border-[#E5E0D5] px-3.5 py-1.5 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-[#151629] text-white px-4 py-1.5 text-xs font-semibold cursor-pointer"
              >
                Save Name
              </button>
            </div>
          </form>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm rounded-2xl border border-[#E5E0D5] bg-white p-6 shadow-2xl space-y-4">
            <h3 className="font-display text-lg font-bold text-[#151629]">
              Delete presentation?
            </h3>
            <p className="text-xs text-[#6E6D7A] leading-relaxed">
              This will permanently remove <strong className="text-[#151629]">“{deleteTarget.title}”</strong> from your library. This action cannot be undone.
            </p>
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-lg border border-[#E5E0D5] px-4 py-2 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteProject(deleteTarget.id);
                  addToast('Presentation deleted.', 'info');
                  setDeleteTarget(null);
                }}
                className="rounded-lg bg-rose-600 hover:bg-rose-700 text-white px-4 py-2 text-xs font-semibold cursor-pointer"
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
