import { describe, expect, it } from 'vitest';
import { buildSchedule, type PlannerAssignmentInput } from '@shared/planner';

function makeAssignment(overrides: Partial<PlannerAssignmentInput>): PlannerAssignmentInput {
  return {
    id: 1,
    courseId: 1,
    courseName: 'Algebra II',
    title: 'Lesson 1',
    type: 'lesson',
    dueDate: null,
    estimatedMinutes: 30,
    priority: 'medium',
    completed: false,
    completedAt: null,
    createdAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  };
}

describe('buildSchedule', () => {
  it('creates one schedule entry per day requested', () => {
    const result = buildSchedule([], {
      todayDate: '2026-07-01',
      daysAhead: 5,
      dailyCapacityMinutes: 60,
    });
    expect(result.schedule).toHaveLength(5);
    expect(result.schedule[0].date).toBe('2026-07-01');
    expect(result.schedule[4].date).toBe('2026-07-05');
  });

  it('never schedules completed assignments', () => {
    const assignments = [makeAssignment({ id: 1, completed: true })];
    const result = buildSchedule(assignments, {
      todayDate: '2026-07-01',
      daysAhead: 3,
      dailyCapacityMinutes: 60,
    });
    const allBlocks = result.schedule.flatMap((d) => d.blocks);
    expect(allBlocks).toHaveLength(0);
  });

  it('balances workload across days instead of stacking everything on day one', () => {
    const assignments = Array.from({ length: 4 }, (_, i) =>
      makeAssignment({ id: i + 1, title: `Lesson ${i + 1}`, estimatedMinutes: 30 }),
    );
    const result = buildSchedule(assignments, {
      todayDate: '2026-07-01',
      daysAhead: 4,
      dailyCapacityMinutes: 30,
    });
    for (const day of result.schedule) {
      expect(day.blocks.length).toBeLessThanOrEqual(1);
    }
  });

  it('prioritizes high priority assignments ahead of low priority ones on the same day', () => {
    const assignments = [
      makeAssignment({ id: 1, title: 'Low priority', priority: 'low' }),
      makeAssignment({ id: 2, title: 'High priority', priority: 'high' }),
    ];
    const result = buildSchedule(assignments, {
      todayDate: '2026-07-01',
      daysAhead: 1,
      dailyCapacityMinutes: 120,
    });
    const [first, second] = result.schedule[0].blocks;
    expect(first.title).toBe('High priority');
    expect(second.title).toBe('Low priority');
  });

  it('keeps an assignment due before the window inside the earliest valid day', () => {
    const assignments = [makeAssignment({ id: 1, dueDate: '2026-06-30' })];
    const result = buildSchedule(assignments, {
      todayDate: '2026-07-01',
      daysAhead: 5,
      dailyCapacityMinutes: 60,
    });
    expect(result.schedule[0].blocks).toHaveLength(1);
  });
});
