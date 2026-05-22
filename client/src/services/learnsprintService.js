import api from './api.js';

export const learnsprintService = {
  createRoadmap: (data) => api.post('/api/learnsprint/roadmap', data),
  saveRoadmapData: (data) => api.post('/api/learnsprint/roadmap/save', data),
  submitQuiz: (data) => api.post('/api/learnsprint/quiz/submit', data),
  completePhase: (sessionId, phaseIndex) => api.patch(`/api/learnsprint/session/${sessionId}/phase/complete`, { sessionId, phaseIndex }),
  getSession: (id) => api.get(`/api/learnsprint/session/${id}`),
  togglePublic: (id) => api.patch(`/api/learnsprint/session/${id}/toggle-public`),
};
