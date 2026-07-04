import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { useNotesStore } from '@/store/notesStore';

export function FlashcardReview(): JSX.Element | null {
  const flashcards = useNotesStore((s) => s.flashcards);
  const activeNoteId = useNotesStore((s) => s.activeNoteId);
  const removeFlashcard = useNotesStore((s) => s.removeFlashcard);
  const [flipped, setFlipped] = useState<Set<number>>(new Set());

  if (activeNoteId === null || flashcards.length === 0) return null;

  function toggle(id: number): void {
    setFlipped((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <div className="panel space-y-3 p-4">
      <h3 className="label">Review sheet ({flashcards.length} cards)</h3>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {flashcards.map((card) => (
          <div
            key={card.id}
            className="group relative rounded-lg border border-surface-border p-3 hover:border-accent/50"
          >
            <button
              type="button"
              onClick={() => toggle(card.id)}
              className="w-full text-left text-sm"
            >
              <span className="text-slate-200">
                {flipped.has(card.id) ? card.back : card.front}
              </span>
              <span className="mt-1 block text-[10px] uppercase tracking-wide text-slate-600">
                {flipped.has(card.id) ? 'Answer · click to flip' : 'Question · click to flip'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => void removeFlashcard(card.id)}
              className="absolute right-2 top-2 text-slate-600 opacity-0 hover:text-red-400 group-hover:opacity-100"
              aria-label="Delete flashcard"
            >
              <Trash2 size={13} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
