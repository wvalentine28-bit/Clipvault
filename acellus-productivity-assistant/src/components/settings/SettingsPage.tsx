import { useEffect, useState } from 'react';
import { useSettingsStore } from '@/store/settingsStore';
import type { AppSettings } from '@shared/types';

const THEMES: AppSettings['theme'][] = ['dark', 'light', 'system'];

export function SettingsPage(): JSX.Element {
  const settings = useSettingsStore((s) => s.settings);
  const fetchSettings = useSettingsStore((s) => s.fetchSettings);
  const updateSettings = useSettingsStore((s) => s.updateSettings);
  const [appVersion, setAppVersion] = useState('');

  useEffect(() => {
    void fetchSettings();
    void window.api.system.getAppVersion().then(setAppVersion);
  }, [fetchSettings]);

  if (!settings) {
    return <p className="text-sm text-slate-500">Loading settings…</p>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-50">Settings</h1>
        <p className="text-sm text-slate-500">Appearance, goals, and Pomodoro timing.</p>
      </div>

      <div className="panel space-y-3 p-4">
        <h2 className="text-sm font-medium text-slate-300">Appearance</h2>
        <div className="flex gap-2">
          {THEMES.map((theme) => (
            <button
              key={theme}
              type="button"
              onClick={() => void updateSettings({ theme })}
              className={
                settings.theme === theme ? 'btn-primary capitalize' : 'btn-secondary capitalize'
              }
            >
              {theme}
            </button>
          ))}
        </div>
      </div>

      <div className="panel space-y-3 p-4">
        <h2 className="text-sm font-medium text-slate-300">Daily goal</h2>
        <label className="label mb-1 block" htmlFor="daily-goal-minutes">
          Target minutes per day
        </label>
        <input
          id="daily-goal-minutes"
          type="number"
          min={10}
          step={5}
          className="input w-40"
          value={settings.dailyGoalMinutes}
          onChange={(e) => void updateSettings({ dailyGoalMinutes: Number(e.target.value) })}
        />
      </div>

      <div className="panel space-y-3 p-4">
        <h2 className="text-sm font-medium text-slate-300">Pomodoro timing</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div>
            <label className="label mb-1 block" htmlFor="work-minutes">
              Work (min)
            </label>
            <input
              id="work-minutes"
              type="number"
              min={5}
              className="input"
              value={settings.pomodoroWorkMinutes}
              onChange={(e) => void updateSettings({ pomodoroWorkMinutes: Number(e.target.value) })}
            />
          </div>
          <div>
            <label className="label mb-1 block" htmlFor="break-minutes">
              Break (min)
            </label>
            <input
              id="break-minutes"
              type="number"
              min={1}
              className="input"
              value={settings.pomodoroBreakMinutes}
              onChange={(e) =>
                void updateSettings({ pomodoroBreakMinutes: Number(e.target.value) })
              }
            />
          </div>
          <div>
            <label className="label mb-1 block" htmlFor="long-break-minutes">
              Long break (min)
            </label>
            <input
              id="long-break-minutes"
              type="number"
              min={5}
              className="input"
              value={settings.pomodoroLongBreakMinutes}
              onChange={(e) =>
                void updateSettings({ pomodoroLongBreakMinutes: Number(e.target.value) })
              }
            />
          </div>
          <div>
            <label className="label mb-1 block" htmlFor="sessions-until-long-break">
              Sessions until long break
            </label>
            <input
              id="sessions-until-long-break"
              type="number"
              min={2}
              className="input"
              value={settings.pomodoroSessionsUntilLongBreak}
              onChange={(e) =>
                void updateSettings({ pomodoroSessionsUntilLongBreak: Number(e.target.value) })
              }
            />
          </div>
        </div>
      </div>

      <div className="text-xs text-slate-600">
        Acellus Productivity Assistant {appVersion && `· v${appVersion}`}
      </div>
    </div>
  );
}
