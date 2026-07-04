import { create } from 'zustand';
import { api } from '@/lib/api';
import { useSettingsStore } from '@/store/settingsStore';

export type PomodoroPhase = 'idle' | 'work' | 'break' | 'longBreak';

interface PomodoroState {
  phase: PomodoroPhase;
  remainingSeconds: number;
  isRunning: boolean;
  completedWorkSessions: number;
  sessionId: number | null;
  start: () => Promise<void>;
  pause: () => void;
  resume: () => void;
  reset: () => Promise<void>;
  skip: () => Promise<void>;
}

let intervalId: ReturnType<typeof setInterval> | null = null;

function clearTimer(): void {
  if (intervalId !== null) {
    clearInterval(intervalId);
    intervalId = null;
  }
}

function minutesFor(phase: PomodoroPhase): number {
  const settings = useSettingsStore.getState().settings;
  if (!settings) return phase === 'work' ? 25 : 5;
  if (phase === 'work') return settings.pomodoroWorkMinutes;
  if (phase === 'longBreak') return settings.pomodoroLongBreakMinutes;
  return settings.pomodoroBreakMinutes;
}

export const usePomodoroStore = create<PomodoroState>((set, get) => {
  async function advancePhase(): Promise<void> {
    const state = get();
    if (state.sessionId !== null) {
      await api.sessions.stop(state.sessionId);
    }

    const settings = useSettingsStore.getState().settings;
    const sessionsUntilLongBreak = settings?.pomodoroSessionsUntilLongBreak ?? 4;

    let nextPhase: PomodoroPhase;
    let completedWorkSessions = state.completedWorkSessions;

    if (state.phase === 'work') {
      completedWorkSessions += 1;
      nextPhase = completedWorkSessions % sessionsUntilLongBreak === 0 ? 'longBreak' : 'break';
    } else {
      nextPhase = 'work';
    }

    const session = await api.sessions.start({
      kind: nextPhase === 'work' ? 'pomodoro' : 'break',
    });

    set({
      phase: nextPhase,
      remainingSeconds: minutesFor(nextPhase) * 60,
      completedWorkSessions,
      sessionId: session.id,
      isRunning: true,
    });
  }

  function tick(): void {
    const { remainingSeconds, isRunning } = get();
    if (!isRunning) return;
    if (remainingSeconds <= 1) {
      void advancePhase();
      return;
    }
    set({ remainingSeconds: remainingSeconds - 1 });
  }

  function runTimer(): void {
    clearTimer();
    intervalId = setInterval(tick, 1000);
  }

  return {
    phase: 'idle',
    remainingSeconds: minutesFor('work') * 60,
    isRunning: false,
    completedWorkSessions: 0,
    sessionId: null,

    start: async () => {
      const session = await api.sessions.start({ kind: 'pomodoro' });
      set({
        phase: 'work',
        remainingSeconds: minutesFor('work') * 60,
        isRunning: true,
        sessionId: session.id,
      });
      runTimer();
    },

    pause: () => {
      set({ isRunning: false });
    },

    resume: () => {
      set({ isRunning: true });
      runTimer();
    },

    reset: async () => {
      clearTimer();
      const state = get();
      if (state.sessionId !== null) {
        await api.sessions.stop(state.sessionId);
      }
      set({
        phase: 'idle',
        remainingSeconds: minutesFor('work') * 60,
        isRunning: false,
        completedWorkSessions: 0,
        sessionId: null,
      });
    },

    skip: async () => {
      await advancePhase();
      runTimer();
    },
  };
});
