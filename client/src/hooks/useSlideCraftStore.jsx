import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, getAuthToken, setAuthToken } from '../services/api';
import { ensureSlideElements } from '../utils/slideCoordinateLayout';

const STORAGE_KEYS = {
  projects: 'slidecraft_projects_v1',
  activeId: 'slidecraft_active_project_v1',
  prefs: 'slidecraft_preferences_v1',
  testResults: 'slidecraft_test_results_v1',
  activity: 'slidecraft_activity_v1',
  exports: 'slidecraft_exports_v1',
  user: 'slidecraft_user_profile_v2',
};

const DEFAULT_PREFS = {
  defaultTone: 'Professional',
  defaultLanguage: 'English',
  defaultDepth: 'Moderate',
  defaultSlideCount: 8,
  defaultTheme: 'editorial',
  transitionStyle: 'fade',
  themeMode: 'light', // 'light' | 'dark' | 'system'
  accentColor: '#FF705B',
  interfaceDensity: 'comfortable', // 'comfortable' | 'compact'
  reducedMotion: false,
  fontSizePreference: 'standard', // 'standard' | 'large'
  autoGenerateSpeakerNotes: true,
  autoSearchImages: true,
  forceDemoMode: false,
  onboardingDismissed: false,
  compactLayout: false,
  avatarId: 'nova',
  customAvatarUrl: '',
};

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

/**
 * Migrates older SlideCraft LocalStorage presentations cleanly to the unified 16:9 element-coordinate model
 * so existing user projects are never discarded or broken.
 */
function normalizeProject(proj) {
  if (!proj || !proj.presentation || !Array.isArray(proj.presentation.slides)) {
    return proj;
  }
  const themeId = proj.presentation.theme || proj.requirements?.theme || 'editorial';
  const language = proj.requirements?.language || proj.presentation?.language || 'English';
  const total = proj.presentation.slides.length;
  const normalizedSlides = proj.presentation.slides.map((s, idx) => ({
    ...s,
    id: s.id || `slide-${idx + 1}`,
    slideNumber: idx + 1,
    elements: ensureSlideElements(s, idx, total, themeId, proj.presentation.title || proj.title, language),
  }));
  return {
    ...proj,
    approved: proj.approved ?? true,
    presentation: {
      ...proj.presentation,
      theme: themeId,
      slides: normalizedSlides,
    },
  };
}

const StoreContext = createContext(null);

