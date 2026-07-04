import { useEffect, useMemo } from 'react';
import { Flame, GraduationCap, Hourglass, Target } from 'lucide-react';
import { useCoursesStore } from '@/store/coursesStore';
import { useAnalyticsStore } from '@/store/analyticsStore';
import { useGoalsStore } from '@/store/goalsStore';
import { StatTile } from '@/components/ui/StatTile';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { MiniBarChart } from '@/components/analytics/MiniBarChart';
import { SubjectBreakdownChart } from '@/components/analytics/SubjectBreakdownChart';

export function DashboardPage(): JSX.Element {
  const courses = useCoursesStore((s) => s.courses);
  const fetchCourses = useCoursesStore((s) => s.fetchCourses);
  const summary = useAnalyticsStore((s) => s.summary);
  const fetchSummary = useAnalyticsStore((s) => s.fetchSummary);
  const todayGoal = useGoalsStore((s) => s.today);
  const fetchToday = useGoalsStore((s) => s.fetchToday);

  useEffect(() => {
    void fetchCourses();
    void fetchSummary();
    void fetchToday();
  }, [fetchCourses, fetchSummary, fetchToday]);

  const todayPoint = summary?.daily.at(-1);
  const minutesToday = todayPoint?.minutes ?? 0;
  const lessonsToday = todayPoint?.lessonsCompleted ?? 0;

  const estimatedMinutesRemaining = useMemo(() => {
    const avg = summary?.averageLessonDurationMinutes || 20;
    return courses.reduce(
      (sum, c) => sum + Math.max(0, c.totalLessons - c.completedLessons) * avg,
      0,
    );
  }, [courses, summary]);

  const weeklyChartData = (summary?.weekly ?? []).map((p) => ({
    label: new Date(p.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
    value: Math.round(p.minutes),
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-50">Dashboard</h1>
        <p className="text-sm text-slate-500">Your coursework at a glance.</p>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <StatTile
          label="Today's goal"
          value={`${minutesToday}/${todayGoal?.targetMinutes ?? 60} min`}
          icon={Target}
          hint={`${lessonsToday}/${todayGoal?.targetLessons ?? 1} lessons`}
        />
        <StatTile
          label="Study streak"
          value={`${summary?.currentStreakDays ?? 0} days`}
          icon={Flame}
          hint={`Longest: ${summary?.longestStreakDays ?? 0} days`}
        />
        <StatTile
          label="Est. time remaining"
          value={`${Math.round(estimatedMinutesRemaining / 60)} hrs`}
          icon={Hourglass}
          hint="Across all courses"
        />
        <StatTile
          label="Active courses"
          value={String(courses.length)}
          icon={GraduationCap}
          hint={`${courses.filter((c) => c.completedLessons >= c.totalLessons && c.totalLessons > 0).length} completed`}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="panel p-4">
          <h2 className="mb-3 text-sm font-medium text-slate-300">Weekly progress</h2>
          <MiniBarChart data={weeklyChartData} seriesName="Minutes studied" />
        </div>
        <div className="panel p-4">
          <h2 className="mb-3 text-sm font-medium text-slate-300">Time spent per subject (30d)</h2>
          <SubjectBreakdownChart data={summary?.subjectBreakdown ?? []} />
        </div>
      </div>

      <div className="panel p-4">
        <h2 className="mb-3 text-sm font-medium text-slate-300">Courses</h2>
        {courses.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">
            No courses yet. Add one from the Study Planner page.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {courses.map((course) => (
              <div key={course.id} className="rounded-lg border border-surface-border p-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-100">{course.name}</span>
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ background: course.color }}
                    aria-hidden
                  />
                </div>
                <div className="mb-2 text-xs text-slate-500">{course.subject}</div>
                <ProgressBar
                  value={course.completedLessons}
                  max={course.totalLessons}
                  color={course.color}
                />
                <div className="mt-1.5 text-xs text-slate-500">
                  {course.completedLessons}/{course.totalLessons} lessons
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
