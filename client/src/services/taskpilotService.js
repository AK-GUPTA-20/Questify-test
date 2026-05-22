import api from './api.js';

export const taskpilotService = {
  createPlan: (data) => api.post('/api/taskpilot/plan', data),
  savePlanData: (data) => api.post('/api/taskpilot/plan/save', data),
  toggleStep: (sessionId, stepId, status) => api.patch(`/api/taskpilot/session/${sessionId}/step`, { stepId, status }),
  breakdownStep: (stepId, sessionId) => api.post(`/api/taskpilot/step/${stepId}/breakdown`, { sessionId }),
  logPomodoro: (sessionId, stepId) => api.post(`/api/taskpilot/session/${sessionId}/step/${stepId}/pomodoro`),
  getSession: (id) => api.get(`/api/taskpilot/session/${id}`),
};
