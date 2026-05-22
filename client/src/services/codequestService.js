import api from './api.js';

export const codequestService = {
  startSession: (data) => api.post('/api/codequest/start', data),
  nextPhase: (data) => api.post('/api/codequest/next-phase', data),
  execute: (data) => api.post('/api/codequest/execute', data),
  getSession: (id) => api.get(`/api/codequest/session/${id}`),
};
