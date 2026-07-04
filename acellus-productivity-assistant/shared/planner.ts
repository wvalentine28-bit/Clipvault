import type { Assignment, DailySchedule, PlannerResult, Priority, ScheduledBlock } from './types';
import { addDays, diffInCalendarDays } from './dateUtils';

const PRIORITY_WEIGHT: Record<Priority, number> = { high: 0, medium: 1, low: 2 };

export interface PlannerAssignmentInput extends Assignment {
  courseName: string;
}

/**
 * Greedily distributes incomplete assignments across the coming days, favoring
 * higher priority and earlier due dates, while balancing daily workload against
 * a target capacity. This never marks work as done — it only proposes a schedule.
 */
export function buildSchedule(
  assignments: PlannerAssignmentInput[],
  options: { todayDate: string; daysAhead: number; dailyCapacityMinutes: number },
): PlannerResult {
  const { todayDate, daysAhead, dailyCapacityMinutes } = options;
  const dayCount = Math.max(1, daysAhead);

  const days: DailySchedule[] = Array.from({ length: dayCount }, (_, i) => ({
    date: addDays(todayDate, i),
    totalMinutes: 0,
    blocks: [],
  }));

  const incomplete = assignments.filter((a) => !a.completed);

  const sorted = [...incomplete].sort((a, b) => {
    const priorityDiff = PRIORITY_WEIGHT[a.priority] - PRIORITY_WEIGHT[b.priority];
    if (priorityDiff !== 0) return priorityDiff;
    if (a.dueDate && b.dueDate) return a.dueDate.localeCompare(b.dueDate);
    if (a.dueDate) return -1;
    if (b.dueDate) return 1;
    return a.id - b.id;
  });

  const unscheduled: ScheduledBlock[] = [];

  for (const assignment of sorted) {
    const block: ScheduledBlock = {
      date: '',
      assignmentId: assignment.id,
      title: assignment.title,
      courseId: assignment.courseId,
      courseName: assignment.courseName,
      estimatedMinutes: assignment.estimatedMinutes,
      priority: assignment.priority,
      dueDate: assignment.dueDate,
    };

    let lastValidIndex = dayCount - 1;
    if (assignment.dueDate) {
      const diff = diffInCalendarDays(assignment.dueDate, todayDate);
      lastValidIndex = Math.max(0, Math.min(dayCount - 1, diff));
    }

    if (days.length === 0) {
      unscheduled.push(block);
      continue;
    }

    // Prefer a day that still has room under the daily capacity target; if every
    // candidate day is already full, fall back to whichever is least overloaded.
    let bestIndex = 0;
    let bestLoad = Number.POSITIVE_INFINITY;
    let bestWithinCapacityIndex = -1;
    let bestWithinCapacityLoad = Number.POSITIVE_INFINITY;
    for (let i = 0; i <= lastValidIndex; i += 1) {
      const load = days[i].totalMinutes;
      if (load < bestLoad) {
        bestLoad = load;
        bestIndex = i;
      }
      if (
        load + assignment.estimatedMinutes <= dailyCapacityMinutes &&
        load < bestWithinCapacityLoad
      ) {
        bestWithinCapacityLoad = load;
        bestWithinCapacityIndex = i;
      }
    }
    if (bestWithinCapacityIndex !== -1) {
      bestIndex = bestWithinCapacityIndex;
    }

    block.date = days[bestIndex].date;
    days[bestIndex].blocks.push(block);
    days[bestIndex].totalMinutes += assignment.estimatedMinutes;
  }

  for (const day of days) {
    day.blocks.sort((a, b) => PRIORITY_WEIGHT[a.priority] - PRIORITY_WEIGHT[b.priority]);
  }

  return { schedule: days, unscheduled };
}
