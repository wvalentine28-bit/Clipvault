import { Plus } from 'lucide-react';
import { useNotesStore } from '@/store/notesStore';
import { cn } from '@/lib/cn';

export function NoteList(): JSX.Element {
  const notes = useNotesStore((s) => s.notes);
  const activeNoteId = useNotesStore((s) => s.activeNoteId);
  const selectNote = useNotesStore((s) => s.selectNote);
  const createNote = useNotesStore((s) => s.createNote);

  async function handleCreate(): Promise<void> {
    const note = await createNote({
      courseId: null,
      title: 'Untitled note',
      content: '',
      tags: [],
    });
    await selectNote(note.id);
  }

  return (
    <div className="panel flex h-full flex-col p-3">
      <button
        type="button"
        onClick={() => void handleCreate()}
        className="btn-secondary mb-2 w-full"
      >
        <Plus size={14} />
        New note
      </button>
      <div className="flex-1 space-y-1 overflow-y-auto">
        {notes.map((note) => (
          <button
            key={note.id}
            type="button"
            onClick={() => void selectNote(note.id)}
            className={cn(
              'block w-full truncate rounded-lg px-2.5 py-2 text-left text-sm',
              activeNoteId === note.id
                ? 'bg-accent/15 text-accent-soft'
                : 'text-slate-300 hover:bg-surface-overlay',
            )}
          >
            {note.title || 'Untitled note'}
          </button>
        ))}
        {notes.length === 0 && <p className="px-2 py-4 text-xs text-slate-500">No notes yet.</p>}
      </div>
    </div>
  );
}
