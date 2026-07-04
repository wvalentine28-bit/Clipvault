import { Command } from 'cmdk';
import { useNavigate } from 'react-router-dom';
import {
  BarChart3,
  BookOpenCheck,
  CalendarDays,
  Globe2,
  LayoutDashboard,
  NotebookPen,
  Settings as SettingsIcon,
  Timer,
} from 'lucide-react';
import { useUiStore } from '@/store/uiStore';
import { usePomodoroStore } from '@/store/pomodoroStore';

const PAGES = [
  { to: '/', label: 'Go to Dashboard', icon: LayoutDashboard },
  { to: '/planner', label: 'Go to Study Planner', icon: CalendarDays },
  { to: '/session', label: 'Go to Session Assistant', icon: BookOpenCheck },
  { to: '/notes', label: 'Go to Smart Notes', icon: NotebookPen },
  { to: '/analytics', label: 'Go to Analytics', icon: BarChart3 },
  { to: '/browser', label: 'Go to Browser Companion', icon: Globe2 },
  { to: '/focus', label: 'Go to Productivity Tools', icon: Timer },
  { to: '/settings', label: 'Go to Settings', icon: SettingsIcon },
] as const;

export function CommandPalette(): JSX.Element {
  const open = useUiStore((s) => s.commandPaletteOpen);
  const setOpen = useUiStore((s) => s.setCommandPaletteOpen);
  const startPomodoro = usePomodoroStore((s) => s.start);
  const navigate = useNavigate();

  function go(to: string): void {
    navigate(to);
    setOpen(false);
  }

  return (
    <Command.Dialog
      open={open}
      onOpenChange={setOpen}
      label="Command palette"
      className="fixed left-1/2 top-24 z-50 w-full max-w-lg -translate-x-1/2 overflow-hidden rounded-xl border border-surface-border bg-surface-raised shadow-panel animate-slide-up"
    >
      <Command.Input
        autoFocus
        placeholder="Type a command or search…"
        className="w-full border-b border-surface-border bg-transparent px-4 py-3 text-sm text-slate-100 outline-none placeholder:text-slate-500"
      />
      <Command.List className="max-h-80 overflow-y-auto p-2">
        <Command.Empty className="px-3 py-6 text-center text-sm text-slate-500">
          No results found.
        </Command.Empty>

        <Command.Group
          heading="Navigate"
          className="text-xs text-slate-500 [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5"
        >
          {PAGES.map(({ to, label, icon: Icon }) => (
            <Command.Item
              key={to}
              onSelect={() => go(to)}
              className="flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-200 aria-selected:bg-accent/20 aria-selected:text-accent-soft"
            >
              <Icon size={15} />
              {label}
            </Command.Item>
          ))}
        </Command.Group>

        <Command.Group
          heading="Actions"
          className="text-xs text-slate-500 [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5"
        >
          <Command.Item
            onSelect={() => {
              void startPomodoro();
              setOpen(false);
            }}
            className="flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-200 aria-selected:bg-accent/20 aria-selected:text-accent-soft"
          >
            <Timer size={15} />
            Start a Pomodoro session
          </Command.Item>
        </Command.Group>
      </Command.List>
    </Command.Dialog>
  );
}
