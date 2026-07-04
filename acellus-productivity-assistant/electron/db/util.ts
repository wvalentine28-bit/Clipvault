export function nowIso(): string {
  return new Date().toISOString();
}

export function todayDateString(date: Date = new Date()): string {
  return date.toISOString().slice(0, 10);
}
