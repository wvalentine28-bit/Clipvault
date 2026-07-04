import { create } from 'zustand';
import { api } from '@/lib/api';
import type { Assignment, AssignmentInput } from '@shared/types';

interface AssignmentsState {
  assignments: Assignment[];
  loading: boolean;
  error: string | null;
  fetchAssignments: (courseId?: number) => Promise<void>;
  createAssignment: (input: AssignmentInput) => Promise<Assignment>;
  updateAssignment: (id: number, input: Partial<AssignmentInput>) => Promise<void>;
  removeAssignment: (id: number) => Promise<void>;
  setCompleted: (id: number, completed: boolean) => Promise<void>;
}

export const useAssignmentsStore = create<AssignmentsState>((set, get) => ({
  assignments: [],
  loading: false,
  error: null,

  fetchAssignments: async (courseId) => {
    set({ loading: true, error: null });
    try {
      const assignments = await api.assignments.list(courseId);
      set({ assignments, loading: false });
    } catch (error) {
      set({ loading: false, error: (error as Error).message });
    }
  },

  createAssignment: async (input) => {
    const assignment = await api.assignments.create(input);
    set({ assignments: [...get().assignments, assignment] });
    return assignment;
  },

  updateAssignment: async (id, input) => {
    const updated = await api.assignments.update(id, input);
    set({ assignments: get().assignments.map((a) => (a.id === id ? updated : a)) });
  },

  removeAssignment: async (id) => {
    await api.assignments.remove(id);
    set({ assignments: get().assignments.filter((a) => a.id !== id) });
  },

  setCompleted: async (id, completed) => {
    const updated = await api.assignments.complete(id, completed);
    set({ assignments: get().assignments.map((a) => (a.id === id ? updated : a)) });
  },
}));
