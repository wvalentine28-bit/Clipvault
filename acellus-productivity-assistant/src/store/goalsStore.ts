import { create } from 'zustand';
import { api } from '@/lib/api';
import type { Goal, GoalInput } from '@shared/types';

interface GoalsState {
  today: Goal | null;
  history: Goal[];
  fetchToday: () => Promise<void>;
  fetchHistory: () => Promise<void>;
  setToday: (input: GoalInput) => Promise<void>;
}

export const useGoalsStore = create<GoalsState>((set) => ({
  today: null,
  history: [],

  fetchToday: async () => {
    const today = await api.goals.today();
    set({ today });
  },

  fetchHistory: async () => {
    const history = await api.goals.list();
    set({ history });
  },

  setToday: async (input) => {
    const goal = await api.goals.upsert(input);
    set({ today: goal });
  },
}));
