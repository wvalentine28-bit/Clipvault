import { describe, expect, it } from 'vitest';
import { computeAnalyticsSummary } from '@shared/analyticsCompute';
import type { Course } from '@shared/types';

function makeCourse(overrides: Partial<Course>): Course {
  return {
    id: 1,
    name: 'Algebra II',
    subject: 'Math',
    color: '#3987e5',
    totalLessons: 10,
    completedLessons: 0,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  };
}

describe('computeAnalyticsSummary', () => {
  const today = '2026-07-04';

  it('fills in zero-minute days when there is no session data', () => {
    const summary = computeAnalyticsSummary({
      today,
      dailyMinutes: [],
      lessonsCompletedByDay: [],
      sessionCountByDay: [],
      subjectMinutes: [],
      averageLessonDurationMinutes: 0,
      studyDays: [],
      courses: [],
    });
    expect(summary.daily).toHaveLength(14);
    expect(summary.daily.every((d) => d.minutes === 0)).toBe(true);
    expect(summary.currentStreakDays).toBe(0);
    expect(summary.longestStreakDays).toBe(0);
  });

  it('computes current and longest streaks from consecutive study days', () => {
    const summary = computeAnalyticsSummary({
      today,
      dailyMinutes: [],
      lessonsCompletedByDay: [],
      sessionCountByDay: [],
      subjectMinutes: [],
      averageLessonDurationMinutes: 0,
      studyDays: ['2026-07-04', '2026-07-03', '2026-07-02', '2026-06-28'],
      courses: [],
    });
    expect(summary.currentStreakDays).toBe(3);
    expect(summary.longestStreakDays).toBe(3);
  });

  it('flags subjects below the completion threshold as needing attention', () => {
    const summary = computeAnalyticsSummary({
      today,
      dailyMinutes: [],
      lessonsCompletedByDay: [],
      sessionCountByDay: [],
      subjectMinutes: [],
      averageLessonDurationMinutes: 0,
      studyDays: [],
      courses: [
        makeCourse({ subject: 'Math', totalLessons: 10, completedLessons: 1 }),
        makeCourse({ id: 2, subject: 'Science', totalLessons: 10, completedLessons: 9 }),
      ],
    });
    const subjects = summary.subjectsNeedingAttention.map((s) => s.subject);
    expect(subjects).toContain('Math');
    expect(subjects).not.toContain('Science');
  });

  it('carries subject minutes through to the breakdown', () => {
    const summary = computeAnalyticsSummary({
      today,
      dailyMinutes: [],
      lessonsCompletedByDay: [],
      sessionCountByDay: [],
      subjectMinutes: [{ subject: 'Math', color: '#3987e5', minutes: 45 }],
      averageLessonDurationMinutes: 0,
      studyDays: [],
      courses: [],
    });
    expect(summary.subjectBreakdown).toEqual([{ subject: 'Math', color: '#3987e5', minutes: 45 }]);
  });
});
