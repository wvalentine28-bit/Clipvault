import { addDays, diffInCalendarDays } from './dateUtils';
import type {
  AnalyticsSummary,
  Course,
  DailyProgressPoint,
  ProductivityTrendPoint,
  SubjectTimeBreakdown,
} from './types';

export interface AnalyticsComputeInput {
  today: string;
  dailyMinutes: { day: string; minutes: number }[];
  lessonsCompletedByDay: { day: string; count: number }[];
  sessionCountByDay: { day: string; count: number }[];
  subjectMinutes: { subject: string; color: string; minutes: number }[];
  averageLessonDurationMinutes: number;
  studyDays: string[];
  courses: Course[];
}

function fillDailySeries(
  today: string,
  days: number,
  minutesByDay: Map<string, number>,
  lessonsByDay: Map<string, number>,
): DailyProgressPoint[] {
  const points: DailyProgressPoint[] = [];
  for (let i = days - 1; i >= 0; i -= 1) {
    const date = addDays(today, -i);
    points.push({
      date,
      minutes: Math.round((minutesByDay.get(date) ?? 0) * 10) / 10,
      lessonsCompleted: lessonsByDay.get(date) ?? 0,
    });
  }
  return points;
}

function rollupByBucket(
  points: DailyProgressPoint[],
  bucketOf: (date: string) => string,
  bucketCount: number,
): DailyProgressPoint[] {
  const buckets = new Map<string, DailyProgressPoint>();
  for (const point of points) {
    const key = bucketOf(point.date);
    const existing = buckets.get(key);
    if (existing) {
      existing.minutes += point.minutes;
      existing.lessonsCompleted += point.lessonsCompleted;
    } else {
      buckets.set(key, {
        date: key,
        minutes: point.minutes,
        lessonsCompleted: point.lessonsCompleted,
      });
    }
  }
  return [...buckets.values()]
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-bucketCount)
    .map((p) => ({ ...p, minutes: Math.round(p.minutes * 10) / 10 }));
}

function weekStart(date: string): string {
  const d = new Date(`${date}T00:00:00.000Z`);
  const day = d.getUTCDay();
  const diff = (day + 6) % 7; // Monday-anchored week
  return addDays(date, -diff);
}

function monthStart(date: string): string {
  return `${date.slice(0, 7)}-01`;
}

function computeStreaks(
  studyDaysDesc: string[],
  today: string,
): { current: number; longest: number } {
  if (studyDaysDesc.length === 0) return { current: 0, longest: 0 };
  const sortedAsc = [...studyDaysDesc].sort((a, b) => a.localeCompare(b));

  let longest = 1;
  let run = 1;
  for (let i = 1; i < sortedAsc.length; i += 1) {
    if (diffInCalendarDays(sortedAsc[i], sortedAsc[i - 1]) === 1) {
      run += 1;
    } else {
      longest = Math.max(longest, run);
      run = 1;
    }
  }
  longest = Math.max(longest, run);

  const daySet = new Set(studyDaysDesc);
  let current = 0;
  let cursor = daySet.has(today) ? today : addDays(today, -1);
  while (daySet.has(cursor)) {
    current += 1;
    cursor = addDays(cursor, -1);
  }

  return { current, longest };
}

export function computeAnalyticsSummary(input: AnalyticsComputeInput): AnalyticsSummary {
  const minutesByDay = new Map(input.dailyMinutes.map((r) => [r.day, r.minutes]));
  const lessonsByDay = new Map(input.lessonsCompletedByDay.map((r) => [r.day, r.count]));
  const sessionCountMap = new Map(input.sessionCountByDay.map((r) => [r.day, r.count]));

  const daily = fillDailySeries(input.today, 14, minutesByDay, lessonsByDay);
  const last90 = fillDailySeries(input.today, 90, minutesByDay, lessonsByDay);
  const weekly = rollupByBucket(last90, weekStart, 8);
  const monthly = rollupByBucket(last90, monthStart, 6);

  const trends: ProductivityTrendPoint[] = daily.map((point) => {
    const sessionsCount = sessionCountMap.get(point.date) ?? 0;
    return {
      date: point.date,
      sessionsCount,
      averageSessionMinutes:
        sessionsCount > 0 ? Math.round((point.minutes / sessionsCount) * 10) / 10 : 0,
    };
  });

  const subjectBreakdown: SubjectTimeBreakdown[] = input.subjectMinutes.map((s) => ({
    subject: s.subject,
    minutes: Math.round(s.minutes * 10) / 10,
    color: s.color,
  }));

  const subjectStats = new Map<string, { total: number; completed: number }>();
  for (const course of input.courses) {
    if (course.totalLessons <= 0) continue;
    const stat = subjectStats.get(course.subject) ?? { total: 0, completed: 0 };
    stat.total += course.totalLessons;
    stat.completed += course.completedLessons;
    subjectStats.set(course.subject, stat);
  }
  const subjectsNeedingAttention = [...subjectStats.entries()]
    .map(([subject, stat]) => ({ subject, completionRate: stat.completed / stat.total }))
    .filter((s) => s.completionRate < 0.6)
    .sort((a, b) => a.completionRate - b.completionRate);

  const { current, longest } = computeStreaks(input.studyDays, input.today);

  return {
    daily,
    weekly,
    monthly,
    subjectBreakdown,
    trends,
    averageLessonDurationMinutes: Math.round(input.averageLessonDurationMinutes * 10) / 10,
    subjectsNeedingAttention,
    currentStreakDays: current,
    longestStreakDays: longest,
  };
}
