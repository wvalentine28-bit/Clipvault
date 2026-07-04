import { getDb } from '../connection';
import { nowIso } from '../util';
import type { Reminder, ReminderInput } from '../../../shared/types';

interface ReminderRow {
  id: number;
  title: string;
  remind_at: string;
  note: string | null;
  done: number;
  created_at: string;
}

function toReminder(row: ReminderRow): Reminder {
  return {
    id: row.id,
    title: row.title,
    remindAt: row.remind_at,
    note: row.note,
    done: Boolean(row.done),
    createdAt: row.created_at,
  };
}

export function listReminders(): Reminder[] {
  const rows = getDb()
    .prepare('SELECT * FROM reminders ORDER BY remind_at ASC')
    .all() as ReminderRow[];
  return rows.map(toReminder);
}

export function createReminder(input: ReminderInput): Reminder {
  const result = getDb()
    .prepare(
      `INSERT INTO reminders (title, remind_at, note, done, created_at)
       VALUES (@title, @remindAt, @note, 0, @createdAt)`,
    )
    .run({
      title: input.title,
      remindAt: input.remindAt,
      note: input.note ?? null,
      createdAt: nowIso(),
    });

  const row = getDb()
    .prepare('SELECT * FROM reminders WHERE id = ?')
    .get(Number(result.lastInsertRowid)) as ReminderRow | undefined;
  if (!row) throw new Error('Failed to create reminder');
  return toReminder(row);
}

export function toggleReminder(id: number, done: boolean): Reminder {
  getDb()
    .prepare('UPDATE reminders SET done = ? WHERE id = ?')
    .run(done ? 1 : 0, id);
  const row = getDb().prepare('SELECT * FROM reminders WHERE id = ?').get(id) as
    ReminderRow | undefined;
  if (!row) throw new Error(`Reminder ${id} not found`);
  return toReminder(row);
}

export function removeReminder(id: number): void {
  getDb().prepare('DELETE FROM reminders WHERE id = ?').run(id);
}
