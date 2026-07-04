import { useNotesStore } from '@/store/notesStore';

export function GeneratedMaterials(): JSX.Element | null {
  const generated = useNotesStore((s) => s.generated);
  const activeNoteId = useNotesStore((s) => s.activeNoteId);
  const saveFlashcard = useNotesStore((s) => s.saveFlashcard);
  const flashcards = useNotesStore((s) => s.flashcards);

  if (!generated || activeNoteId === null) return null;

  const savedFronts = new Set(flashcards.map((f) => f.front));

  return (
    <div className="panel space-y-4 p-4">
      <div>
        <h3 className="label mb-2">Summary</h3>
        {generated.summary.length === 0 ? (
          <p className="text-sm text-slate-500">Not enough content to summarize.</p>
        ) : (
          <ul className="list-disc space-y-1 pl-4 text-sm text-slate-300">
            {generated.summary.map((sentence) => (
              <li key={sentence}>{sentence}</li>
            ))}
          </ul>
        )}
      </div>

      <div>
        <h3 className="label mb-2">Key terms</h3>
        {generated.keyTerms.length === 0 ? (
          <p className="text-sm text-slate-500">No standout terms detected.</p>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {generated.keyTerms.map((term) => (
              <span
                key={term.term}
                className="rounded-full bg-surface-overlay px-2.5 py-1 text-xs text-slate-300"
                title={term.context}
              >
                {term.term}
              </span>
            ))}
          </div>
        )}
      </div>

      <div>
        <h3 className="label mb-2">Suggested flashcards</h3>
        {generated.flashcards.length === 0 ? (
          <p className="text-sm text-slate-500">
            No flashcards detected. Try &quot;Term: Definition&quot; or &quot;Q: … / A: …&quot;
            lines.
          </p>
        ) : (
          <ul className="space-y-2">
            {generated.flashcards.map((card) => (
              <li
                key={`${card.front}-${card.back}`}
                className="flex items-center justify-between gap-3 rounded-lg border border-surface-border p-2.5"
              >
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm text-slate-200">{card.front}</div>
                  <div className="truncate text-xs text-slate-500">{card.back}</div>
                </div>
                <button
                  type="button"
                  className="btn-ghost text-xs"
                  disabled={savedFronts.has(card.front)}
                  onClick={() => void saveFlashcard(activeNoteId, card.front, card.back)}
                >
                  {savedFronts.has(card.front) ? 'Saved' : 'Save'}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
