import { useEffect } from 'react';
import { useSettingsStore } from '@/store/settingsStore';
import { useUiStore } from '@/store/uiStore';
import { PomodoroPanel } from '@/components/productivity/PomodoroPanel';
import { DistractionBlockerPanel } from '@/components/productivity/DistractionBlockerPanel';
import { Switch } from '@/components/ui/Switch';

const SHORTCUTS: [string, string][] = [
  ['⌘ / Ctrl + K', 'Open command palette'],
  ['Click sidebar item', 'Navigate between pages'],
  ['Enter (in notes)', 'New line in note content'],
];

export function ProductivityPage(): JSX.Element {
  const fetchSettings = useSettingsStore((s) => s.fetchSettings);
  const focusModeActive = useUiStore((s) => s.focusModeActive);
  const setFocusModeActive = useUiStore((s) => s.setFocusModeActive);

  useEffect(() => {
    void fetchSettings();
  }, [fetchSettings]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-50">Productivity Tools</h1>
        <p className="text-sm text-slate-500">
          Pomodoro timer, focus mode, and distraction blocking.
        </p>
      </div>

      <PomodoroPanel />

      <div className="panel flex items-center justify-between p-4">
        <div>
          <h2 className="text-sm font-medium text-slate-300">Focus mode</h2>
          <p className="text-xs text-slate-500">
            Dims non-essential chrome so you can concentrate on one task.
          </p>
        </div>
        <Switch checked={focusModeActive} onChange={setFocusModeActive} />
      </div>

      <DistractionBlockerPanel />

      <div className="panel p-4">
        <h2 className="mb-3 text-sm font-medium text-slate-300">Keyboard shortcuts</h2>
        <ul className="space-y-1.5">
          {SHORTCUTS.map(([keys, description]) => (
            <li key={keys} className="flex items-center justify-between text-sm">
              <span className="text-slate-400">{description}</span>
              <kbd className="rounded border border-surface-border bg-surface-overlay px-2 py-0.5 text-xs text-slate-300">
                {keys}
              </kbd>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
