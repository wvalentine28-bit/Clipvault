import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { useBookmarksStore } from '@/store/bookmarksStore';
import { useCoursesStore } from '@/store/coursesStore';
import { useBrowserCompanionStore } from '@/store/browserCompanionStore';

export function BookmarksPanel(): JSX.Element {
  const bookmarks = useBookmarksStore((s) => s.bookmarks);
  const createBookmark = useBookmarksStore((s) => s.createBookmark);
  const removeBookmark = useBookmarksStore((s) => s.removeBookmark);
  const courses = useCoursesStore((s) => s.courses);
  const openCompanion = useBrowserCompanionStore((s) => s.open);

  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [courseId, setCourseId] = useState<number | ''>('');

  async function handleSubmit(event: React.FormEvent): Promise<void> {
    event.preventDefault();
    if (!title.trim() || !url.trim()) return;
    await createBookmark({
      title: title.trim(),
      url: url.trim(),
      lessonName: null,
      courseId: courseId === '' ? null : courseId,
    });
    setTitle('');
    setUrl('');
  }

  return (
    <div className="panel space-y-3 p-4">
      <h2 className="text-sm font-medium text-slate-300">Bookmarks</h2>
      <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-2 sm:grid-cols-4">
        <input
          className="input sm:col-span-2"
          placeholder="Bookmark title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <input
          className="input"
          placeholder="Lesson URL"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
        />
        <div className="flex gap-2">
          <select
            className="input"
            value={courseId}
            onChange={(e) => setCourseId(e.target.value ? Number(e.target.value) : '')}
          >
            <option value="">No course</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <button type="submit" className="btn-primary shrink-0">
            Save
          </button>
        </div>
      </form>

      {bookmarks.length === 0 ? (
        <p className="text-sm text-slate-500">No bookmarks saved yet.</p>
      ) : (
        <ul className="space-y-1">
          {bookmarks.map((bookmark) => (
            <li
              key={bookmark.id}
              className="flex items-center gap-3 rounded-lg px-2 py-2 hover:bg-surface-overlay"
            >
              <button
                type="button"
                className="flex-1 truncate text-left text-sm text-slate-200 hover:text-accent-soft"
                onClick={() => void openCompanion(bookmark.url)}
              >
                {bookmark.title}
              </button>
              <span className="truncate text-xs text-slate-500">{bookmark.url}</span>
              <button
                type="button"
                onClick={() => void removeBookmark(bookmark.id)}
                className="text-slate-600 hover:text-red-400"
                aria-label="Delete bookmark"
              >
                <Trash2 size={14} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
