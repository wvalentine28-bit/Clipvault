import { useEffect } from 'react';
import { Route, Routes } from 'react-router-dom';
import { AppShell } from '@/components/layout/AppShell';
import { CommandPalette } from '@/components/command-palette/CommandPalette';
import { useSettingsStore } from '@/store/settingsStore';
import { useCoursesStore } from '@/store/coursesStore';
import { useUiStore } from '@/store/uiStore';
import { DashboardPage } from '@/components/dashboard/DashboardPage';
import { PlannerPage } from '@/components/planner/PlannerPage';
import { SessionPage } from '@/components/session/SessionPage';
import { NotesPage } from '@/components/notes/NotesPage';
import { AnalyticsPage } from '@/components/analytics/AnalyticsPage';
import { BrowserCompanionPage } from '@/components/browser-companion/BrowserCompanionPage';
import { ProductivityPage } from '@/components/productivity/ProductivityPage';
import { SettingsPage } from '@/components/settings/SettingsPage';

export default function App(): JSX.Element {
  const fetchSettings = useSettingsStore((s) => s.fetchSettings);
  const fetchCourses = useCoursesStore((s) => s.fetchCourses);
  const toggleCommandPalette = useUiStore((s) => s.toggleCommandPalette);

  useEffect(() => {
    void fetchSettings();
    void fetchCourses();
  }, [fetchSettings, fetchCourses]);

  useEffect(() => {
    function handleKeydown(event: KeyboardEvent): void {
      const isMeta = event.metaKey || event.ctrlKey;
      if (isMeta && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        toggleCommandPalette();
      }
    }
    window.addEventListener('keydown', handleKeydown);
    return () => window.removeEventListener('keydown', handleKeydown);
  }, [toggleCommandPalette]);

  return (
    <>
      <CommandPalette />
      <AppShell>
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/planner" element={<PlannerPage />} />
          <Route path="/session" element={<SessionPage />} />
          <Route path="/notes" element={<NotesPage />} />
          <Route path="/analytics" element={<AnalyticsPage />} />
          <Route path="/browser" element={<BrowserCompanionPage />} />
          <Route path="/focus" element={<ProductivityPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Routes>
      </AppShell>
    </>
  );
}
