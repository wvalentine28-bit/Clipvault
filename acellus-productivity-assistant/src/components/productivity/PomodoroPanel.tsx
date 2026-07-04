import { Pause, Play, RotateCcw, SkipForward } from 'lucide-react';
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

const PHASE_LABEL: Record<string, string> = {
  idle: 'Ready to focus',
  work: 'Focus session',
  break: 'Short break',
  longBreak: 'Long break',
};

export function PomodoroPanel(): JSX.Element {
  const phase = usePomodoroStore((s) => s.phase);
  const remainingSeconds = usePomodoroStore((s) => s.remainingSeconds);
  const isRunning = usePomodoroStore((s) => s.isRunning);
  const completedWorkSessions = usePomodoroStore((s) => s.completedWorkSessions);
  const start = usePomodoroStore((s) => s.start);
  const pause = usePomodoroStore((s) => s.pause);
  const resume = usePomodoroStore((s) => s.resume);
  const reset = usePomodoroStore((s) => s.reset);
  const skip = usePomodoroStore((s) => s.skip);

  return (
    <div className="panel flex flex-col items-center gap-4 p-8">
      <span className="label">{PHASE_LABEL[phase]}</span>
      <span className="font-mono text-6xl font-semibold tabular-nums text-slate-50">
        {formatClock(remainingSeconds)}
      </span>
      <span className="text-xs text-slate-500">
        {completedWorkSessions} focus sessions completed today
      </span>

      <div className="flex gap-2">
        {phase === 'idle' && (
          <button type="button" className="btn-primary" onClick={() => void start()}>
            <Play size={15} />
            Start focusing
          </button>
        )}
        {phase !== 'idle' && isRunning && (
          <button type="button" className="btn-secondary" onClick={pause}>
            <Pause size={15} />
            Pause
          </button>
        )}
        {phase !== 'idle' && !isRunning && (
          <button type="button" className="btn-primary" onClick={resume}>
            <Play size={15} />
            Resume
          </button>
        )}
        {phase !== 'idle' && (
          <>
            <button type="button" className="btn-secondary" onClick={() => void skip()}>
              <SkipForward size={15} />
              Skip
            </button>
            <button type="button" className="btn-ghost" onClick={() => void reset()}>
              <RotateCcw size={15} />
              Reset
            </button>
          </>
        )}
      </div>
    </div>
  );
}
