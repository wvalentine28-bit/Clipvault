import { create } from 'zustand';
import { api } from '@/lib/api';
import type { SessionKind, StudySession } from '@shared/types';

interface SessionsState {
  active: StudySession | null;
  history: StudySession[];
  loading: boolean;
  fetchActive: () => Promise<void>;
  fetchHistory: (limit?: number) => Promise<void>;
  start: (input: {
    courseId?: number | null;
    assignmentId?: number | null;
    kind: SessionKind;
  }) => Promise<StudySession>;
  stop: (notes?: string) => Promise<void>;
}

export const useSessionsStore = create<SessionsState>((set, get) => ({
  active: null,
  history: [],
  loading: false,

  fetchActive: async () => {
    const active = await api.sessions.active();
    set({ active });
  },

  fetchHistory: async (limit) => {
    set({ loading: true });
    const history = await api.sessions.list(limit);
    set({ history, loading: false });
  },

  start: async (input) => {
    const session = await api.sessions.start(input);
    set({ active: session });
    return session;
  },

  stop: async (notes) => {
    const current = get().active;
    if (!current) return;
    const stopped = await api.sessions.stop(current.id, notes);
    set({ active: null, history: [stopped, ...get().history] });
  },
}));
