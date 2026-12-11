import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Database,
  Download,
  ExternalLink,
  Loader2,
  LogIn,
  LogOut,
  Mail,
  MessageSquare,
  Phone,
  RefreshCw,
  Send,
  Sliders,
  Sparkles,
  Trash2,
  User,
} from 'lucide-react';
import { api } from '../services/api';
import { useSlideCraftStore } from '../hooks/useSlideCraftStore';
import { useToast } from '../components/ToastProvider';
import { PRESENTATION_THEMES } from '../utils/themeRegistry';
import { TRANSITION_OPTIONS } from '../components/PresentationPlayer';
import { AVATAR_PRESETS, AvatarFigure } from '../components/LanguageAvatarCompanion';

const SECTIONS = [
  { id: 'account', label: 'Account & Profile', icon: User },
  { id: 'defaults', label: 'Presentation Defaults', icon: Sliders },
  { id: 'ai', label: 'AI & Image Keys', icon: Sparkles },
  { id: 'storage', label: 'Storage & Data', icon: Database },
  { id: 'contact', label: 'Contact Me', icon: Mail },
];

export function SettingsPage() {
  const { addToast } = useToast();
  const {
    preferences,
    setPreferences,
    user,
    isAuthenticated,
    openAuthModal,
    logout,
    updateProfile,
    serverHealth,
    refreshHealth,
    effectiveDemoMode,
    clearAllProjects,
    projects,
  } = useSlideCraftStore();

  const [activeSection, setActiveSection] = useState('account');
  const [confirmClear, setConfirmClear] = useState(false);

  const [profileForm, setProfileForm] = useState({
    displayName: user?.displayName || '',
    username: user?.username || '',
    email: user?.email || '',
    age: user?.age || '',
    gender: user?.gender || '',
  });

  // Automatically fill profile form fields whenever user logs in or signs up
  useEffect(() => {
    setProfileForm({
      displayName: user?.displayName || '',
      username: user?.username || '',
      email: user?.email || '',
      age: user?.age || '',
      gender: user?.gender || '',
    });
  }, [user]);

  const [contactForm, setContactForm] = useState({
    name: user?.displayName || '',
    phone: '',
    email: user?.email || '',
    message: '',
  });
  const [contactBusy, setContactBusy] = useState(false);
  const [contactSent, setContactSent] = useState(false);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      await updateProfile({
        ...profileForm,
        preferredLanguage: preferences.defaultLanguage,
        defaultTheme: preferences.defaultTheme,
        avatarId: preferences.avatarId,
      });
      addToast('Profile details saved!', 'success');
    } catch (err) {
      addToast(err.message || 'Could not update profile.', 'error');
    }
  };

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    setContactBusy(true);
    try {
      await api.submitContact(contactForm);
      setContactSent(true);
      setContactForm({ name: '', phone: '', email: '', message: '' });
      addToast('Message sent to Stuti Saxena!', 'success');
    } catch (err) {
      addToast(err.message || 'Could not send message.', 'error');
    } finally {
      setContactBusy(false);
    }
  };

  const handleDownloadBackup = () => {
    const blob = new Blob([JSON.stringify({ projects, preferences }, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `slidecraft-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    addToast('Downloaded studio JSON backup!', 'success');
  };

  return (
    <div className="space-y-6 max-w-5xl pb-12">
      <div className="border-b border-[#E5E0D5] pb-5">
        <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#7C5CFF]">
          Studio Configuration
        </span>
        <h1 className="font-display text-3xl font-bold text-[#151629] mt-1">
          Settings &amp; Profile
        </h1>
      </div>

      <div className="grid md:grid-cols-12 gap-6 items-start">
        {/* Left Navigation */}
        <div className="md:col-span-3 space-y-1">
          {SECTIONS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveSection(id)}
              className={`w-full flex items-center gap-2.5 rounded-lg px-3.5 py-2.5 text-xs font-semibold transition-all cursor-pointer ${
                activeSection === id
                  ? 'bg-gradient-to-r from-[#6D28D9] via-[#7C5CFF] to-[#C084FC] text-white shadow-md'
                  : 'text-[#6E6D7A] hover:bg-white hover:text-[#151629]'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{label}</span>
            </button>
          ))}
        </div>

        {/* Right Panel */}
        <div className="md:col-span-9 rounded-2xl border border-[#E5E0D5] bg-white p-6 sm:p-8 space-y-6">
          {/* 1. ACCOUNT & PROFILE */}
          {activeSection === 'account' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E0D5] pb-5">
                <div className="flex items-center gap-4">
                  <AvatarFigure
                    avatarId={user?.avatarId || preferences.avatarId}
                    size={58}
                  />
                  <div>
                    <h2 className="font-display text-lg font-bold text-[#151629]">
                      {isAuthenticated ? user.displayName : 'Guest Studio Session'}
                    </h2>
                    <p className="text-xs text-[#6E6D7A]">
                      {isAuthenticated
                        ? `@${user.username} • ${user.email}`
                        : 'Sign in or create an account to persist presentations across devices.'}
                    </p>
                  </div>
                </div>

                {isAuthenticated ? (
                  <button
                    type="button"
                    onClick={() => {
                      logout();
                      addToast('Signed out and cleared recent presentations.', 'info');
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E0D5] px-3.5 py-2 text-xs font-semibold hover:bg-[#FAF8F4] cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Log out</span>
                  </button>
                ) : (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => openAuthModal('login')}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#151629] px-3.5 py-2 text-xs font-semibold cursor-pointer"
                    >
                      <LogIn className="w-3.5 h-3.5" />
                      <span>Sign in</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => openAuthModal('signup')}
                      className="rounded-lg bg-gradient-to-r from-[#7C5CFF] to-[#FF5E7E] text-white px-4 py-2 text-xs font-semibold cursor-pointer"
                    >
                      Create Account
                    </button>
                  </div>
                )}
              </div>

              {/* Companion Avatar Selection */}
              <div className="space-y-3">
                <label className="text-xs font-bold text-[#151629]">
                  Animated Companion Avatar
                </label>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
                  {AVATAR_PRESETS.map((av) => {
                    const selected = preferences.avatarId === av.id;
                    return (
                      <button
                        key={av.id}
                        type="button"
                        onClick={() => {
                          setPreferences((p) => ({ ...p, avatarId: av.id, customAvatarUrl: '' }));
                          if (isAuthenticated) updateProfile({ avatarId: av.id, customAvatarUrl: '' });
                        }}
                        className={`flex flex-col items-center gap-1.5 rounded-xl border p-2.5 cursor-pointer transition-all ${
                          selected ? 'border-[#7C5CFF] bg-[#FAF8F4] ring-1 ring-[#7C5CFF]' : 'border-[#E5E0D5]'
                        }`}
                      >
                        <AvatarFigure avatarId={av.id} size={42} />
                        <span className="text-[11px] font-semibold">{av.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Auto-Filled Profile Details when Logged In */}
              {isAuthenticated && (
                <form onSubmit={handleSaveProfile} className="grid sm:grid-cols-2 gap-4 pt-4 border-t border-[#E5E0D5]">
                  <div>
                    <label className="block text-xs font-semibold mb-1">Display Name</label>
                    <input
                      type="text"
                      value={profileForm.displayName}
                      onChange={(e) => setProfileForm((f) => ({ ...f, displayName: e.target.value }))}
                      className="w-full rounded-lg border border-[#E5E0D5] px-3 py-2 text-xs outline-none focus:border-[#7C5CFF]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Username</label>
                    <input
                      type="text"
                      value={profileForm.username}
                      onChange={(e) => setProfileForm((f) => ({ ...f, username: e.target.value }))}
                      className="w-full rounded-lg border border-[#E5E0D5] px-3 py-2 text-xs outline-none focus:border-[#7C5CFF]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Email</label>
                    <input
                      type="email"
                      value={profileForm.email}
                      onChange={(e) => setProfileForm((f) => ({ ...f, email: e.target.value }))}
                      className="w-full rounded-lg border border-[#E5E0D5] px-3 py-2 text-xs outline-none focus:border-[#7C5CFF]"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs font-semibold mb-1">Age (Optional)</label>
                      <input
                        type="text"
                        value={profileForm.age}
                        onChange={(e) => setProfileForm((f) => ({ ...f, age: e.target.value }))}
                        placeholder="Optional"
                        className="w-full rounded-lg border border-[#E5E0D5] px-3 py-2 text-xs outline-none focus:border-[#7C5CFF]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">Gender (Optional)</label>
                      <input
                        type="text"
                        value={profileForm.gender}
                        onChange={(e) => setProfileForm((f) => ({ ...f, gender: e.target.value }))}
                        placeholder="Optional"
                        className="w-full rounded-lg border border-[#E5E0D5] px-3 py-2 text-xs outline-none focus:border-[#7C5CFF]"
                      />
                    </div>
                  </div>
                  <div className="sm:col-span-2 flex justify-end">
                    <button
                      type="submit"
                      className="rounded-lg bg-gradient-to-r from-[#7C5CFF] to-[#FF5E7E] text-white px-5 py-2 text-xs font-semibold cursor-pointer shadow-sm"
                    >
                      Save Profile Details
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* 2. PRESENTATION DEFAULTS */}
          {activeSection === 'defaults' && (
            <div className="space-y-5">
              <h2 className="font-display text-lg font-bold text-[#151629]">
                Presentation Defaults
              </h2>

              <div className="grid sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block font-semibold mb-1">Default Slide Count</label>
                  <input
                    type="number"
                    min={3}
                    max={25}
                    value={preferences.defaultSlideCount || 8}
                    onChange={(e) =>
                      setPreferences((p) => ({ ...p, defaultSlideCount: Number(e.target.value) }))
                    }
                    className="w-full rounded-lg border border-[#E5E0D5] px-3 py-2 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Default Content Depth</label>
                  <select
                    value={preferences.defaultDepth || 'Moderate'}
                    onChange={(e) => setPreferences((p) => ({ ...p, defaultDepth: e.target.value }))}
                    className="w-full rounded-lg border border-[#E5E0D5] px-3 py-2 outline-none"
                  >
                    {['Brief', 'Moderate', 'Detailed', 'Comprehensive'].map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold mb-1">Default Language</label>
                  <select
                    value={preferences.defaultLanguage || 'English'}
                    onChange={(e) =>
                      setPreferences((p) => ({ ...p, defaultLanguage: e.target.value }))
                    }
                    className="w-full rounded-lg border border-[#E5E0D5] px-3 py-2 outline-none"
                  >
                    {['English', 'Hindi', 'Spanish', 'French'].map((l) => (
                      <option key={l} value={l}>{l}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold mb-1">Default Creative Theme</label>
                  <select
                    value={preferences.defaultTheme || 'neon-cyber'}
                    onChange={(e) => setPreferences((p) => ({ ...p, defaultTheme: e.target.value }))}
                    className="w-full rounded-lg border border-[#E5E0D5] px-3 py-2 outline-none"
                  >
                    {PRESENTATION_THEMES.map((t) => (
                      <option key={t.id} value={t.id}>{t.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold mb-1">Default Slide Transition</label>
                  <select
                    value={preferences.transitionStyle || 'fade'}
                    onChange={(e) =>
                      setPreferences((p) => ({ ...p, transitionStyle: e.target.value }))
                    }
                    className="w-full rounded-lg border border-[#E5E0D5] px-3 py-2 outline-none"
                  >
                    {TRANSITION_OPTIONS.map((tr) => (
                      <option key={tr.id} value={tr.id}>{tr.label}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* 3. AI & IMAGE KEYS */}
          {activeSection === 'ai' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-[#151629]">AI &amp; Stock Image Preferences</h2>
                <button
                  type="button"
                  onClick={async () => {
                    await refreshHealth();
                    addToast('Backend status refreshed.', 'info');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E0D5] px-3 py-1.5 text-xs font-semibold cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Check Connection</span>
                </button>
              </div>

              <div className="rounded-xl border border-[#E5E0D5] bg-[#FAF8F4] p-4 flex items-center justify-between text-xs">
                <div>
                  <p className="font-bold text-[#151629]">
                    {effectiveDemoMode ? 'Structured Topic Research Mode Active' : `Gemini Connected (${serverHealth.model})`}
                  </p>
                  <p className="text-[#6E6D7A] mt-0.5">
                    Configure <code className="font-mono">GEMINI_API_KEY</code> inside <code className="font-mono">server/.env</code> for live Gemini slide generation.
                  </p>
                </div>
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              </div>

              <div className="rounded-xl border border-[#7C5CFF]/30 bg-[#FAF8F4] p-4 space-y-2 text-xs">
                <p className="font-bold text-[#151629]">Free Topic-Accurate Stock Photography API Keys</p>
                <p className="text-[#6E6D7A] leading-relaxed">
                  SlideCraft only attaches images that strictly match your slide topic. For the sharpest, 100% relevant HD photos on every slide, add any free key below to <code className="font-mono">server/.env</code>:
                </p>
                <ul className="space-y-1 text-[#25252C] list-disc pl-4">
                  <li><strong>Pexels (Recommended — free &amp; fast):</strong> <code className="font-mono">PEXELS_API_KEY</code> from <span className="underline">pexels.com/api</span></li>
                  <li><strong>Pixabay (Free instant key):</strong> <code className="font-mono">PIXABAY_API_KEY</code> from <span className="underline">pixabay.com/api/docs</span></li>
                  <li><strong>Unsplash (Free developer key):</strong> <code className="font-mono">UNSPLASH_ACCESS_KEY</code> from <span className="underline">unsplash.com/developers</span></li>
                </ul>
              </div>

              <label className="flex items-center justify-between rounded-xl border border-[#E5E0D5] p-4 text-xs cursor-pointer">
                <div>
                  <p className="font-bold text-[#151629]">Force Demo Mode</p>
                  <p className="text-[#6E6D7A]">Always run offline structured synthesis without calling Gemini</p>
                </div>
                <input
                  type="checkbox"
                  checked={Boolean(preferences.forceDemoMode)}
                  onChange={(e) => setPreferences((p) => ({ ...p, forceDemoMode: e.target.checked }))}
                  className="w-4 h-4 accent-[#7C5CFF]"
                />
              </label>

              <label className="flex items-center justify-between rounded-xl border border-[#E5E0D5] p-4 text-xs cursor-pointer">
                <div>
                  <p className="font-bold text-[#151629]">Auto-Search Slide Photography</p>
                  <p className="text-[#6E6D7A]">Automatically insert topic-verified photography on slides</p>
                </div>
                <input
                  type="checkbox"
                  checked={preferences.autoSearchImages !== false}
                  onChange={(e) => setPreferences((p) => ({ ...p, autoSearchImages: e.target.checked }))}
                  className="w-4 h-4 accent-[#7C5CFF]"
                />
              </label>
            </div>
          )}

          {/* 4. STORAGE & DATA */}
          {activeSection === 'storage' && (
            <div className="space-y-5">
              <h2 className="font-display text-lg font-bold text-[#151629]">Storage &amp; Data</h2>
              <div className="grid sm:grid-cols-2 gap-4 text-xs">
                <div className="rounded-xl border border-[#E5E0D5] bg-[#FAF8F4] p-4">
                  <span className="text-[#6E6D7A]">Saved Decks</span>
                  <p className="font-display text-2xl font-bold text-[#151629] mt-1">
                    {projects.length}
                  </p>
                </div>
                <div className="rounded-xl border border-[#E5E0D5] bg-[#FAF8F4] p-4">
                  <span className="text-[#6E6D7A]">Sync Mode</span>
                  <p className="font-display text-base font-bold text-[#7C5CFF] mt-1">
                    {isAuthenticated ? 'Synced to Account + Local' : 'Local Guest Storage'}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={handleDownloadBackup}
                  className="inline-flex items-center gap-2 rounded-lg border border-[#151629] px-4 py-2 text-xs font-semibold cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Export JSON Backup</span>
                </button>

                {!confirmClear ? (
                  <button
                    type="button"
                    onClick={() => setConfirmClear(true)}
                    className="inline-flex items-center gap-2 rounded-lg border border-rose-200 text-rose-600 px-4 py-2 text-xs font-semibold hover:bg-rose-50 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Clear Local Workspace</span>
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        clearAllProjects();
                        setConfirmClear(false);
                        addToast('Local workspace cleared.', 'info');
                      }}
                      className="rounded-lg bg-rose-600 text-white px-4 py-2 text-xs font-semibold cursor-pointer"
                    >
                      Confirm Clear All
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmClear(false)}
                      className="rounded-lg border border-[#E5E0D5] px-3 py-2 text-xs font-semibold cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 5. CONTACT ME */}
          {activeSection === 'contact' && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-xl font-bold text-[#151629]">Contact Me</h2>
                <p className="text-xs text-[#6E6D7A] mt-0.5">
                  Have feedback, collaboration ideas, or questions about SlideCraft AI? Reach out anytime.
                </p>
              </div>

              <div className="grid lg:grid-cols-12 gap-6 items-start">
                {/* Contact Form */}
                <form onSubmit={handleContactSubmit} className="lg:col-span-7 space-y-3.5 text-xs">
                  {contactSent && (
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-emerald-800 font-medium flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>Thanks! Your message has been received.</span>
                    </div>
                  )}

                  <div>
                    <label className="block font-semibold mb-1">Your Name *</label>
                    <input
                      type="text"
                      required
                      value={contactForm.name}
                      onChange={(e) => {
                        setContactSent(false);
                        setContactForm((f) => ({ ...f, name: e.target.value }));
                      }}
                      placeholder="Enter your full name"
                      className="w-full rounded-lg border border-[#E5E0D5] px-3.5 py-2.5 outline-none focus:border-[#7C5CFF]"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold mb-1">Phone Number</label>
                    <div className="relative">
                      <Phone className="w-3.5 h-3.5 text-[#6E6D7A] absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="tel"
                        value={contactForm.phone}
                        onChange={(e) => setContactForm((f) => ({ ...f, phone: e.target.value }))}
                        placeholder="+91 98765 43210"
                        className="w-full rounded-lg border border-[#E5E0D5] pl-9 pr-3.5 py-2.5 outline-none focus:border-[#7C5CFF]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold mb-1">Email Address *</label>
                    <div className="relative">
                      <Mail className="w-3.5 h-3.5 text-[#6E6D7A] absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="email"
                        required
                        value={contactForm.email}
                        onChange={(e) => setContactForm((f) => ({ ...f, email: e.target.value }))}
                        placeholder="you@example.com"
                        className="w-full rounded-lg border border-[#E5E0D5] pl-9 pr-3.5 py-2.5 outline-none focus:border-[#7C5CFF]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold mb-1">Message (Optional)</label>
                    <div className="relative">
                      <MessageSquare className="w-3.5 h-3.5 text-[#6E6D7A] absolute left-3 top-3" />
                      <textarea
                        rows={4}
                        value={contactForm.message}
                        onChange={(e) => setContactForm((f) => ({ ...f, message: e.target.value }))}
                        placeholder="Write anything you'd like to share (optional)..."
                        className="w-full rounded-lg border border-[#E5E0D5] pl-9 pr-3.5 py-2.5 outline-none focus:border-[#7C5CFF]"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={contactBusy}
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#7C5CFF] to-[#FF5E7E] hover:brightness-110 text-white px-5 py-2.5 font-semibold cursor-pointer shadow-md disabled:opacity-60"
                  >
                    {contactBusy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                    <span>Send Message</span>
                  </button>
                </form>

                {/* Creator Info Card */}
                <div className="lg:col-span-5 rounded-2xl bg-[#090B16] text-white p-6 space-y-5 border border-white/10 shadow-xl">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#00E5FF]">
                      Creator &amp; Developer
                    </span>
                    <h3 className="font-display text-xl font-bold mt-1">Stuti Saxena</h3>
                    <p className="text-xs text-slate-300 mt-0.5">ITM Skills University</p>
                  </div>

                  <div className="space-y-3 text-xs">
                    <a
                      href="mailto:2025.stutis@isu.ac.in"
                      className="flex items-center justify-between rounded-xl border border-white/12 bg-white/5 hover:border-[#00E5FF] p-3 transition-colors"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Mail className="w-4 h-4 text-[#00E5FF] shrink-0" />
                        <div className="min-w-0">
                          <p className="text-[10px] text-slate-400">Email</p>
                          <p className="font-semibold truncate">2025.stutis@isu.ac.in</p>
                        </div>
                      </div>
                      <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    </a>

                    <a
                      href="https://www.linkedin.com/in/stuti-saxena44/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between rounded-xl border border-white/12 bg-white/5 hover:border-[#7C5CFF] p-3 transition-colors"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-[#A89AE8] shrink-0">
                          <path d="M19 3A2 2 0 0 1 21 5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3H19M18.5 18.5V13.2A3.26 3.26 0 0 0 15.24 9.94C14.39 9.94 13.4 10.46 12.92 11.24V10.13H10.13V18.5H12.92V13.57C12.92 12.8 13.54 12.17 14.31 12.17A1.4 1.4 0 0 1 15.71 13.57V18.5H18.5M6.88 8.56A1.68 1.68 0 0 0 8.56 6.88C8.56 5.95 7.81 5.19 6.88 5.19A1.69 1.69 0 0 0 5.19 6.88C5.19 7.81 5.95 8.56 6.88 8.56M8.27 18.5V10.13H5.5V18.5H8.27Z" />
                        </svg>
                        <div className="min-w-0">
                          <p className="text-[10px] text-slate-400">LinkedIn</p>
                          <p className="font-semibold truncate">linkedin.com/in/stuti-saxena44</p>
                        </div>
                      </div>
                      <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    </a>

                    <a
                      href="https://github.com/stutisaxena44"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between rounded-xl border border-white/12 bg-white/5 hover:border-[#FF5E7E] p-3 transition-colors"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-[#FF5E7E] shrink-0">
                          <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.57.1.78-.25.78-.55v-1.95c-3.2.7-3.87-1.54-3.87-1.54-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.23-1.28-5.23-5.68 0-1.25.45-2.28 1.19-3.08-.12-.29-.52-1.46.11-3.04 0 0 .97-.31 3.18 1.18a11.1 11.1 0 0 1 5.79 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.58.23 2.75.11 3.04.74.8 1.19 1.83 1.19 3.08 0 4.41-2.69 5.39-5.25 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.66.79.55A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z" />
                        </svg>
                        <div className="min-w-0">
                          <p className="text-[10px] text-slate-400">GitHub</p>
                          <p className="font-semibold truncate">github.com/stutisaxena44</p>
                        </div>
                      </div>
                      <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
