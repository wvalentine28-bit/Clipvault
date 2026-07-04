import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { categoricalColor, CHART_CHROME } from '@/lib/chartColors';
import { ChartTooltip } from '@/components/analytics/ChartTooltip';
import type { SubjectTimeBreakdown } from '@shared/types';

interface SubjectBreakdownChartProps {
  data: SubjectTimeBreakdown[];
  height?: number;
}

export function SubjectBreakdownChart({
  data,
  height = 220,
}: SubjectBreakdownChartProps): JSX.Element {
  if (data.length === 0) {
    return (
      <div className="flex h-[220px] items-center justify-center text-sm text-slate-500">
        No study time recorded yet.
      </div>
    );
  }

  return (
    <div>
      <ResponsiveContainer width="100%" height={height}>
        <BarChart layout="vertical" data={data} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
          <XAxis
            type="number"
            tick={{ fill: CHART_CHROME.mutedInk, fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            type="category"
            dataKey="subject"
            tick={{ fill: CHART_CHROME.secondaryInk, fontSize: 12 }}
            axisLine={false}
            tickLine={false}
            width={100}
          />
          <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
          <Bar dataKey="minutes" name="Minutes" radius={[0, 4, 4, 0]} maxBarSize={18}>
            {data.map((entry, index) => (
              <Cell key={entry.subject} fill={entry.color || categoricalColor(index)} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
        {data.map((entry, index) => (
          <div key={entry.subject} className="flex items-center gap-1.5 text-xs text-slate-400">
            <span
              className="h-2 w-2 rounded-full"
              style={{ background: entry.color || categoricalColor(index) }}
            />
            {entry.subject}
          </div>
        ))}
      </div>
    </div>
  );
}
