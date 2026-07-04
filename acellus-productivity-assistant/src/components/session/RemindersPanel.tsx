import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { useBookmarksStore } from '@/store/bookmarksStore';
import { cn } from '@/lib/cn';

export function RemindersPanel(): JSX.Element {
  const reminders = useBookmarksStore((s) => s.reminders);
  const createReminder = useBookmarksStore((s) => s.createReminder);
  const toggleReminder = useBookmarksStore((s) => s.toggleReminder);
  const removeReminder = useBookmarksStore((s) => s.removeReminder);

  const [title, setTitle] = useState('');
  const [remindAt, setRemindAt] = useState('');

  async function handleSubmit(event: React.FormEvent): Promise<void> {
    event.preventDefault();
    if (!title.trim() || !remindAt) return;
    await createReminder({
      title: title.trim(),
      remindAt: new Date(remindAt).toISOString(),
      note: null,
    });
    setTitle('');
    setRemindAt('');
  }

  return (
    <div className="panel space-y-3 p-4">
      <h2 className="text-sm font-medium text-slate-300">Reminders</h2>
      <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-2 sm:grid-cols-4">
        <input
          className="input sm:col-span-2"
          placeholder="Reminder"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <input
          className="input"
          type="datetime-local"
          value={remindAt}
          onChange={(e) => setRemindAt(e.target.value)}
        />
        <button type="submit" className="btn-primary">
          Add reminder
        </button>
      </form>

      {reminders.length === 0 ? (
        <p className="text-sm text-slate-500">No reminders set.</p>
      ) : (
        <ul className="space-y-1">
          {reminders.map((reminder) => (
            <li
              key={reminder.id}
              className="flex items-center gap-3 rounded-lg px-2 py-2 hover:bg-surface-overlay"
            >
              <input
                type="checkbox"
                checked={reminder.done}
                onChange={(e) => void toggleReminder(reminder.id, e.target.checked)}
                className="h-4 w-4 rounded border-surface-border accent-accent"
              />
              <div className="flex-1">
                <div
                  className={cn(
                    'text-sm',
                    reminder.done ? 'text-slate-500 line-through' : 'text-slate-200',
                  )}
                >
                  {reminder.title}
                </div>
                <div className="text-xs text-slate-500">
                  {new Date(reminder.remindAt).toLocaleString()}
                </div>
              </div>
              <button
                type="button"
                onClick={() => void removeReminder(reminder.id)}
                className="text-slate-600 hover:text-red-400"
                aria-label="Delete reminder"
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
