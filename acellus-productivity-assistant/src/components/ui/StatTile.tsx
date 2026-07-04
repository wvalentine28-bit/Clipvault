import type { LucideIcon } from 'lucide-react';

interface StatTileProps {
  label: string;
  value: string;
  icon: LucideIcon;
  hint?: string;
}

export function StatTile({ label, value, icon: Icon, hint }: StatTileProps): JSX.Element {
  return (
    <div className="panel flex flex-col gap-2 p-4">
      <div className="flex items-center justify-between">
        <span className="label">{label}</span>
        <Icon size={16} className="text-accent-soft" />
      </div>
      <div className="text-2xl font-semibold tabular-nums text-slate-50">{value}</div>
      {hint && <div className="text-xs text-slate-500">{hint}</div>}
    </div>
  );
}
