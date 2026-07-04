import { getDb } from '../connection';
import { nowIso } from '../util';
import type { Bookmark, BookmarkInput } from '../../../shared/types';

interface BookmarkRow {
  id: number;
  course_id: number | null;
  title: string;
  url: string;
  lesson_name: string | null;
  created_at: string;
}

function toBookmark(row: BookmarkRow): Bookmark {
  return {
    id: row.id,
    courseId: row.course_id,
    title: row.title,
    url: row.url,
    lessonName: row.lesson_name,
    createdAt: row.created_at,
  };
}

export function listBookmarks(): Bookmark[] {
  const rows = getDb()
    .prepare('SELECT * FROM bookmarks ORDER BY created_at DESC')
    .all() as BookmarkRow[];
  return rows.map(toBookmark);
}

export function createBookmark(input: BookmarkInput): Bookmark {
  const result = getDb()
    .prepare(
      `INSERT INTO bookmarks (course_id, title, url, lesson_name, created_at)
       VALUES (@courseId, @title, @url, @lessonName, @createdAt)`,
    )
    .run({
      courseId: input.courseId,
      title: input.title,
      url: input.url,
      lessonName: input.lessonName,
      createdAt: nowIso(),
    });

  const row = getDb()
    .prepare('SELECT * FROM bookmarks WHERE id = ?')
    .get(Number(result.lastInsertRowid)) as BookmarkRow | undefined;
  if (!row) throw new Error('Failed to create bookmark');
  return toBookmark(row);
}

export function removeBookmark(id: number): void {
  getDb().prepare('DELETE FROM bookmarks WHERE id = ?').run(id);
}
