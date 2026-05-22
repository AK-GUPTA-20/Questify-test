import { create } from 'zustand';
import { authService } from '../services/authService.js';

export const useAuthStore = create((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,

  setUser: (user) => set({ user, isAuthenticated: !!user, isLoading: false }),
  clearAuth: () => set({ user: null, isAuthenticated: false, isLoading: false }),

  checkAuth: async () => {
    set({ isLoading: true });
    try {
      const res = await authService.getMe();
      set({ user: res.data.user, isAuthenticated: true, isLoading: false });
    } catch {
      set({ user: null, isAuthenticated: false, isLoading: false });
    }
  },

  login: async (credentials) => {
    const res = await authService.login(credentials);
    set({ user: res.data.user, isAuthenticated: true });
    return res.data;
  },

  register: async (data) => {
    const res = await authService.register(data);
    set({ user: res.data.user, isAuthenticated: true });
    return res.data;
  },

  logout: async () => {
    await authService.logout();
    set({ user: null, isAuthenticated: false });
  },

  updateUser: (updates) => set(state => ({ user: { ...state.user, ...updates } })),
}));
