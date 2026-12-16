'use client';

import { create } from 'zustand';
import { apiFetch } from './api';

export const useAuthStore = create((set) => ({
  user: null,
  status: 'idle',
  error: null,
  pending: false,

  setUser: (user) => set({ user }),

  fetchMe: async () => {
    set({ status: 'loading', error: null });
    try {
      const data = await apiFetch('/api/auth/me');
      set({ user: data.user, status: 'authenticated' });
      return data.user;
    } catch (error) {
      set({ user: null, status: 'anonymous' });
      return null;
    }
  },

  login: async (identifier, password) => {
    set({ pending: true, error: null });
    try {
      const data = await apiFetch('/api/auth/login', {
        method: 'POST',
        body: { identifier, password },
      });
      set({ user: data.user, status: 'authenticated', error: null });
      return data.user;
    } catch (error) {
      set({ user: null, status: 'anonymous', error: error.message });
      throw error;
    } finally {
      set({ pending: false });
    }
  },

  register: async (payload) => {
    set({ pending: true, error: null });
    try {
      const data = await apiFetch('/api/auth/register', {
        method: 'POST',
        body: payload,
      });
      set({ user: data.user, status: 'authenticated', error: null });
      return data.user;
    } catch (error) {
      set({ user: null, status: 'anonymous', error: error.message });
      throw error;
    } finally {
      set({ pending: false });
    }
  },

  logout: async () => {
    try {
      await apiFetch('/api/auth/logout', { method: 'POST' });
    } finally {
      set({ user: null, status: 'anonymous', error: null });
    }
  },

  clearError: () => set({ error: null }),
}));
