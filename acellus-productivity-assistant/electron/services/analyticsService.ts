import { computeAnalyticsSummary } from '../../shared/analyticsCompute';
import type { AnalyticsSummary } from '../../shared/types';
import { addDays } from '../../shared/dateUtils';
import {
  queryAverageLessonDurationMinutes,
  queryDailyMinutesSince,
  queryDistinctStudyDays,
  queryLessonsCompletedByDay,
  querySessionCountByDay,
  querySubjectBreakdown,
} from '../db/repositories/analyticsQueries';
import { listCourses } from '../db/repositories/courses';
import { todayDateString } from '../db/util';

export function getAnalyticsSummary(): AnalyticsSummary {
  const today = todayDateString();
  const ninetyDaysAgo = `${addDays(today, -90)}T00:00:00.000Z`;
  const thirtyDaysAgo = `${addDays(today, -30)}T00:00:00.000Z`;

  return computeAnalyticsSummary({
    today,
    dailyMinutes: queryDailyMinutesSince(ninetyDaysAgo),
    lessonsCompletedByDay: queryLessonsCompletedByDay(ninetyDaysAgo),
    sessionCountByDay: querySessionCountByDay(ninetyDaysAgo),
    subjectMinutes: querySubjectBreakdown(thirtyDaysAgo),
    averageLessonDurationMinutes: queryAverageLessonDurationMinutes(),
    studyDays: queryDistinctStudyDays(ninetyDaysAgo),
    courses: listCourses(),
  });
}
