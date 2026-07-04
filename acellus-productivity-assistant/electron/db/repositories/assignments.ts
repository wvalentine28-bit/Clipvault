import { getDb } from '../connection';
import { nowIso } from '../util';
import type { Assignment, AssignmentInput, Priority, AssignmentType } from '../../../shared/types';

interface AssignmentRow {
  id: number;
  course_id: number;
  title: string;
  type: AssignmentType;
  due_date: string | null;
  estimated_minutes: number;
  priority: Priority;
  completed: number;
  completed_at: string | null;
  created_at: string;
}

function toAssignment(row: AssignmentRow): Assignment {
  return {
    id: row.id,
    courseId: row.course_id,
    title: row.title,
    type: row.type,
    dueDate: row.due_date,
    estimatedMinutes: row.estimated_minutes,
    priority: row.priority,
    completed: Boolean(row.completed),
    completedAt: row.completed_at,
    createdAt: row.created_at,
  };
}

export function listAssignments(courseId?: number): Assignment[] {
  const db = getDb();
  const rows = (
    courseId
      ? db
          .prepare(
            'SELECT * FROM assignments WHERE course_id = ? ORDER BY due_date IS NULL, due_date ASC',
          )
          .all(courseId)
      : db.prepare('SELECT * FROM assignments ORDER BY due_date IS NULL, due_date ASC').all()
  ) as AssignmentRow[];
  return rows.map(toAssignment);
}

export function getAssignment(id: number): Assignment | null {
  const row = getDb().prepare('SELECT * FROM assignments WHERE id = ?').get(id) as
    AssignmentRow | undefined;
  return row ? toAssignment(row) : null;
}

export function createAssignment(input: AssignmentInput): Assignment {
  const now = nowIso();
  const result = getDb()
    .prepare(
      `INSERT INTO assignments (course_id, title, type, due_date, estimated_minutes, priority, completed, completed_at, created_at)
       VALUES (@courseId, @title, @type, @dueDate, @estimatedMinutes, @priority, 0, NULL, @createdAt)`,
    )
    .run({
      courseId: input.courseId,
      title: input.title,
      type: input.type,
      dueDate: input.dueDate,
      estimatedMinutes: input.estimatedMinutes,
      priority: input.priority,
      createdAt: now,
    });
  const created = getAssignment(Number(result.lastInsertRowid));
  if (!created) throw new Error('Failed to create assignment');
  return created;
}

export function updateAssignment(id: number, input: Partial<AssignmentInput>): Assignment {
  const existing = getAssignment(id);
  if (!existing) throw new Error(`Assignment ${id} not found`);
  const merged = { ...existing, ...input };

  getDb()
    .prepare(
      `UPDATE assignments
       SET course_id = @courseId, title = @title, type = @type, due_date = @dueDate,
           estimated_minutes = @estimatedMinutes, priority = @priority
       WHERE id = @id`,
    )
    .run({
      id,
      courseId: merged.courseId,
      title: merged.title,
      type: merged.type,
      dueDate: merged.dueDate,
      estimatedMinutes: merged.estimatedMinutes,
      priority: merged.priority,
    });

  const updated = getAssignment(id);
  if (!updated) throw new Error(`Assignment ${id} not found after update`);
  return updated;
}

export function setAssignmentCompleted(id: number, completed: boolean): Assignment {
  const existing = getAssignment(id);
  if (!existing) throw new Error(`Assignment ${id} not found`);
  const completedAt = completed ? nowIso() : null;

  getDb()
    .prepare(
      'UPDATE assignments SET completed = @completed, completed_at = @completedAt WHERE id = @id',
    )
    .run({ id, completed: completed ? 1 : 0, completedAt });

  if (completed) {
    getDb()
      .prepare('UPDATE courses SET completed_lessons = completed_lessons + 1 WHERE id = ?')
      .run(existing.courseId);
  } else if (existing.completed) {
    getDb()
      .prepare('UPDATE courses SET completed_lessons = MAX(0, completed_lessons - 1) WHERE id = ?')
      .run(existing.courseId);
  }

  const updated = getAssignment(id);
  if (!updated) throw new Error(`Assignment ${id} not found after completion update`);
  return updated;
}

export function removeAssignment(id: number): void {
  getDb().prepare('DELETE FROM assignments WHERE id = ?').run(id);
}
