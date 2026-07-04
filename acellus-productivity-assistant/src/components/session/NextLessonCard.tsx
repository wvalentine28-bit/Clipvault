import { useMemo } from 'react';
import { PlayCircle } from 'lucide-react';
import { useAssignmentsStore } from '@/store/assignmentsStore';
import { useCoursesStore } from '@/store/coursesStore';
import { useSessionsStore } from '@/store/sessionsStore';
import { useBookmarksStore } from '@/store/bookmarksStore';
import { useBrowserCompanionStore } from '@/store/browserCompanionStore';

const PRIORITY_WEIGHT: Record<string, number> = { high: 0, medium: 1, low: 2 };

export function NextLessonCard(): JSX.Element {
  const assignments = useAssignmentsStore((s) => s.assignments);
  const courses = useCoursesStore((s) => s.courses);
  const start = useSessionsStore((s) => s.start);
  const active = useSessionsStore((s) => s.active);
  const bookmarks = useBookmarksStore((s) => s.bookmarks);
  const openCompanion = useBrowserCompanionStore((s) => s.open);

  const next = useMemo(() => {
    const pending = assignments.filter((a) => !a.completed);
    return [...pending].sort((a, b) => {
      const priorityDiff = PRIORITY_WEIGHT[a.priority] - PRIORITY_WEIGHT[b.priority];
      if (priorityDiff !== 0) return priorityDiff;
      if (a.dueDate && b.dueDate) return a.dueDate.localeCompare(b.dueDate);
      if (a.dueDate) return -1;
      if (b.dueDate) return 1;
      return a.id - b.id;
    })[0];
  }, [assignments]);

  const course = next ? courses.find((c) => c.id === next.courseId) : undefined;
  const relatedBookmark = next ? bookmarks.find((b) => b.courseId === next.courseId) : undefined;

  if (!next) {
    return (
      <div className="panel p-4 text-sm text-slate-500">
        No pending assignments. Add some from the Study Planner.
      </div>
    );
  }

  return (
    <div className="panel flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <div className="label mb-1">Up next</div>
        <div className="text-base font-medium text-slate-100">{next.title}</div>
        <div className="text-sm text-slate-500">
          {course?.name ?? 'Unknown course'} · {next.estimatedMinutes} min · {next.priority}{' '}
          priority
        </div>
      </div>
      <div className="flex gap-2">
        <button
          type="button"
          className="btn-primary"
          disabled={Boolean(active)}
          onClick={() =>
            void start({ courseId: next.courseId, assignmentId: next.id, kind: 'lesson' })
          }
        >
          <PlayCircle size={15} />
          {active ? 'Session in progress' : 'Start session'}
        </button>
        {relatedBookmark && (
          <button
            type="button"
            className="btn-secondary"
            onClick={() => void openCompanion(relatedBookmark.url)}
          >
            Open lesson
          </button>
        )}
      </div>
    </div>
  );
}
