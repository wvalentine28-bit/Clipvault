import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CHART_CHROME, SEQUENTIAL_BLUE } from '@/lib/chartColors';
import { ChartTooltip } from '@/components/analytics/ChartTooltip';
import type { ProductivityTrendPoint } from '@shared/types';

interface TrendLineChartProps {
  data: ProductivityTrendPoint[];
  height?: number;
}

export function TrendLineChart({ data, height = 220 }: TrendLineChartProps): JSX.Element {
  const points = data.map((d) => ({ label: d.date.slice(5), value: d.averageSessionMinutes }));

  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={points} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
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
        <Tooltip content={<ChartTooltip />} />
        <Line
          type="monotone"
          dataKey="value"
          name="Avg session (min)"
          stroke={SEQUENTIAL_BLUE}
          strokeWidth={2}
          dot={{ r: 3, fill: SEQUENTIAL_BLUE, strokeWidth: 0 }}
          activeDot={{ r: 5 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
