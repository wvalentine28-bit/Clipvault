import { useEffect, useState } from 'react';
import { Sparkles, Trash2 } from 'lucide-react';
import { useNotesStore } from '@/store/notesStore';

export function NoteEditor(): JSX.Element {
  const activeNoteId = useNotesStore((s) => s.activeNoteId);
  const notes = useNotesStore((s) => s.notes);
  const updateNote = useNotesStore((s) => s.updateNote);
  const removeNote = useNotesStore((s) => s.removeNote);
  const generateFromContent = useNotesStore((s) => s.generateFromContent);

  const activeNote = notes.find((n) => n.id === activeNoteId) ?? null;

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    setTitle(activeNote?.title ?? '');
    setContent(activeNote?.content ?? '');
  }, [activeNote?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!activeNote) {
    return (
      <div className="panel flex h-full items-center justify-center p-8 text-sm text-slate-500">
        Select or create a note to get started.
      </div>
    );
  }

  async function handleSave(): Promise<void> {
    if (!activeNote) return;
    await updateNote(activeNote.id, { title, content });
  }

  async function handleGenerate(): Promise<void> {
    if (!content.trim()) return;
    setGenerating(true);
    try {
      await handleSave();
      await generateFromContent(content);
    } finally {
      setGenerating(false);
    }
  }

  return (
    <div className="panel flex h-full flex-col p-4">
      <div className="mb-3 flex items-center gap-2">
        <input
          className="input flex-1 text-base font-medium"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onBlur={() => void handleSave()}
          placeholder="Note title"
        />
        <button
          type="button"
          className="btn-secondary"
          onClick={() => void handleGenerate()}
          disabled={generating}
        >
          <Sparkles size={14} />
          {generating ? 'Generating…' : 'Generate materials'}
        </button>
        <button
          type="button"
          onClick={() => void removeNote(activeNote.id)}
          className="text-slate-600 hover:text-red-400"
          aria-label="Delete note"
        >
          <Trash2 size={16} />
        </button>
      </div>
      <textarea
        className="input min-h-[280px] flex-1 resize-none font-mono text-sm leading-relaxed"
        value={content}
        onChange={(e) => setContent(e.target.value)}
        onBlur={() => void handleSave()}
        placeholder={
          'Type or paste your own notes here.\n\nTip: lines like "Term: Definition" or "Q: ... / A: ..." become flashcards automatically.'
        }
      />
    </div>
  );
}
