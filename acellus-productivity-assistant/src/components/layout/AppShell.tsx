import type { PropsWithChildren } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { TopBar } from '@/components/layout/TopBar';
import { useUiStore } from '@/store/uiStore';
import { cn } from '@/lib/cn';

export function AppShell({ children }: PropsWithChildren): JSX.Element {
  const focusModeActive = useUiStore((s) => s.focusModeActive);

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-surface text-slate-200">
      <div
        className={cn(
          'transition-opacity duration-300',
          focusModeActive && 'opacity-30 hover:opacity-100',
        )}
      >
        <Sidebar />
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar />
        <main className="flex-1 overflow-y-auto px-6 py-6">
          <div className="mx-auto w-full max-w-6xl animate-fade-in">{children}</div>
        </main>
      </div>
    </div>
  );
}
