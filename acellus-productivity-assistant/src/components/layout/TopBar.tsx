import { Search, Timer } from 'lucide-react';
import { useUiStore } from '@/store/uiStore';
import { usePomodoroStore } from '@/store/pomodoroStore';

function formatClock(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60)
    .toString()
    .padStart(2, '0');
  const seconds = Math.floor(totalSeconds % 60)
    .toString()
    .padStart(2, '0');
  return `${minutes}:${seconds}`;
}

export function TopBar(): JSX.Element {
  const setCommandPaletteOpen = useUiStore((s) => s.setCommandPaletteOpen);
  const phase = usePomodoroStore((s) => s.phase);
  const remainingSeconds = usePomodoroStore((s) => s.remainingSeconds);
  const isRunning = usePomodoroStore((s) => s.isRunning);

  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-surface-border bg-surface px-4">
      <button
        type="button"
        onClick={() => setCommandPaletteOpen(true)}
        className="flex w-80 items-center gap-2 rounded-lg border border-surface-border bg-surface-overlay px-3 py-1.5 text-sm text-slate-400 hover:border-accent/50"
      >
        <Search size={15} />
        <span>Search or run a command…</span>
        <kbd className="ml-auto rounded border border-surface-border px-1.5 py-0.5 text-[10px] text-slate-500">
          ⌘K
        </kbd>
      </button>

      {phase !== 'idle' && (
        <div className="flex items-center gap-2 rounded-lg bg-surface-overlay px-3 py-1.5 text-sm">
          <Timer size={15} className={isRunning ? 'text-accent-soft' : 'text-slate-500'} />
          <span className="capitalize text-slate-300">{phase}</span>
          <span className="font-mono text-slate-100">{formatClock(remainingSeconds)}</span>
        </div>
      )}
    </header>
  );
}
