import { create } from 'zustand';
import { api } from '@/lib/api';
import type { AnalyticsSummary } from '@shared/types';

interface AnalyticsState {
  summary: AnalyticsSummary | null;
  loading: boolean;
  fetchSummary: () => Promise<void>;
}

export const useAnalyticsStore = create<AnalyticsState>((set) => ({
  summary: null,
  loading: false,

  fetchSummary: async () => {
    set({ loading: true });
    const summary = await api.analytics.summary();
    set({ summary, loading: false });
  },
}));
