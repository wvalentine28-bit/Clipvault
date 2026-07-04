import { getDb } from '../connection';
import { nowIso } from '../util';
import type { SessionKind, StudySession } from '../../../shared/types';

interface SessionRow {
  id: number;
  course_id: number | null;
  assignment_id: number | null;
  kind: SessionKind;
  started_at: string;
  ended_at: string | null;
  duration_seconds: number;
  notes: string | null;
}

function toSession(row: SessionRow): StudySession {
  return {
    id: row.id,
    courseId: row.course_id,
    assignmentId: row.assignment_id,
    kind: row.kind,
    startedAt: row.started_at,
    endedAt: row.ended_at,
    durationSeconds: row.duration_seconds,
    notes: row.notes,
  };
}

export function listSessions(limit = 200): StudySession[] {
  const rows = getDb()
    .prepare('SELECT * FROM study_sessions ORDER BY started_at DESC LIMIT ?')
    .all(limit) as SessionRow[];
  return rows.map(toSession);
}

export function getSession(id: number): StudySession | null {
  const row = getDb().prepare('SELECT * FROM study_sessions WHERE id = ?').get(id) as
    SessionRow | undefined;
  return row ? toSession(row) : null;
}

export function getActiveSession(): StudySession | null {
  const row = getDb()
    .prepare('SELECT * FROM study_sessions WHERE ended_at IS NULL ORDER BY started_at DESC LIMIT 1')
    .get() as SessionRow | undefined;
  return row ? toSession(row) : null;
}

export function startSession(input: {
  courseId?: number | null;
  assignmentId?: number | null;
  kind: SessionKind;
}): StudySession {
  const now = nowIso();
  const result = getDb()
    .prepare(
      `INSERT INTO study_sessions (course_id, assignment_id, kind, started_at, ended_at, duration_seconds, notes)
       VALUES (@courseId, @assignmentId, @kind, @startedAt, NULL, 0, NULL)`,
    )
    .run({
      courseId: input.courseId ?? null,
      assignmentId: input.assignmentId ?? null,
      kind: input.kind,
      startedAt: now,
    });
  const created = getSession(Number(result.lastInsertRowid));
  if (!created) throw new Error('Failed to start session');
  return created;
}

export function stopSession(id: number, notes?: string): StudySession {
  const existing = getSession(id);
  if (!existing) throw new Error(`Session ${id} not found`);
  if (existing.endedAt) return existing;

  const endedAt = nowIso();
  const durationSeconds = Math.max(
    0,
    Math.round((new Date(endedAt).getTime() - new Date(existing.startedAt).getTime()) / 1000),
  );

  getDb()
    .prepare(
      'UPDATE study_sessions SET ended_at = @endedAt, duration_seconds = @durationSeconds, notes = @notes WHERE id = @id',
    )
    .run({ id, endedAt, durationSeconds, notes: notes ?? existing.notes ?? null });

  const updated = getSession(id);
  if (!updated) throw new Error(`Session ${id} not found after stop`);
  return updated;
}
