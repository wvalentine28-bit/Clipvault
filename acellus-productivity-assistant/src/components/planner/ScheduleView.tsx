import type { PlannerResult } from '@shared/types';

const PRIORITY_DOT: Record<string, string> = {
  high: 'bg-red-400',
  medium: 'bg-amber-400',
  low: 'bg-slate-500',
};

export function ScheduleView({ result }: { result: PlannerResult }): JSX.Element {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {result.schedule.map((day) => (
        <div key={day.date} className="rounded-lg border border-surface-border p-3">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-sm font-medium text-slate-100">
              {new Date(day.date).toLocaleDateString(undefined, {
                weekday: 'short',
                month: 'short',
                day: 'numeric',
              })}
            </span>
            <span className="text-xs text-slate-500">{Math.round(day.totalMinutes)} min</span>
          </div>
          {day.blocks.length === 0 ? (
            <p className="text-xs text-slate-600">No sessions suggested</p>
          ) : (
            <ul className="space-y-1.5">
              {day.blocks.map((block) => (
                <li key={block.assignmentId} className="flex items-start gap-2 text-xs">
                  <span
                    className={`mt-1 h-1.5 w-1.5 shrink-0 rounded-full ${PRIORITY_DOT[block.priority]}`}
                  />
                  <div>
                    <div className="text-slate-200">{block.title}</div>
                    <div className="text-slate-500">
                      {block.courseName} · {block.estimatedMinutes} min
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      ))}
    </div>
  );
}
