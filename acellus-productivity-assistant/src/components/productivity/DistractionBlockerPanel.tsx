import { useState } from 'react';
import { useSettingsStore } from '@/store/settingsStore';
import { Switch } from '@/components/ui/Switch';

export function DistractionBlockerPanel(): JSX.Element | null {
  const settings = useSettingsStore((s) => s.settings);
  const updateSettings = useSettingsStore((s) => s.updateSettings);
  const [domainsInput, setDomainsInput] = useState<string | null>(null);

  if (!settings) return null;

  const domainsValue = domainsInput ?? settings.blockedDomains.join(', ');

  function commitDomains(): void {
    const domains = domainsValue
      .split(',')
      .map((d) => d.trim())
      .filter(Boolean);
    void updateSettings({ blockedDomains: domains });
    setDomainsInput(null);
  }

  return (
    <div className="panel space-y-4 p-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-sm font-medium text-slate-300">Distraction blocker</h2>
          <p className="text-xs text-slate-500">
            Blocks the sites below inside the Browser Companion window while enabled.
          </p>
        </div>
        <Switch
          checked={settings.distractionBlockerEnabled}
          onChange={(checked) => void updateSettings({ distractionBlockerEnabled: checked })}
        />
      </div>
      <div>
        <label className="label mb-1 block" htmlFor="blocked-domains">
          Blocked domains
        </label>
        <textarea
          id="blocked-domains"
          className="input min-h-[70px] resize-none"
          value={domainsValue}
          onChange={(e) => setDomainsInput(e.target.value)}
          onBlur={commitDomains}
          placeholder="youtube.com, instagram.com, tiktok.com"
        />
      </div>
    </div>
  );
}
