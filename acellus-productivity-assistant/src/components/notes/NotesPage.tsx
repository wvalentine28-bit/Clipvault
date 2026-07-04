import { useEffect } from 'react';
import { useNotesStore } from '@/store/notesStore';
import { NoteList } from '@/components/notes/NoteList';
import { NoteEditor } from '@/components/notes/NoteEditor';
import { GeneratedMaterials } from '@/components/notes/GeneratedMaterials';
import { FlashcardReview } from '@/components/notes/FlashcardReview';

export function NotesPage(): JSX.Element {
  const fetchNotes = useNotesStore((s) => s.fetchNotes);

  useEffect(() => {
    void fetchNotes();
  }, [fetchNotes]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-50">Smart Notes</h1>
        <p className="text-sm text-slate-500">
          Organize your own notes into summaries, flashcards, and review sheets — all stored
          locally.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-[220px_1fr]" style={{ minHeight: 360 }}>
        <NoteList />
        <NoteEditor />
      </div>

      <GeneratedMaterials />
      <FlashcardReview />
    </div>
  );
}
