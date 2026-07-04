import { useState } from 'react';
import { useCoursesStore } from '@/store/coursesStore';
import { categoricalColor } from '@/lib/chartColors';

export function CourseForm(): JSX.Element {
  const createCourse = useCoursesStore((s) => s.createCourse);
  const courseCount = useCoursesStore((s) => s.courses.length);
  const [name, setName] = useState('');
  const [subject, setSubject] = useState('');
  const [totalLessons, setTotalLessons] = useState(20);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent): Promise<void> {
    event.preventDefault();
    if (!name.trim() || !subject.trim()) return;
    setSubmitting(true);
    try {
      await createCourse({
        name: name.trim(),
        subject: subject.trim(),
        color: categoricalColor(courseCount),
        totalLessons,
      });
      setName('');
      setSubject('');
      setTotalLessons(20);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-2 sm:grid-cols-4">
      <input
        className="input sm:col-span-2"
        placeholder="Course name (e.g. Algebra II)"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <input
        className="input"
        placeholder="Subject (e.g. Math)"
        value={subject}
        onChange={(e) => setSubject(e.target.value)}
      />
      <div className="flex gap-2">
        <input
          className="input"
          type="number"
          min={1}
          placeholder="Lessons"
          value={totalLessons}
          onChange={(e) => setTotalLessons(Number(e.target.value))}
        />
        <button type="submit" className="btn-primary shrink-0" disabled={submitting}>
          Add
        </button>
      </div>
    </form>
  );
}
