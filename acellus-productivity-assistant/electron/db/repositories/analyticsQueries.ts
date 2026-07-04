import { getDb } from '../connection';

export interface DailyMinutesRow {
  day: string;
  minutes: number;
}

export interface SubjectMinutesRow {
  subject: string;
  color: string;
  minutes: number;
}

/** Sums session duration per calendar day (local date derived from the ISO started_at). */
export function queryDailyMinutesSince(sinceIso: string): DailyMinutesRow[] {
  return getDb()
    .prepare(
      `SELECT substr(started_at, 1, 10) AS day, SUM(duration_seconds) / 60.0 AS minutes
       FROM study_sessions
       WHERE started_at >= ? AND ended_at IS NOT NULL
       GROUP BY day
       ORDER BY day ASC`,
    )
    .all(sinceIso) as DailyMinutesRow[];
}

export function queryLessonsCompletedByDay(sinceIso: string): { day: string; count: number }[] {
  return getDb()
    .prepare(
      `SELECT substr(completed_at, 1, 10) AS day, COUNT(*) AS count
       FROM assignments
       WHERE completed = 1 AND completed_at >= ?
       GROUP BY day`,
    )
    .all(sinceIso) as { day: string; count: number }[];
}

export function querySubjectBreakdown(sinceIso: string): SubjectMinutesRow[] {
  return getDb()
    .prepare(
      `SELECT c.subject AS subject, c.color AS color, SUM(s.duration_seconds) / 60.0 AS minutes
       FROM study_sessions s
       JOIN courses c ON c.id = s.course_id
       WHERE s.started_at >= ? AND s.ended_at IS NOT NULL
       GROUP BY c.subject, c.color
       ORDER BY minutes DESC`,
    )
    .all(sinceIso) as SubjectMinutesRow[];
}

export function queryAverageLessonDurationMinutes(): number {
  const row = getDb()
    .prepare(
      `SELECT AVG(duration_seconds) / 60.0 AS avgMinutes
       FROM study_sessions
       WHERE kind = 'lesson' AND ended_at IS NOT NULL`,
    )
    .get() as { avgMinutes: number | null };
  return row?.avgMinutes ?? 0;
}

export function querySessionCountByDay(sinceIso: string): { day: string; count: number }[] {
  return getDb()
    .prepare(
      `SELECT substr(started_at, 1, 10) AS day, COUNT(*) AS count
       FROM study_sessions
       WHERE started_at >= ? AND ended_at IS NOT NULL
       GROUP BY day`,
    )
    .all(sinceIso) as { day: string; count: number }[];
}

export function queryDistinctStudyDays(sinceIso: string): string[] {
  const rows = getDb()
    .prepare(
      `SELECT DISTINCT substr(started_at, 1, 10) AS day
       FROM study_sessions
       WHERE started_at >= ? AND ended_at IS NOT NULL
       ORDER BY day DESC`,
    )
    .all(sinceIso) as { day: string }[];
  return rows.map((r) => r.day);
}
