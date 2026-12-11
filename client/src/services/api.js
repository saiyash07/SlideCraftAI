const API_BASE = '/api';

export const AUTH_TOKEN_KEY = 'slidecraft_auth_token_v2';

export function getAuthToken() {
  try {
    return localStorage.getItem(AUTH_TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function setAuthToken(token) {
  try {
    if (token) localStorage.setItem(AUTH_TOKEN_KEY, token);
    else localStorage.removeItem(AUTH_TOKEN_KEY);
  } catch {
    // ignore storage errors
  }
}

async function request(path, options = {}) {
  const token = getAuthToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const errData = await res.json();
      message = errData.error || message;
    } catch {
      // ignore non-json body
    }
    throw new Error(message);
  }

  return res.json();
}

export const api = {
  // Core studio endpoints
  getHealth: () => request('/health'),
  getTestCases: () => request('/test-cases'),
  resolveImages: (query, limit = 8, topic = '') =>
    request(`/resolve-images?q=${encodeURIComponent(query)}&limit=${limit}&topic=${encodeURIComponent(topic)}`),
  refreshSlideImages: (slides, requirements) =>
    request('/refresh-slide-images', {
      method: 'POST',
      body: JSON.stringify({ slides, requirements }),
    }),
  uploadImageAsset: (dataUrl, filename = 'slide-image') =>
    request('/assets/upload', {
      method: 'POST',
      body: JSON.stringify({ dataUrl, filename }),
    }),

  // Generation & Prompt Engineering
  analyseRequirements: (requirements, forceDemo = false) =>
    request('/analyse-requirements', {
      method: 'POST',
      body: JSON.stringify({ requirements, forceDemo }),
    }),
  generatePrompt: (requirements, brief, forceDemo = false) =>
    request('/generate-prompt', {
      method: 'POST',
      body: JSON.stringify({ requirements, brief, forceDemo }),
    }),
  improvePrompt: (requirements, brief, previousPrompt, targetStage, forceDemo = false) =>
    request('/improve-prompt', {
      method: 'POST',
      body: JSON.stringify({ requirements, brief, previousPrompt, targetStage, forceDemo }),
    }),
  scorePrompt: (prompt, requirements) =>
    request('/score-prompt', {
      method: 'POST',
      body: JSON.stringify({ prompt, requirements }),
    }),
  generatePresentation: (requirements, finalPrompt, forceDemo = false) =>
    request('/generate-presentation', {
      method: 'POST',
      body: JSON.stringify({ requirements, finalPrompt, forceDemo }),
    }),
  generateFullPipeline: (requirements, forceDemo = false) =>
    request('/generate-full-pipeline', {
      method: 'POST',
      body: JSON.stringify({ requirements, forceDemo }),
    }),
  regenerateSlide: (requirements, slides, slideIndex, instruction = '', forceDemo = false) =>
    request('/regenerate-slide', {
      method: 'POST',
      body: JSON.stringify({ requirements, slides, slideIndex, instruction, forceDemo }),
    }),
  validatePresentation: (slides, requirements) =>
    request('/validate-presentation', {
      method: 'POST',
      body: JSON.stringify({ slides, requirements }),
    }),
  fixValidation: (requirements, slides, validation, forceDemo = false) =>
    request('/fix-validation', {
      method: 'POST',
      body: JSON.stringify({ requirements, slides, validation, forceDemo }),
    }),
  runTestCases: (testCaseId = null, forceDemo = false) =>
    request('/run-test-cases', {
      method: 'POST',
      body: JSON.stringify({ testCaseId, forceDemo }),
    }),
  exportPresentation: async (presentation, requirements, approved = true) => {
    const res = await fetch(`${API_BASE}/export-presentation`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ presentation, requirements, approved }),
    });
    if (!res.ok) {
      let message = 'Failed to export PowerPoint file';
      try {
        const err = await res.json();
        message = err.error || message;
      } catch {
        // ignore
      }
      throw new Error(message);
    }

    const disposition = res.headers.get('Content-Disposition') || '';
    const match = disposition.match(/filename="([^"]+)"/);
    const filename = match ? match[1] : 'slidecraft-presentation.pptx';
    const blob = await res.blob();
    return { blob, filename };
  },

  // Auth & User Profile
  authSignup: (payload) =>
    request('/auth/signup', { method: 'POST', body: JSON.stringify(payload) }),
  authLogin: (payload) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  authLogout: () =>
    request('/auth/logout', { method: 'POST' }),
  authMe: () => request('/auth/me'),
  authUpdateProfile: (patch) =>
    request('/auth/profile', { method: 'PUT', body: JSON.stringify(patch) }),
  authRequestReset: (email) =>
    request('/auth/request-reset', { method: 'POST', body: JSON.stringify({ email }) }),
  authConfirmReset: (payload) =>
    request('/auth/confirm-reset', { method: 'POST', body: JSON.stringify(payload) }),

  // Per-User Backend Projects
  listRemoteProjects: () => request('/projects'),
  saveRemoteProject: (project) =>
    request('/projects', { method: 'POST', body: JSON.stringify({ project }) }),
  importRemoteProjects: (projects) =>
    request('/projects/import', { method: 'POST', body: JSON.stringify({ projects }) }),
  updateRemoteProject: (id, patch) =>
    request(`/projects/${id}`, { method: 'PUT', body: JSON.stringify(patch) }),
  duplicateRemoteProject: (id) =>
    request(`/projects/${id}/duplicate`, { method: 'POST' }),
  deleteRemoteProject: (id) =>
    request(`/projects/${id}`, { method: 'DELETE' }),
  submitContact: (payload) =>
    request('/contact', { method: 'POST', body: JSON.stringify(payload) }),
};
