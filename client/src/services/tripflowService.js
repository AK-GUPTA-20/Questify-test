import api from './api.js';

export const tripflowService = {
  createPlan: (data) => api.post('/api/tripflow/plan', data),
  savePlanData: (data) => api.post('/api/tripflow/plan/save', data),
  getSession: (id) => api.get(`/api/tripflow/session/${id}`),
};
