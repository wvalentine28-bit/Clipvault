import { useEffect } from 'react';
import { AlertTriangle, Clock } from 'lucide-react';
import { useAnalyticsStore } from '@/store/analyticsStore';
import { StatTile } from '@/components/ui/StatTile';
import { MiniBarChart } from '@/components/analytics/MiniBarChart';
import { SubjectBreakdownChart } from '@/components/analytics/SubjectBreakdownChart';
import { TrendLineChart } from '@/components/analytics/TrendLineChart';

export function AnalyticsPage(): JSX.Element {
  const summary = useAnalyticsStore((s) => s.summary);
  const fetchSummary = useAnalyticsStore((s) => s.fetchSummary);

  useEffect(() => {
    void fetchSummary();
  }, [fetchSummary]);

  if (!summary) {
    return <p className="text-sm text-slate-500">Loading analytics…</p>;
  }

  const dailyData = summary.daily.map((p) => ({
    label: new Date(p.date).toLocaleDateString(undefined, { weekday: 'short' }),
    value: Math.round(p.minutes),
  }));
  const monthlyData = summary.monthly.map((p) => ({
    label: new Date(p.date).toLocaleDateString(undefined, { month: 'short' }),
    value: Math.round(p.minutes),
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-50">Progress Analytics</h1>
        <p className="text-sm text-slate-500">See how your study habits are trending over time.</p>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <StatTile
          label="Avg lesson duration"
          value={`${Math.round(summary.averageLessonDurationMinutes)} min`}
          icon={Clock}
        />
        <StatTile label="Current streak" value={`${summary.currentStreakDays} days`} icon={Clock} />
        <StatTile label="Longest streak" value={`${summary.longestStreakDays} days`} icon={Clock} />
        <StatTile
          label="Subjects needing attention"
          value={String(summary.subjectsNeedingAttention.length)}
          icon={AlertTriangle}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="panel p-4">
          <h2 className="mb-3 text-sm font-medium text-slate-300">Daily progress (14 days)</h2>
          <MiniBarChart data={dailyData} seriesName="Minutes" />
        </div>
        <div className="panel p-4">
          <h2 className="mb-3 text-sm font-medium text-slate-300">Monthly progress</h2>
          <MiniBarChart data={monthlyData} seriesName="Minutes" />
        </div>
        <div className="panel p-4">
          <h2 className="mb-3 text-sm font-medium text-slate-300">Time per subject (30d)</h2>
          <SubjectBreakdownChart data={summary.subjectBreakdown} />
        </div>
        <div className="panel p-4">
          <h2 className="mb-3 text-sm font-medium text-slate-300">Productivity trend</h2>
          <TrendLineChart data={summary.trends} />
        </div>
      </div>

      <div className="panel p-4">
        <h2 className="mb-3 text-sm font-medium text-slate-300">Subjects needing attention</h2>
        {summary.subjectsNeedingAttention.length === 0 ? (
          <p className="text-sm text-slate-500">
            You&rsquo;re keeping pace across every subject. Nice work.
          </p>
        ) : (
          <ul className="space-y-2">
            {summary.subjectsNeedingAttention.map((s) => (
              <li key={s.subject} className="flex items-center justify-between text-sm">
                <span className="text-slate-200">{s.subject}</span>
                <span className="text-amber-400">
                  {Math.round(s.completionRate * 100)}% complete
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
