import { NavLink } from 'react-router-dom';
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
import { cn } from '@/lib/cn';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/planner', label: 'Study Planner', icon: CalendarDays, end: false },
  { to: '/session', label: 'Session Assistant', icon: BookOpenCheck, end: false },
  { to: '/notes', label: 'Smart Notes', icon: NotebookPen, end: false },
  { to: '/analytics', label: 'Analytics', icon: BarChart3, end: false },
  { to: '/browser', label: 'Browser Companion', icon: Globe2, end: false },
  { to: '/focus', label: 'Productivity', icon: Timer, end: false },
  { to: '/settings', label: 'Settings', icon: SettingsIcon, end: false },
] as const;

export function Sidebar(): JSX.Element {
  return (
    <aside className="flex h-full w-60 shrink-0 flex-col border-r border-surface-border bg-surface-raised">
      <div className="flex items-center gap-2 px-4 py-4">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-sm font-bold text-white">
          A
        </div>
        <div className="text-sm font-semibold text-slate-100">Acellus Assistant</div>
      </div>
      <nav className="flex-1 space-y-1 px-2 py-2">
        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-accent/15 text-accent-soft'
                  : 'text-slate-400 hover:bg-surface-overlay hover:text-slate-200',
              )
            }
          >
            <Icon size={16} strokeWidth={2} />
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="border-t border-surface-border px-4 py-3 text-[11px] leading-snug text-slate-500">
        Assists with organization and workflow only. You must complete and submit your own
        coursework.
      </div>
    </aside>
  );
}
