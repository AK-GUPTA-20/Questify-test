import api from './api.js';

export const sessionService = {
  getAll: (params) => api.get('/api/sessions', { params }),
  getOne: (id) => api.get(`/api/sessions/${id}`),
  delete: (id) => api.delete(`/api/sessions/${id}`),
  toggleFavourite: (id) => api.patch(`/api/sessions/${id}/favourite`),
  share: (id) => api.post(`/api/sessions/${id}/share`),
  getShared: (token) => api.get(`/api/sessions/share/${token}`),
};
