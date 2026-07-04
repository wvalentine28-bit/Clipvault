import { useState } from 'react';
import { useAssignmentsStore } from '@/store/assignmentsStore';
import { useCoursesStore } from '@/store/coursesStore';
import type { AssignmentType, Priority } from '@shared/types';

const TYPES: AssignmentType[] = ['lesson', 'quiz', 'exam', 'project', 'reading', 'other'];
const PRIORITIES: Priority[] = ['high', 'medium', 'low'];

export function AssignmentForm(): JSX.Element {
  const courses = useCoursesStore((s) => s.courses);
  const createAssignment = useAssignmentsStore((s) => s.createAssignment);

  const [courseId, setCourseId] = useState<number | ''>('');
  const [title, setTitle] = useState('');
  const [type, setType] = useState<AssignmentType>('lesson');
  const [dueDate, setDueDate] = useState('');
  const [estimatedMinutes, setEstimatedMinutes] = useState(30);
  const [priority, setPriority] = useState<Priority>('medium');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent): Promise<void> {
    event.preventDefault();
    if (courseId === '' || !title.trim()) return;
    setSubmitting(true);
    try {
      await createAssignment({
        courseId,
        title: title.trim(),
        type,
        dueDate: dueDate || null,
        estimatedMinutes,
        priority,
      });
      setTitle('');
      setDueDate('');
      setEstimatedMinutes(30);
    } finally {
      setSubmitting(false);
    }
  }

  if (courses.length === 0) {
    return (
      <p className="text-sm text-slate-500">Add a course above before scheduling assignments.</p>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-2 md:grid-cols-6">
      <select
        className="input md:col-span-1"
        value={courseId}
        onChange={(e) => setCourseId(e.target.value ? Number(e.target.value) : '')}
      >
        <option value="">Course…</option>
        {courses.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
      </select>
      <input
        className="input md:col-span-2"
        placeholder="Assignment title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />
      <select
        className="input"
        value={type}
        onChange={(e) => setType(e.target.value as AssignmentType)}
      >
        {TYPES.map((t) => (
          <option key={t} value={t}>
            {t}
          </option>
        ))}
      </select>
      <select
        className="input"
        value={priority}
        onChange={(e) => setPriority(e.target.value as Priority)}
      >
        {PRIORITIES.map((p) => (
          <option key={p} value={p}>
            {p}
          </option>
        ))}
      </select>
      <input
        className="input"
        type="date"
        value={dueDate}
        onChange={(e) => setDueDate(e.target.value)}
      />
      <input
        className="input"
        type="number"
        min={5}
        step={5}
        value={estimatedMinutes}
        onChange={(e) => setEstimatedMinutes(Number(e.target.value))}
      />
      <button type="submit" className="btn-primary md:col-span-1" disabled={submitting}>
        Add assignment
      </button>
    </form>
  );
}
