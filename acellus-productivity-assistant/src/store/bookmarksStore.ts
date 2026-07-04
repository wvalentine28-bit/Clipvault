import { create } from 'zustand';
import { api } from '@/lib/api';
import type { Bookmark, BookmarkInput, Reminder, ReminderInput } from '@shared/types';

interface BookmarksState {
  bookmarks: Bookmark[];
  reminders: Reminder[];
  fetchBookmarks: () => Promise<void>;
  createBookmark: (input: BookmarkInput) => Promise<void>;
  removeBookmark: (id: number) => Promise<void>;
  fetchReminders: () => Promise<void>;
  createReminder: (input: ReminderInput) => Promise<void>;
  toggleReminder: (id: number, done: boolean) => Promise<void>;
  removeReminder: (id: number) => Promise<void>;
}

export const useBookmarksStore = create<BookmarksState>((set, get) => ({
  bookmarks: [],
  reminders: [],

  fetchBookmarks: async () => {
    const bookmarks = await api.bookmarks.list();
    set({ bookmarks });
  },

  createBookmark: async (input) => {
    const bookmark = await api.bookmarks.create(input);
    set({ bookmarks: [bookmark, ...get().bookmarks] });
  },

  removeBookmark: async (id) => {
    await api.bookmarks.remove(id);
    set({ bookmarks: get().bookmarks.filter((b) => b.id !== id) });
  },

  fetchReminders: async () => {
    const reminders = await api.reminders.list();
    set({ reminders });
  },

  createReminder: async (input) => {
    const reminder = await api.reminders.create(input);
    set({ reminders: [...get().reminders, reminder] });
  },

  toggleReminder: async (id, done) => {
    const updated = await api.reminders.toggle(id, done);
    set({ reminders: get().reminders.map((r) => (r.id === id ? updated : r)) });
  },

  removeReminder: async (id) => {
    await api.reminders.remove(id);
    set({ reminders: get().reminders.filter((r) => r.id !== id) });
  },
}));
