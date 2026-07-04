import { useEffect } from 'react';
import { useAssignmentsStore } from '@/store/assignmentsStore';
import { useCoursesStore } from '@/store/coursesStore';
import { usePlannerStore } from '@/store/plannerStore';
import { CourseForm } from '@/components/planner/CourseForm';
import { AssignmentForm } from '@/components/planner/AssignmentForm';
import { AssignmentList } from '@/components/planner/AssignmentList';
import { ScheduleView } from '@/components/planner/ScheduleView';

export function PlannerPage(): JSX.Element {
  const fetchCourses = useCoursesStore((s) => s.fetchCourses);
  const fetchAssignments = useAssignmentsStore((s) => s.fetchAssignments);
  const daysAhead = usePlannerStore((s) => s.daysAhead);
  const dailyCapacityMinutes = usePlannerStore((s) => s.dailyCapacityMinutes);
  const setDaysAhead = usePlannerStore((s) => s.setDaysAhead);
  const setDailyCapacityMinutes = usePlannerStore((s) => s.setDailyCapacityMinutes);
  const generate = usePlannerStore((s) => s.generate);
  const result = usePlannerStore((s) => s.result);
  const loading = usePlannerStore((s) => s.loading);

  useEffect(() => {
    void fetchCourses();
    void fetchAssignments();
  }, [fetchCourses, fetchAssignments]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-50">Study Planner</h1>
        <p className="text-sm text-slate-500">
          Organize assignments and let the planner suggest a balanced daily schedule.
        </p>
      </div>

      <div className="panel space-y-3 p-4">
        <h2 className="text-sm font-medium text-slate-300">Courses</h2>
        <CourseForm />
      </div>

      <div className="panel space-y-3 p-4">
        <h2 className="text-sm font-medium text-slate-300">Assignments</h2>
        <AssignmentForm />
        <AssignmentList />
      </div>

      <div className="panel space-y-4 p-4">
        <div className="flex flex-wrap items-end gap-4">
          <div>
            <label className="label" htmlFor="days-ahead">
              Days ahead
            </label>
            <input
              id="days-ahead"
              type="number"
              min={1}
              max={30}
              className="input mt-1 w-24"
              value={daysAhead}
              onChange={(e) => setDaysAhead(Number(e.target.value))}
            />
          </div>
          <div>
            <label className="label" htmlFor="daily-capacity">
              Daily capacity (min)
            </label>
            <input
              id="daily-capacity"
              type="number"
              min={15}
              step={15}
              className="input mt-1 w-32"
              value={dailyCapacityMinutes}
              onChange={(e) => setDailyCapacityMinutes(Number(e.target.value))}
            />
          </div>
          <button
            type="button"
            className="btn-primary"
            onClick={() => void generate()}
            disabled={loading}
          >
            {loading ? 'Generating…' : 'Generate schedule'}
          </button>
        </div>

        {result && <ScheduleView result={result} />}
      </div>
    </div>
  );
}
