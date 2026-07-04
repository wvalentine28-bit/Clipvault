import { create } from 'zustand';
import { api } from '@/lib/api';
import type { Course, CourseInput } from '@shared/types';

interface CoursesState {
  courses: Course[];
  loading: boolean;
  error: string | null;
  fetchCourses: () => Promise<void>;
  createCourse: (input: CourseInput) => Promise<Course>;
  updateCourse: (id: number, input: Partial<CourseInput>) => Promise<void>;
  removeCourse: (id: number) => Promise<void>;
}

export const useCoursesStore = create<CoursesState>((set, get) => ({
  courses: [],
  loading: false,
  error: null,

  fetchCourses: async () => {
    set({ loading: true, error: null });
    try {
      const courses = await api.courses.list();
      set({ courses, loading: false });
    } catch (error) {
      set({ loading: false, error: (error as Error).message });
    }
  },

  createCourse: async (input) => {
    const course = await api.courses.create(input);
    set({ courses: [...get().courses, course] });
    return course;
  },

  updateCourse: async (id, input) => {
    const updated = await api.courses.update(id, input);
    set({ courses: get().courses.map((c) => (c.id === id ? updated : c)) });
  },

  removeCourse: async (id) => {
    await api.courses.remove(id);
    set({ courses: get().courses.filter((c) => c.id !== id) });
  },
}));
