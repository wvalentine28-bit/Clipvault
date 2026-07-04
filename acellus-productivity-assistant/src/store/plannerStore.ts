import { create } from 'zustand';
import { api } from '@/lib/api';
import type { PlannerResult } from '@shared/types';

interface PlannerState {
  result: PlannerResult | null;
  loading: boolean;
  daysAhead: number;
  dailyCapacityMinutes: number;
  setDaysAhead: (days: number) => void;
  setDailyCapacityMinutes: (minutes: number) => void;
  generate: () => Promise<void>;
}

export const usePlannerStore = create<PlannerState>((set, get) => ({
  result: null,
  loading: false,
  daysAhead: 7,
  dailyCapacityMinutes: 90,

  setDaysAhead: (days) => set({ daysAhead: days }),
  setDailyCapacityMinutes: (minutes) => set({ dailyCapacityMinutes: minutes }),

  generate: async () => {
    set({ loading: true });
    const { daysAhead, dailyCapacityMinutes } = get();
    const result = await api.planner.generate(daysAhead, dailyCapacityMinutes);
    set({ result, loading: false });
  },
}));
