import { create } from 'zustand';
import { api } from '@/lib/api';
import type { Flashcard, Note, NoteGenerationResult, NoteInput } from '@shared/types';

interface NotesState {
  notes: Note[];
  activeNoteId: number | null;
  flashcards: Flashcard[];
  generated: NoteGenerationResult | null;
  loading: boolean;
  fetchNotes: (courseId?: number) => Promise<void>;
  selectNote: (id: number | null) => Promise<void>;
  createNote: (input: NoteInput) => Promise<Note>;
  updateNote: (id: number, input: Partial<NoteInput>) => Promise<void>;
  removeNote: (id: number) => Promise<void>;
  generateFromContent: (content: string) => Promise<NoteGenerationResult>;
  saveFlashcard: (noteId: number, front: string, back: string) => Promise<void>;
  removeFlashcard: (id: number) => Promise<void>;
}

export const useNotesStore = create<NotesState>((set, get) => ({
  notes: [],
  activeNoteId: null,
  flashcards: [],
  generated: null,
  loading: false,

  fetchNotes: async (courseId) => {
    set({ loading: true });
    const notes = await api.notes.list(courseId);
    set({ notes, loading: false });
  },

  selectNote: async (id) => {
    set({ activeNoteId: id, flashcards: [] });
    if (id !== null) {
      const flashcards = await api.flashcards.listByNote(id);
      set({ flashcards });
    }
  },

  createNote: async (input) => {
    const note = await api.notes.create(input);
    set({ notes: [note, ...get().notes] });
    return note;
  },

  updateNote: async (id, input) => {
    const updated = await api.notes.update(id, input);
    set({ notes: get().notes.map((n) => (n.id === id ? updated : n)) });
  },

  removeNote: async (id) => {
    await api.notes.remove(id);
    set({ notes: get().notes.filter((n) => n.id !== id) });
    if (get().activeNoteId === id) {
      set({ activeNoteId: null, flashcards: [] });
    }
  },

  generateFromContent: async (content) => {
    const generated = await api.notes.generate(content);
    set({ generated });
    return generated;
  },

  saveFlashcard: async (noteId, front, back) => {
    const flashcard = await api.flashcards.create(noteId, front, back);
    set({ flashcards: [...get().flashcards, flashcard] });
  },

  removeFlashcard: async (id) => {
    await api.flashcards.remove(id);
    set({ flashcards: get().flashcards.filter((f) => f.id !== id) });
  },
}));
