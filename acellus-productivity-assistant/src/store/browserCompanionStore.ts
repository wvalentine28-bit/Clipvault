import { create } from 'zustand';
import { api } from '@/lib/api';
import type { BrowserCompanionStatus, DownloadEntry } from '@shared/types';

interface BrowserCompanionState {
  status: BrowserCompanionStatus;
  downloads: DownloadEntry[];
  lastScreenshotPath: string | null;
  busy: boolean;
  open: (url: string) => Promise<void>;
  navigate: (url: string) => Promise<void>;
  highlightSelection: (color?: string) => Promise<boolean>;
  screenshot: () => Promise<void>;
  close: () => Promise<void>;
  refreshStatus: () => Promise<void>;
  refreshDownloads: () => Promise<void>;
}

export const useBrowserCompanionStore = create<BrowserCompanionState>((set) => ({
  status: { running: false, currentUrl: null },
  downloads: [],
  lastScreenshotPath: null,
  busy: false,

  open: async (url) => {
    set({ busy: true });
    const status = await api.browserCompanion.open(url);
    set({ status, busy: false });
  },

  navigate: async (url) => {
    set({ busy: true });
    const status = await api.browserCompanion.navigate(url);
    set({ status, busy: false });
  },

  highlightSelection: async (color) => {
    const { highlighted } = await api.browserCompanion.highlightSelection(color);
    return highlighted;
  },

  screenshot: async () => {
    const { filePath } = await api.browserCompanion.screenshot();
    set({ lastScreenshotPath: filePath });
  },

  close: async () => {
    const status = await api.browserCompanion.close();
    set({ status });
  },

  refreshStatus: async () => {
    const status = await api.browserCompanion.status();
    set({ status });
  },

  refreshDownloads: async () => {
    const downloads = await api.browserCompanion.listDownloads();
    set({ downloads });
  },
}));
