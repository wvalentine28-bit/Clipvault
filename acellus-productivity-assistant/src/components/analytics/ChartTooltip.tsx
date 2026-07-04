import type { TooltipProps } from 'recharts';
import { CHART_CHROME } from '@/lib/chartColors';

interface Entry {
  name?: string;
  value?: number | string;
  color?: string;
}

export function ChartTooltip({
  active,
  payload,
  label,
}: TooltipProps<number, string>): JSX.Element | null {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div
      className="rounded-lg border px-3 py-2 text-xs shadow-panel"
      style={{ background: CHART_CHROME.tooltipBg, borderColor: CHART_CHROME.tooltipBorder }}
    >
      <div className="mb-1 font-medium text-slate-300">{label}</div>
      {(payload as Entry[]).map((entry) => (
        <div key={entry.name} className="flex items-center gap-1.5 text-slate-200">
          <span className="h-2 w-2 rounded-full" style={{ background: entry.color }} />
          <span className="text-slate-400">{entry.name}:</span>
          <span className="font-medium">{entry.value}</span>
        </div>
      ))}
    </div>
  );
}
