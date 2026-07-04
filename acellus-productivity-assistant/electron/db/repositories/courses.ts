import { getDb } from '../connection';
import { nowIso } from '../util';
import type { Course, CourseInput } from '../../../shared/types';

interface CourseRow {
  id: number;
  name: string;
  subject: string;
  color: string;
  total_lessons: number;
  completed_lessons: number;
  created_at: string;
  updated_at: string;
}

function toCourse(row: CourseRow): Course {
  return {
    id: row.id,
    name: row.name,
    subject: row.subject,
    color: row.color,
    totalLessons: row.total_lessons,
    completedLessons: row.completed_lessons,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function listCourses(): Course[] {
  const rows = getDb()
    .prepare('SELECT * FROM courses ORDER BY created_at ASC')
    .all() as CourseRow[];
  return rows.map(toCourse);
}

export function getCourse(id: number): Course | null {
  const row = getDb().prepare('SELECT * FROM courses WHERE id = ?').get(id) as
    CourseRow | undefined;
  return row ? toCourse(row) : null;
}

export function createCourse(input: CourseInput): Course {
  const now = nowIso();
  const result = getDb()
    .prepare(
      `INSERT INTO courses (name, subject, color, total_lessons, completed_lessons, created_at, updated_at)
       VALUES (@name, @subject, @color, @totalLessons, @completedLessons, @createdAt, @updatedAt)`,
    )
    .run({
      name: input.name,
      subject: input.subject,
      color: input.color,
      totalLessons: input.totalLessons,
      completedLessons: input.completedLessons ?? 0,
      createdAt: now,
      updatedAt: now,
    });
  const course = getCourse(Number(result.lastInsertRowid));
  if (!course) throw new Error('Failed to create course');
  return course;
}

export function updateCourse(id: number, input: Partial<CourseInput>): Course {
  const existing = getCourse(id);
  if (!existing) throw new Error(`Course ${id} not found`);

  const merged = { ...existing, ...input, updatedAt: nowIso() };
  getDb()
    .prepare(
      `UPDATE courses
       SET name = @name, subject = @subject, color = @color,
           total_lessons = @totalLessons, completed_lessons = @completedLessons,
           updated_at = @updatedAt
       WHERE id = @id`,
    )
    .run({
      id,
      name: merged.name,
      subject: merged.subject,
      color: merged.color,
      totalLessons: merged.totalLessons,
      completedLessons: merged.completedLessons,
      updatedAt: merged.updatedAt,
    });
  const updated = getCourse(id);
  if (!updated) throw new Error(`Course ${id} not found after update`);
  return updated;
}

export function removeCourse(id: number): void {
  getDb().prepare('DELETE FROM courses WHERE id = ?').run(id);
}
