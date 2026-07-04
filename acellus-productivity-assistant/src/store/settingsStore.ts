import { create } from 'zustand';
import { api } from '@/lib/api';
import type { AppSettings } from '@shared/types';

function applyTheme(theme: AppSettings['theme']): void {
  const root = document.documentElement;
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const isDark = theme === 'dark' || (theme === 'system' && prefersDark);
  root.classList.toggle('dark', isDark);
  root.dataset.theme = isDark ? 'dark' : 'light';
}

interface SettingsState {
  settings: AppSettings | null;
  loading: boolean;
  fetchSettings: () => Promise<void>;
  updateSettings: (patch: Partial<AppSettings>) => Promise<void>;
}

export const useSettingsStore = create<SettingsState>((set) => ({
  settings: null,
  loading: false,

  fetchSettings: async () => {
    set({ loading: true });
    const settings = await api.settings.get();
    applyTheme(settings.theme);
    set({ settings, loading: false });
  },

  updateSettings: async (patch) => {
    const settings = await api.settings.update(patch);
    applyTheme(settings.theme);
    set({ settings });
  },
}));
