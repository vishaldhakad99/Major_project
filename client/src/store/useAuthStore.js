import { create } from 'zustand';
import api, { TOKEN_STORAGE_KEY } from '../services/api';
import { disconnectSocket } from '../services/socket';

export const useAuthStore = create((set, get) => ({
  user: null,
  token: localStorage.getItem(TOKEN_STORAGE_KEY) || null,
  loading: false,
  initialized: false,

  setUser: (user) => set({ user }),

  fetchMe: async ({ silent = true } = {}) => {
    try {
      const res = await api.get('/auth/me', { silent });
      set({ user: res.data.user, initialized: true });
      return res.data.user;
    } catch {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      set({ user: null, token: null, initialized: true });
      return null;
    }
  },

  login: async (email, password) => {
    set({ loading: true });
    try {
      const res = await api.post('/auth/login', { email, password });
      const { token, user } = res.data;
      if (token) {
        localStorage.setItem(TOKEN_STORAGE_KEY, token);
      }
      set({ user, token, loading: false, initialized: true });
      return user;
    } catch (err) {
      set({ loading: false });
      throw err;
    }
  },

  register: async (payload) => {
    set({ loading: true });
    try {
      const res = await api.post('/auth/register', payload);
      const { token, user } = res.data;
      if (token) {
        localStorage.setItem(TOKEN_STORAGE_KEY, token);
      }
      set({ user, token, loading: false, initialized: true });
      return user;
    } catch (err) {
      set({ loading: false });
      throw err;
    }
  },

  logout: async () => {
    try {
      await api.post('/auth/logout', {}, { silent: true });
    } catch {
      // Ignore network errors during logout
    }
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    disconnectSocket();
    set({ user: null, token: null, initialized: true });
  },

  refreshBalance: async () => {
    const current = get().user;
    if (!current) return null;
    return get().fetchMe({ silent: true });
  },
}));
