import { getDb } from '../connection';
import { nowIso, todayDateString } from '../util';
import type { Goal, GoalInput } from '../../../shared/types';

interface GoalRow {
  id: number;
  date: string;
  target_minutes: number;
  target_lessons: number;
  created_at: string;
}

function toGoal(row: GoalRow): Goal {
  return {
    id: row.id,
    date: row.date,
    targetMinutes: row.target_minutes,
    targetLessons: row.target_lessons,
    createdAt: row.created_at,
  };
}

export function listGoals(): Goal[] {
  const rows = getDb().prepare('SELECT * FROM goals ORDER BY date DESC').all() as GoalRow[];
  return rows.map(toGoal);
}

export function getGoalByDate(date: string): Goal | null {
  const row = getDb().prepare('SELECT * FROM goals WHERE date = ?').get(date) as
    GoalRow | undefined;
  return row ? toGoal(row) : null;
}

export function getTodayGoal(): Goal | null {
  return getGoalByDate(todayDateString());
}

export function upsertGoal(input: GoalInput): Goal {
  const existing = getGoalByDate(input.date);
  if (existing) {
    getDb()
      .prepare(
        'UPDATE goals SET target_minutes = @targetMinutes, target_lessons = @targetLessons WHERE id = @id',
      )
      .run({
        id: existing.id,
        targetMinutes: input.targetMinutes,
        targetLessons: input.targetLessons,
      });
    const updated = getGoalByDate(input.date);
    if (!updated) throw new Error('Failed to update goal');
    return updated;
  }

  const result = getDb()
    .prepare(
      `INSERT INTO goals (date, target_minutes, target_lessons, created_at)
       VALUES (@date, @targetMinutes, @targetLessons, @createdAt)`,
    )
    .run({
      date: input.date,
      targetMinutes: input.targetMinutes,
      targetLessons: input.targetLessons,
      createdAt: nowIso(),
    });

  const created = getDb()
    .prepare('SELECT * FROM goals WHERE id = ?')
    .get(Number(result.lastInsertRowid)) as GoalRow | undefined;
  if (!created) throw new Error('Failed to create goal');
  return toGoal(created);
}
