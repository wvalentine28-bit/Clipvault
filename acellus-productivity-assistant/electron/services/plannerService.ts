import { buildSchedule, type PlannerAssignmentInput } from '../../shared/planner';
import type { PlannerResult } from '../../shared/types';
import { listAssignments } from '../db/repositories/assignments';
import { listCourses } from '../db/repositories/courses';
import { todayDateString } from '../db/util';

export function generatePlan(daysAhead: number, dailyCapacityMinutes: number): PlannerResult {
  const courses = new Map(listCourses().map((c) => [c.id, c]));
  const assignments: PlannerAssignmentInput[] = listAssignments()
    .filter((a) => courses.has(a.courseId))
    .map((a) => ({ ...a, courseName: courses.get(a.courseId)!.name }));

  return buildSchedule(assignments, {
    todayDate: todayDateString(),
    daysAhead,
    dailyCapacityMinutes,
  });
}
