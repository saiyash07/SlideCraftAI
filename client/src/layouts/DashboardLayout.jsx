import React, { useMemo, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  ChevronDown,
  FlaskConical,
  FolderKanban,
  LayoutGrid,
  LogIn,
  Menu,
  Moon,
  PlusSquare,
  Search,
  Settings,
  Sun,
  X,
} from 'lucide-react';
import { Logo } from '../components/Logo';
import { ModeBadge } from '../components/DemoModeBanner';
import { AuthModal } from '../components/AuthModal';
import { AvatarFigure } from '../components/LanguageAvatarCompanion';
import { useSlideCraftStore } from '../hooks/useSlideCraftStore';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Overview', icon: LayoutGrid },
  { to: '/presentations', label: 'My presentations', icon: FolderKanban },
  { to: '/create', label: 'Create presentation', icon: PlusSquare },
  { to: '/prompt-lab', label: 'Prompt laboratory', icon: FlaskConical },
  { to: '/settings', label: 'Settings', icon: Settings },
];

const BREADCRUMB_MAP = {
  '/dashboard': 'Overview',
  '/presentations': 'My presentations',
  '/create': 'Create presentation',
  '/prompt-lab': 'Prompt laboratory',
  '/editor': 'Visual Slide Editor',
  '/test-validate': 'Diagnostics',
  '/settings': 'Settings & Profile',
};

