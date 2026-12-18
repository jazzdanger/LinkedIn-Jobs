const TOKEN_KEY = 'linkedin_jobs_token';

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

async function request(path, options = {}) {
  const token = getToken();
  const isFormData = options.body instanceof FormData;

  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {})
  };

  const res = await fetch(`/api${path}`, {
    ...options,
    headers
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.message || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}

export const api = {
  // Auth
  authConfig: () => request('/auth/config'),
  login: (body) => request('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  register: (body) => request('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  googleLogin: (credential) =>
    request('/auth/google', { method: 'POST', body: JSON.stringify({ credential }) }),
  me: () => request('/auth/me'),

  // Profile & Resume
  getProfile: () => request('/profile'),
  updateProfile: (body) => request('/profile', { method: 'PUT', body: JSON.stringify(body) }),
  addExperience: (body) => request('/profile/experiences', { method: 'POST', body: JSON.stringify(body) }),
  deleteExperience: (id) => request(`/profile/experiences/${id}`, { method: 'DELETE' }),
  addEducation: (body) => request('/profile/education', { method: 'POST', body: JSON.stringify(body) }),
  deleteEducation: (id) => request(`/profile/education/${id}`, { method: 'DELETE' }),
  uploadResume: (formData) => request('/profile/resume/upload', { method: 'POST', body: formData }),
  updateResumeText: (body) => request('/profile/resume/text', { method: 'PUT', body: JSON.stringify(body) }),
  getResumes: () => request('/profile/resumes'),
  activateResume: (id) => request(`/profile/resumes/${id}/activate`, { method: 'POST' }),
  deleteResume: (id) => request(`/profile/resumes/${id}`, { method: 'DELETE' }),
  downloadResume: async (id, fallbackName = 'resume.txt') => {
    const token = getToken();
    const url = id ? `/api/profile/resume/download/${id}` : '/api/profile/resume/download';
    const res = await fetch(url, {
      headers: token ? { Authorization: `Bearer ${token}` } : {}
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.message || 'Download failed');
    }
    const blob = await res.blob();
    const objectUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = objectUrl;
    a.download = fallbackName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(objectUrl);
  },

  // Jobs & AI Recommendations
  getJobs: (params = {}) => {
    const qs = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== '' && v !== null)
    ).toString();
    return request(`/jobs${qs ? `?${qs}` : ''}`);
  },
  getAiRecommendations: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/jobs/ai-recommendations${qs ? `?${qs}` : ''}`);
  },
  getSavedJobs: () => request('/jobs/saved'),
  getJob: (id) => request(`/jobs/${id}`),
  toggleStarJob: (id) => request(`/jobs/${id}/star`, { method: 'POST' }),

  // Applications Hub
  getApplicationsHub: () => request('/applications/hub'),
  saveApplicationDraft: (jobId, body) =>
    request(`/applications/${jobId}/draft`, { method: 'POST', body: JSON.stringify(body) }),
  oneClickComplete: (jobId, body = {}) =>
    request(`/applications/${jobId}/one-click-complete`, { method: 'POST', body: JSON.stringify(body) }),
  simulateLiveUpdate: (appId) =>
    request(`/applications/${appId}/simulate-live-update`, { method: 'POST' }),
  deleteApplication: (appId) => request(`/applications/${appId}`, { method: 'DELETE' }),

  // Feed & Notifications
  getFeed: () => request('/feed'),
  createPost: (body) => request('/feed', { method: 'POST', body: JSON.stringify(body) }),
  likePost: (id) => request(`/feed/${id}/like`, { method: 'POST' }),
  commentPost: (id, text) => request(`/feed/${id}/comment`, { method: 'POST', body: JSON.stringify({ text }) }),
  getNotifications: () => request('/notifications'),
  markAllNotificationsRead: () => request('/notifications/mark-all-read', { method: 'POST' })
};
