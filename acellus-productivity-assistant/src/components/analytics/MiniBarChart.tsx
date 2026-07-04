import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { CHART_CHROME, SEQUENTIAL_BLUE } from '@/lib/chartColors';
import { ChartTooltip } from '@/components/analytics/ChartTooltip';

export interface MiniBarChartPoint {
  label: string;
  value: number;
}

interface MiniBarChartProps {
  data: MiniBarChartPoint[];
  seriesName: string;
  height?: number;
}

export function MiniBarChart({ data, seriesName, height = 200 }: MiniBarChartProps): JSX.Element {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
        <CartesianGrid strokeDasharray="0" stroke={CHART_CHROME.grid} vertical={false} />
        <XAxis
          dataKey="label"
          tick={{ fill: CHART_CHROME.mutedInk, fontSize: 11 }}
          axisLine={{ stroke: CHART_CHROME.axis }}
          tickLine={false}
        />
        <YAxis
          tick={{ fill: CHART_CHROME.mutedInk, fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          width={32}
        />
        <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
        <Bar
          dataKey="value"
          name={seriesName}
          fill={SEQUENTIAL_BLUE}
          radius={[4, 4, 0, 0]}
          maxBarSize={28}
        />
      </BarChart>
    </ResponsiveContainer>
  );
}
