import { useEffect, useState } from 'react';
import { StopCircle } from 'lucide-react';
import { useAssignmentsStore } from '@/store/assignmentsStore';
import { useCoursesStore } from '@/store/coursesStore';
import { useSessionsStore } from '@/store/sessionsStore';
import { useBookmarksStore } from '@/store/bookmarksStore';
import { NextLessonCard } from '@/components/session/NextLessonCard';
import { BookmarksPanel } from '@/components/session/BookmarksPanel';
import { RemindersPanel } from '@/components/session/RemindersPanel';

function useElapsedSeconds(startedAt: string | undefined): number {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (!startedAt) {
      setElapsed(0);
      return;
    }
    const start = new Date(startedAt).getTime();
    const update = () => setElapsed(Math.max(0, Math.floor((Date.now() - start) / 1000)));
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [startedAt]);

  return elapsed;
}

function formatDuration(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${minutes}m ${secs.toString().padStart(2, '0')}s`;
}

export function SessionPage(): JSX.Element {
  const fetchAssignments = useAssignmentsStore((s) => s.fetchAssignments);
  const fetchCourses = useCoursesStore((s) => s.fetchCourses);
  const assignments = useAssignmentsStore((s) => s.assignments);
  const courses = useCoursesStore((s) => s.courses);
  const active = useSessionsStore((s) => s.active);
  const fetchActive = useSessionsStore((s) => s.fetchActive);
  const stop = useSessionsStore((s) => s.stop);
  const fetchBookmarks = useBookmarksStore((s) => s.fetchBookmarks);
  const fetchReminders = useBookmarksStore((s) => s.fetchReminders);

  const elapsed = useElapsedSeconds(active?.startedAt);
  const completedLessons = assignments.filter((a) => a.completed);

  useEffect(() => {
    void fetchAssignments();
    void fetchCourses();
    void fetchActive();
    void fetchBookmarks();
    void fetchReminders();
  }, [fetchAssignments, fetchCourses, fetchActive, fetchBookmarks, fetchReminders]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-50">Session Assistant</h1>
        <p className="text-sm text-slate-500">Pick up right where you left off.</p>
      </div>

      {active && (
        <div className="panel flex items-center justify-between p-4">
          <div>
            <div className="label mb-1">Session in progress</div>
            <div className="text-lg font-medium text-slate-100">{formatDuration(elapsed)}</div>
          </div>
          <button type="button" className="btn-secondary" onClick={() => void stop()}>
            <StopCircle size={15} />
            Stop session
          </button>
        </div>
      )}

      <NextLessonCard />
      <BookmarksPanel />
      <RemindersPanel />

      <div className="panel p-4">
        <h2 className="mb-3 text-sm font-medium text-slate-300">
          Completed lessons ({completedLessons.length})
        </h2>
        {completedLessons.length === 0 ? (
          <p className="text-sm text-slate-500">Nothing completed yet — you&rsquo;ve got this.</p>
        ) : (
          <ul className="space-y-1">
            {completedLessons.map((assignment) => (
              <li key={assignment.id} className="flex justify-between text-sm text-slate-400">
                <span>{assignment.title}</span>
                <span>{courses.find((c) => c.id === assignment.courseId)?.name}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
