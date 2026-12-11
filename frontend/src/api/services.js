import { apiRequest } from './client';

export const authApi = {
  register: (data) =>
    apiRequest('/auth/register', { method: 'POST', body: data, skipAuth: true }),
  login: (data) =>
    apiRequest('/auth/login', { method: 'POST', body: data, skipAuth: true }),
  getMe: () => apiRequest('/auth/me'),
  updateMe: (data) => apiRequest('/auth/me', { method: 'PUT', body: data }),
};

export const repoApi = {
  list: () => apiRequest('/repositories'),
  getById: (id) => apiRequest(`/repositories/${id}`),
  add: (githubUrl) =>
    apiRequest('/repositories', { method: 'POST', body: { githubUrl } }),
  index: (id) => apiRequest(`/repositories/${id}/index`, { method: 'POST' }),
  remove: (id) => apiRequest(`/repositories/${id}`, { method: 'DELETE' }),
};

export const chatApi = {
  ask: ({ repositoryId, question, chatId }) =>
    apiRequest('/chat/ask', {
      method: 'POST',
      body: { repositoryId, question, ...(chatId ? { chatId } : {}) },
    }),
  listHistory: () => apiRequest('/chat/history'),
  getRepoHistory: (repositoryId) =>
    apiRequest(`/chat/history/${repositoryId}`),
};
