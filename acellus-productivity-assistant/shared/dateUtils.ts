export function toISODate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function addDays(dateStr: string, days: number): string {
  const date = new Date(`${dateStr}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return toISODate(date);
}

/** Number of calendar days between two YYYY-MM-DD dates (a - b). */
export function diffInCalendarDays(dateStr: string, fromDateStr: string): number {
  const date = new Date(`${dateStr}T00:00:00.000Z`);
  const from = new Date(`${fromDateStr}T00:00:00.000Z`);
  return Math.round((date.getTime() - from.getTime()) / (1000 * 60 * 60 * 24));
}
