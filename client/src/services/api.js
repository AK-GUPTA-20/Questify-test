import axios from 'axios';

const api = axios.create({
  baseURL: '',             // Empty = relative URLs, routed through Vite proxy
  withCredentials: true,   // Critical for httpOnly cookies
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
});

// Request interceptor — cookies are sent automatically
api.interceptors.request.use(
  (config) => config,
  (error) => Promise.reject(error)
);

// Response interceptor — handle 401 globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Clear auth store and redirect
      import('../store/authStore.js')
        .then((m) => {
          m.useAuthStore.getState().clearAuth();
        })
        .catch(() => {});
      if (window.location.pathname !== '/login' && window.location.pathname !== '/register') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
