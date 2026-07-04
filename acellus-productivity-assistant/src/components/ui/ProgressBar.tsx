import { cn } from '@/lib/cn';

interface ProgressBarProps {
  value: number;
  max: number;
  color?: string;
  className?: string;
}

export function ProgressBar({ value, max, color, className }: ProgressBarProps): JSX.Element {
  const percent = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div className={cn('h-1.5 w-full overflow-hidden rounded-full bg-surface-overlay', className)}>
      <div
        className="h-full rounded-full transition-all duration-300"
        style={{ width: `${percent}%`, background: color ?? '#6366f1' }}
      />
    </div>
  );
}
