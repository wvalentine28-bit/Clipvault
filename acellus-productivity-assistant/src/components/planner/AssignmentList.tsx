import { Trash2 } from 'lucide-react';
import { useAssignmentsStore } from '@/store/assignmentsStore';
import { useCoursesStore } from '@/store/coursesStore';
import { cn } from '@/lib/cn';

const PRIORITY_COLOR: Record<string, string> = {
  high: 'text-red-400',
  medium: 'text-amber-400',
  low: 'text-slate-500',
};

export function AssignmentList(): JSX.Element {
  const assignments = useAssignmentsStore((s) => s.assignments);
  const setCompleted = useAssignmentsStore((s) => s.setCompleted);
  const removeAssignment = useAssignmentsStore((s) => s.removeAssignment);
  const courses = useCoursesStore((s) => s.courses);
  const courseName = (id: number) => courses.find((c) => c.id === id)?.name ?? 'Unknown course';

  const pending = assignments.filter((a) => !a.completed);
  const completed = assignments.filter((a) => a.completed);

  if (assignments.length === 0) {
    return <p className="py-4 text-center text-sm text-slate-500">No assignments yet.</p>;
  }

  return (
    <div className="space-y-1">
      {[...pending, ...completed].map((assignment) => (
        <div
          key={assignment.id}
          className="flex items-center gap-3 rounded-lg px-2 py-2 hover:bg-surface-overlay"
        >
          <input
            type="checkbox"
            checked={assignment.completed}
            onChange={(e) => void setCompleted(assignment.id, e.target.checked)}
            className="h-4 w-4 rounded border-surface-border accent-accent"
          />
          <div className="min-w-0 flex-1">
            <div
              className={cn(
                'truncate text-sm',
                assignment.completed ? 'text-slate-500 line-through' : 'text-slate-100',
              )}
            >
              {assignment.title}
            </div>
            <div className="text-xs text-slate-500">
              {courseName(assignment.courseId)} · {assignment.type} · {assignment.estimatedMinutes}{' '}
              min
              {assignment.dueDate ? ` · due ${assignment.dueDate}` : ''}
            </div>
          </div>
          <span
            className={cn('text-xs font-medium capitalize', PRIORITY_COLOR[assignment.priority])}
          >
            {assignment.priority}
          </span>
          <button
            type="button"
            onClick={() => void removeAssignment(assignment.id)}
            className="text-slate-600 hover:text-red-400"
            aria-label="Delete assignment"
          >
            <Trash2 size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}