export function DashboardLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const {
    projects,
    activityLog,
    setActiveProjectId,
    user,
    isAuthenticated,
    openAuthModal,
    logout,
    preferences,
    setPreferences,
  } = useSlideCraftStore();
  const isDarkMode = preferences?.themeMode === 'dark';
  const toggleColorMode = () => {
    setPreferences((prev) => ({
      ...prev,
      themeMode: prev.themeMode === 'dark' ? 'light' : 'dark',
    }));
  };
  const navigate = useNavigate();
  const location = useLocation();

  const breadcrumbLabel = useMemo(() => {
    if (location.pathname.startsWith('/test-validate/')) {
      return 'Diagnostics / Detail';
    }
    return BREADCRUMB_MAP[location.pathname] || 'Studio';
  }, [location.pathname]);

  const searchMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return projects
      .filter(
        (p) =>
          (p.title || '').toLowerCase().includes(q) ||
          (p.requirements?.topic || '').toLowerCase().includes(q)
      )
      .slice(0, 5);
  }, [projects, searchQuery]);

  const SidebarContent = () => (
    <div className="flex h-full flex-col bg-[#090B16] text-white border-r border-white/10">
      <div className="flex items-center justify-between px-5 h-16 border-b border-white/10">
        <button onClick={() => navigate('/')} className="text-left cursor-pointer">
          <Logo light size="sm" />
        </button>
        <button
          onClick={() => setMobileOpen(false)}
          className="lg:hidden text-white/70 hover:text-white"
          aria-label="Close sidebar"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-xs font-semibold transition-all ${
                isActive
                  ? 'bg-gradient-to-r from-[#6D28D9] via-[#7C5CFF] to-[#C084FC] text-white shadow-md shadow-[#7C5CFF]/30'
                  : 'text-slate-300 hover:bg-white/10 hover:text-white'
              }`
            }
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-white/10">
        {isAuthenticated ? (
          <button
            type="button"
            onClick={() => navigate('/settings')}
            className="w-full flex items-center gap-2.5 rounded-xl bg-white/5 hover:bg-white/10 p-2.5 text-left cursor-pointer"
          >
            <AvatarFigure
              avatarId={user?.avatarId || preferences.avatarId}
              customAvatarUrl={user?.customAvatarUrl || preferences.customAvatarUrl}
              size={34}
            />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-white truncate">{user.displayName}</p>
              <p className="text-[10px] text-slate-400 truncate">@{user.username}</p>
            </div>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => openAuthModal('login')}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-white/10 hover:bg-white/15 py-2.5 text-xs font-semibold text-white cursor-pointer"
          >
            <LogIn className="w-3.5 h-3.5 text-[#00E5FF]" />
            <span>Sign in / Sync Decks</span>
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex studio-main-surface">
      <AuthModal />

      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:block w-60 shrink-0 sticky top-0 h-screen">
        <SidebarContent />
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-64 h-full">
            <SidebarContent />
          </div>
          <div className="flex-1 bg-black/50" onClick={() => setMobileOpen(false)} />
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="studio-header sticky top-0 z-30 h-16 border-b border-[#E5E0D5] bg-white/90 backdrop-blur-md px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-1.5 rounded-lg border border-[#E5E0D5] text-[#151629]"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="text-xs">
              <span className="text-[#6E6D7A]">Studio / </span>
              <span className="font-bold text-[#151629]">{breadcrumbLabel}</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Search */}
            <div className="relative hidden md:block w-64">
              <Search className="w-3.5 h-3.5 text-[#6E6D7A] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Quick find deck..."
                className="w-full rounded-lg border border-[#E5E0D5] bg-[#FAF8F4] pl-8 pr-3 py-1.5 text-xs outline-none focus:border-[#151629]"
              />
              {searchFocused && searchMatches.length > 0 && (
                <div className="absolute left-0 right-0 top-9 rounded-xl border border-[#E5E0D5] bg-white shadow-xl p-1.5 z-40">
                  {searchMatches.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        setActiveProjectId(m.id);
                        navigate(m.presentation ? '/editor' : '/create');
                      }}
                      className="w-full text-left rounded-lg px-2.5 py-2 text-xs hover:bg-[#FAF8F4] truncate cursor-pointer"
                    >
                      {m.title}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <ModeBadge />

            {/* Light / Dark Mode Switch */}
            <button
              type="button"
              onClick={toggleColorMode}
              role="switch"
              aria-checked={isDarkMode}
              aria-label={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className={`relative inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                isDarkMode
                  ? 'border-[#7C5CFF]/50 bg-[#181D38] text-white hover:border-[#00E5FF]'
                  : 'border-[#E5E0D5] bg-[#FAF8F4] text-[#151629] hover:border-[#7C5CFF]'
              }`}
            >
              <span
                className={`w-5 h-5 rounded-full flex items-center justify-center transition-colors ${
                  isDarkMode ? 'bg-[#7C5CFF] text-white' : 'bg-amber-400/25 text-amber-600'
                }`}
              >
                {isDarkMode ? <Moon className="w-3 h-3" /> : <Sun className="w-3 h-3" />}
              </span>
              <span className="hidden sm:inline">{isDarkMode ? 'Dark' : 'Light'}</span>
            </button>

            {/* Activity Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((o) => !o);
                  setProfileOpen(false);
                }}
                className="p-2 rounded-lg border border-[#E5E0D5] hover:bg-[#FAF8F4] cursor-pointer"
                aria-label="Recent activity"
              >
                <Bell className="w-4 h-4 text-[#151629]" />
              </button>
              {notifOpen && (
                <div className="absolute right-0 top-11 w-72 rounded-xl border border-[#E5E0D5] bg-white shadow-xl p-3 z-40 space-y-2">
                  <p className="text-xs font-bold text-[#151629]">Recent Activity</p>
                  {activityLog.length === 0 ? (
                    <p className="text-[11px] text-[#6E6D7A]">No activity logged yet.</p>
                  ) : (
                    activityLog.slice(0, 5).map((a) => (
                      <div key={a.id} className="text-[11px] border-t border-[#F2EFE8] pt-1.5">
                        <p className="font-semibold text-[#151629]">{a.action}</p>
                        <p className="text-[#6E6D7A] truncate">{a.detail}</p>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* Profile / Sign In Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  if (!isAuthenticated) openAuthModal('login');
                  else {
                    setProfileOpen((o) => !o);
                    setNotifOpen(false);
                  }
                }}
                className="flex items-center gap-2 rounded-full border border-[#E5E0D5] bg-[#FAF8F4] pl-1.5 pr-3 py-1 text-xs font-semibold cursor-pointer hover:border-[#151629]"
              >
                <AvatarFigure
                  avatarId={user?.avatarId || preferences.avatarId}
                  customAvatarUrl={user?.customAvatarUrl || preferences.customAvatarUrl}
                  size={26}
                />
                <span className="hidden sm:inline">
                  {isAuthenticated ? user.displayName.split(' ')[0] : 'Sign in'}
                </span>
                {isAuthenticated && <ChevronDown className="w-3.5 h-3.5 text-[#6E6D7A]" />}
              </button>

              {profileOpen && isAuthenticated && (
                <div className="absolute right-0 top-11 w-48 rounded-xl border border-[#E5E0D5] bg-white shadow-xl p-1.5 z-40 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      navigate('/settings');
                    }}
                    className="w-full text-left rounded-lg px-3 py-2 hover:bg-[#FAF8F4] cursor-pointer"
                  >
                    Profile & Settings
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      logout();
                    }}
                    className="w-full text-left rounded-lg px-3 py-2 text-rose-600 hover:bg-rose-50 cursor-pointer"
                  >
                    Sign out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-[1440px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
