import { getDb } from '../connection';
import { nowIso } from '../util';
import type { Note, NoteInput } from '../../../shared/types';

interface NoteRow {
  id: number;
  course_id: number | null;
  title: string;
  content: string;
  tags: string;
  created_at: string;
  updated_at: string;
}

function toNote(row: NoteRow): Note {
  let tags: string[] = [];
  try {
    tags = JSON.parse(row.tags);
  } catch {
    tags = [];
  }
  return {
    id: row.id,
    courseId: row.course_id,
    title: row.title,
    content: row.content,
    tags,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function listNotes(courseId?: number): Note[] {
  const db = getDb();
  const rows = (
    courseId
      ? db.prepare('SELECT * FROM notes WHERE course_id = ? ORDER BY updated_at DESC').all(courseId)
      : db.prepare('SELECT * FROM notes ORDER BY updated_at DESC').all()
  ) as NoteRow[];
  return rows.map(toNote);
}

export function getNote(id: number): Note | null {
  const row = getDb().prepare('SELECT * FROM notes WHERE id = ?').get(id) as NoteRow | undefined;
  return row ? toNote(row) : null;
}

export function createNote(input: NoteInput): Note {
  const now = nowIso();
  const result = getDb()
    .prepare(
      `INSERT INTO notes (course_id, title, content, tags, created_at, updated_at)
       VALUES (@courseId, @title, @content, @tags, @createdAt, @updatedAt)`,
    )
    .run({
      courseId: input.courseId,
      title: input.title,
      content: input.content,
      tags: JSON.stringify(input.tags ?? []),
      createdAt: now,
      updatedAt: now,
    });
  const created = getNote(Number(result.lastInsertRowid));
  if (!created) throw new Error('Failed to create note');
  return created;
}

export function updateNote(id: number, input: Partial<NoteInput>): Note {
  const existing = getNote(id);
  if (!existing) throw new Error(`Note ${id} not found`);
  const merged = { ...existing, ...input, updatedAt: nowIso() };

  getDb()
    .prepare(
      `UPDATE notes SET course_id = @courseId, title = @title, content = @content, tags = @tags, updated_at = @updatedAt
       WHERE id = @id`,
    )
    .run({
      id,
      courseId: merged.courseId,
      title: merged.title,
      content: merged.content,
      tags: JSON.stringify(merged.tags ?? []),
      updatedAt: merged.updatedAt,
    });

  const updated = getNote(id);
  if (!updated) throw new Error(`Note ${id} not found after update`);
  return updated;
}

export function removeNote(id: number): void {
  getDb().prepare('DELETE FROM notes WHERE id = ?').run(id);
}