export function SlideCraftProvider({ children }) {
  const [projects, setProjects] = useState(() => {
    const loaded = readStorage(STORAGE_KEYS.projects, []);
    return Array.isArray(loaded) ? loaded.map(normalizeProject) : [];
  });
  const [activeProjectId, setActiveProjectId] = useState(() =>
    readStorage(STORAGE_KEYS.activeId, null)
  );
  const [preferences, setPreferences] = useState(() => ({
    ...DEFAULT_PREFS,
    ...readStorage(STORAGE_KEYS.prefs, {}),
  }));
  const [user, setUser] = useState(() => readStorage(STORAGE_KEYS.user, null));
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState('login');
  const [testCaseResults, setTestCaseResults] = useState(() =>
    readStorage(STORAGE_KEYS.testResults, [])
  );
  const [activityLog, setActivityLog] = useState(() => readStorage(STORAGE_KEYS.activity, []));
  const [exportHistory, setExportHistory] = useState(() =>
    readStorage(STORAGE_KEYS.exports, [])
  );
  const [serverHealth, setServerHealth] = useState({
    aiConfigured: false,
    demoMode: true,
    model: 'gemini-2.5-flash',
    checked: false,
    reachable: true,
  });

  // Apply Appearance & Accessibility preferences dynamically
  useEffect(() => {
    const root = document.documentElement;
    const prefersDark =
      window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    const effectiveTheme =
      preferences.themeMode === 'system'
        ? prefersDark
          ? 'dark'
          : 'light'
        : preferences.themeMode || 'light';

    root.setAttribute('data-theme', effectiveTheme);
    root.setAttribute('data-reduced-motion', String(Boolean(preferences.reducedMotion)));
    root.setAttribute(
      'data-font-scale',
      preferences.fontSizePreference === 'large' ? 'large' : 'standard'
    );
    if (preferences.accentColor) {
      root.style.setProperty('--accent-primary', preferences.accentColor);
    }
  }, [
    preferences.themeMode,
    preferences.reducedMotion,
    preferences.fontSizePreference,
    preferences.accentColor,
  ]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.projects, JSON.stringify(projects));
  }, [projects]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.activeId, JSON.stringify(activeProjectId));
  }, [activeProjectId]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.prefs, JSON.stringify(preferences));
  }, [preferences]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user));
  }, [user]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.testResults, JSON.stringify(testCaseResults));
  }, [testCaseResults]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.activity, JSON.stringify(activityLog));
  }, [activityLog]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.exports, JSON.stringify(exportHistory));
  }, [exportHistory]);

  const refreshHealth = useCallback(async () => {
    try {
      const data = await api.getHealth();
      setServerHealth({
        aiConfigured: Boolean(data.aiConfigured),
        demoMode: Boolean(data.demoMode),
        model: data.model || 'gemini-2.5-flash',
        checked: true,
        reachable: true,
      });
    } catch {
      setServerHealth((prev) => ({
        ...prev,
        checked: true,
        reachable: false,
        demoMode: true,
      }));
    }
  }, []);

  // Rehydrate user session if token exists
  // The server may still be starting when the page loads (npm run dev starts both at once),
  // so keep re-checking health every 3s until the server answers.
  useEffect(() => {
    if (serverHealth.checked && serverHealth.reachable) return undefined;
    const timer = setInterval(refreshHealth, 3000);
    return () => clearInterval(timer);
  }, [serverHealth.checked, serverHealth.reachable, refreshHealth]);

  useEffect(() => {
    refreshHealth();
    const token = getAuthToken();
    if (token) {
      api
        .authMe()
        .then((res) => {
          if (res?.user) {
            setUser(res.user);
            if (Array.isArray(res.projects) && res.projects.length > 0) {
              setProjects(res.projects.map(normalizeProject));
            }
          }
        })
        .catch(() => {
          setAuthToken('');
          setUser(null);
        });
    }
  }, [refreshHealth]);

  const logActivity = useCallback((action, detail, stage = 'Studio') => {
    const entry = {
      id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      action,
      detail,
      stage,
      timestamp: new Date().toISOString(),
    };
    setActivityLog((prev) => [entry, ...prev].slice(0, 60));
  }, []);

  const openAuthModal = useCallback((mode = 'login') => {
    setAuthModalMode(mode);
    setAuthModalOpen(true);
  }, []);

  const signup = useCallback(
    async (details) => {
      const res = await api.authSignup({
        ...details,
        preferredLanguage: preferences.defaultLanguage,
        defaultTheme: preferences.defaultTheme,
        guestProjects: projects,
      });
      setAuthToken(res.token);
      setUser(res.user);
      if (Array.isArray(res.projects)) {
        setProjects(res.projects.map(normalizeProject));
      }
      logActivity('Account created', res.user.email, 'Account');
      return res.user;
    },
    [logActivity, preferences.defaultLanguage, preferences.defaultTheme, projects]
  );

  const login = useCallback(
    async (credentials) => {
      const res = await api.authLogin(credentials);
      setAuthToken(res.token);
      setUser(res.user);
      // Merge existing local guest decks cleanly with account decks
      if (Array.isArray(res.projects) && res.projects.length > 0) {
        const remoteIds = new Set(res.projects.map((p) => p.id));
        const localOnly = projects.filter((p) => !remoteIds.has(p.id));
        const combined = [...res.projects, ...localOnly].map(normalizeProject);
        setProjects(combined);
        if (localOnly.length > 0) {
          api.importRemoteProjects(localOnly).catch(() => {});
        }
      } else if (projects.length > 0) {
        api.importRemoteProjects(projects).catch(() => {});
      }
      if (res.user?.settings) {
        setPreferences((prev) => ({ ...prev, ...res.user.settings }));
      }
      logActivity('Signed in', res.user.email, 'Account');
      return res.user;
    },
    [logActivity, projects]
  );

  const logout = useCallback(async () => {
    try {
      await api.authLogout();
    } catch {
      // ignore network fail on logout
    }
    setAuthToken('');
    setUser(null);
    setProjects([]);
    setActiveProjectId(null);
    setActivityLog([]);
    setExportHistory([]);
    try {
      localStorage.removeItem(STORAGE_KEYS.projects);
      localStorage.removeItem(STORAGE_KEYS.activeId);
      localStorage.removeItem(STORAGE_KEYS.activity);
      localStorage.removeItem(STORAGE_KEYS.exports);
    } catch {
      // ignore storage errors
    }
  }, []);

  const updateProfile = useCallback(
    async (patch) => {
      if (!user) {
        setPreferences((prev) => ({
          ...prev,
          avatarId: patch.avatarId ?? prev.avatarId,
          customAvatarUrl: patch.customAvatarUrl ?? prev.customAvatarUrl,
          defaultLanguage: patch.preferredLanguage ?? prev.defaultLanguage,
          defaultTheme: patch.defaultTheme ?? prev.defaultTheme,
        }));
        return null;
      }
      const res = await api.authUpdateProfile(patch);
      if (res?.user) {
        setUser(res.user);
        setPreferences((prev) => ({
          ...prev,
          avatarId: res.user.avatarId || prev.avatarId,
          customAvatarUrl: res.user.customAvatarUrl || '',
          defaultLanguage: res.user.preferredLanguage || prev.defaultLanguage,
          defaultTheme: res.user.defaultTheme || prev.defaultTheme,
          ...(res.user.settings || {}),
        }));
      }
      return res.user;
    },
    [user]
  );

  const createOrSelectDraftProject = useCallback(
    (requirements) => {
      const now = new Date().toISOString();
      const newProj = {
        id: `proj-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: requirements.topic || 'Untitled Presentation',
        requirements: {
          theme: preferences.defaultTheme || 'editorial',
          ...requirements,
        },
        brief: null,
        prompts: { v1: null, v2: null, v3: null },
        presentation: null,
        validation: null,
        approved: true,
        approvedAt: now,
        status: 'Draft',
        createdAt: now,
        updatedAt: now,
      };
      setProjects((prev) => [newProj, ...prev]);
      setActiveProjectId(newProj.id);
      if (user) api.saveRemoteProject(newProj).catch(() => {});
      logActivity('Created presentation project', newProj.title, 'Requirements');
      return newProj;
    },
    [logActivity, preferences.defaultTheme, user]
  );

  const updateProject = useCallback(
    (projectId, updater) => {
      let updatedSnapshot = null;
      setProjects((prev) =>
        prev.map((p) => {
          if (p.id !== projectId) return p;
          const patch = typeof updater === 'function' ? updater(p) : updater;
          updatedSnapshot = normalizeProject({
            ...p,
            ...patch,
            updatedAt: new Date().toISOString(),
          });
          return updatedSnapshot;
        })
      );
      if (user && updatedSnapshot) {
        api.saveRemoteProject(updatedSnapshot).catch(() => {});
      }
    },
    [user]
  );

  const renameProject = useCallback(
    (projectId, nextTitle) => {
      const clean = String(nextTitle || '').trim();
      if (!clean) return;
      updateProject(projectId, (p) => ({
        title: clean,
        presentation: p.presentation ? { ...p.presentation, title: clean } : null,
      }));
      if (user) api.updateRemoteProject(projectId, { title: clean }).catch(() => {});
      logActivity('Renamed presentation', clean, 'Library');
    },
    [logActivity, updateProject, user]
  );

  const duplicateProject = useCallback(
    (projectId) => {
      const source = projects.find((p) => p.id === projectId);
      if (!source) return null;
      const now = new Date().toISOString();
      const copy = normalizeProject({
        ...JSON.parse(JSON.stringify(source)),
        id: `proj-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: `${source.title} (Copy)`,
        createdAt: now,
        updatedAt: now,
      });
      setProjects((prev) => [copy, ...prev]);
      setActiveProjectId(copy.id);
      if (user) api.saveRemoteProject(copy).catch(() => {});
      logActivity('Duplicated presentation', copy.title, 'Library');
      return copy;
    },
    [projects, logActivity, user]
  );

  const deleteProject = useCallback(
    (projectId) => {
      const target = projects.find((p) => p.id === projectId);
      setProjects((prev) => prev.filter((p) => p.id !== projectId));
      setActiveProjectId((curr) => (curr === projectId ? null : curr));
      if (user) api.deleteRemoteProject(projectId).catch(() => {});
      if (target) {
        logActivity('Deleted presentation', target.title, 'Library');
      }
    },
    [projects, logActivity, user]
  );

  const recordExport = useCallback(
    (project, filename) => {
      const entry = {
        id: `exp-${Date.now()}`,
        projectId: project.id,
        title: project.presentation?.title || project.title,
        slideCount: project.presentation?.slides?.length || 0,
        filename,
        exportedAt: new Date().toISOString(),
        mode: project.presentation?.mode || 'demo',
      };
      setExportHistory((prev) => [entry, ...prev].slice(0, 30));
      updateProject(project.id, { status: 'Exported' });
      logActivity('Exported PPTX file', `${filename} (${entry.slideCount} slides)`, 'Export');
    },
    [logActivity, updateProject]
  );

  const clearAllProjects = useCallback(() => {
    setProjects([]);
    setActiveProjectId(null);
    setTestCaseResults([]);
    setActivityLog([]);
    setExportHistory([]);
  }, []);

  const activeProject = projects.find((p) => p.id === activeProjectId) || null;
  // Used only for showing the "demo" badge/banner in the UI.
  const effectiveDemoMode = preferences.forceDemoMode || !serverHealth.aiConfigured;
  // Sent to the server: ONLY the user's own Settings switch. The server itself decides
  // whether a Gemini/Groq key exists, so a slow/failed health check can never force templates.
  const forceDemoRequest = Boolean(preferences.forceDemoMode);
  const totalPromptsOptimised = projects.filter((p) =>
    Boolean(p.prompts?.v3 || p.prompts?.v2 || p.prompts?.v1)
  ).length;

  return (
    <StoreContext.Provider
      value={{
        projects,
        totalPromptsOptimised,
        activeProject,
        activeProjectId,
        setActiveProjectId,
        preferences,
        setPreferences,
        user,
        isAuthenticated: Boolean(user),
        authModalOpen,
        setAuthModalOpen,
        authModalMode,
        setAuthModalMode,
        openAuthModal,
        signup,
        login,
        logout,
        updateProfile,
        testCaseResults,
        setTestCaseResults,
        activityLog,
        exportHistory,
        serverHealth,
        effectiveDemoMode,
        forceDemoRequest,
        refreshHealth,
        createOrSelectDraftProject,
        updateProject,
        renameProject,
        duplicateProject,
        deleteProject,
        recordExport,
        logActivity,
        clearAllProjects,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useSlideCraftStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useSlideCraftStore must be used inside SlideCraftProvider');
  }
  return ctx;
}
