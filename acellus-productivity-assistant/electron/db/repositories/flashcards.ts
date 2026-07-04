import { getDb } from '../connection';
import { nowIso } from '../util';
import type { Flashcard } from '../../../shared/types';

interface FlashcardRow {
  id: number;
  note_id: number;
  front: string;
  back: string;
  created_at: string;
}

function toFlashcard(row: FlashcardRow): Flashcard {
  return {
    id: row.id,
    noteId: row.note_id,
    front: row.front,
    back: row.back,
    createdAt: row.created_at,
  };
}

export function listFlashcardsByNote(noteId: number): Flashcard[] {
  const rows = getDb()
    .prepare('SELECT * FROM flashcards WHERE note_id = ? ORDER BY created_at ASC')
    .all(noteId) as FlashcardRow[];
  return rows.map(toFlashcard);
}

export function createFlashcard(noteId: number, front: string, back: string): Flashcard {
  const result = getDb()
    .prepare(
      'INSERT INTO flashcards (note_id, front, back, created_at) VALUES (@noteId, @front, @back, @createdAt)',
    )
    .run({ noteId, front, back, createdAt: nowIso() });

  const row = getDb()
    .prepare('SELECT * FROM flashcards WHERE id = ?')
    .get(Number(result.lastInsertRowid)) as FlashcardRow | undefined;
  if (!row) throw new Error('Failed to create flashcard');
  return toFlashcard(row);
}

export function removeFlashcard(id: number): void {
  getDb().prepare('DELETE FROM flashcards WHERE id = ?').run(id);
}
