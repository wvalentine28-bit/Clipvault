import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';
import { startStaticServer, type StaticServerHandle } from './staticServer';

const RENDERER_DIST = path.resolve(__dirname, '../../dist/renderer');

let server: StaticServerHandle;

test.beforeAll(async () => {
  if (!fs.existsSync(path.join(RENDERER_DIST, 'index.html'))) {
    throw new Error('dist/renderer/index.html not found — run "npm run build:renderer" first.');
  }
  server = await startStaticServer(RENDERER_DIST);
});

test.afterAll(async () => {
  await server.close();
});

test('renders the dashboard shell using a mocked preload API', async ({ page }) => {
  await page.addInitScript(() => {
    const empty = async () => [];
    const nullResult = async () => null;
    (window as unknown as { api: Record<string, unknown> }).api = {
      courses: { list: empty, create: empty, update: empty, remove: async () => undefined },
      assignments: {
        list: empty,
        create: empty,
        update: empty,
        remove: async () => undefined,
        complete: empty,
      },
      sessions: { list: empty, start: empty, stop: empty, active: nullResult },
      goals: { list: empty, upsert: empty, today: nullResult },
      notes: {
        list: empty,
        get: nullResult,
        create: empty,
        update: empty,
        remove: async () => undefined,
        generate: async () => ({ summary: [], keyTerms: [], flashcards: [] }),
      },
      flashcards: { listByNote: empty, create: empty, remove: async () => undefined },
      bookmarks: { list: empty, create: empty, remove: async () => undefined },
      reminders: { list: empty, create: empty, toggle: empty, remove: async () => undefined },
      settings: {
        get: async () => ({
          theme: 'dark',
          focusModeEnabled: false,
          distractionBlockerEnabled: false,
          blockedDomains: [],
          pomodoroWorkMinutes: 25,
          pomodoroBreakMinutes: 5,
          pomodoroLongBreakMinutes: 15,
          pomodoroSessionsUntilLongBreak: 4,
          dailyGoalMinutes: 60,
        }),
        update: async () => ({
          theme: 'dark',
          focusModeEnabled: false,
          distractionBlockerEnabled: false,
          blockedDomains: [],
          pomodoroWorkMinutes: 25,
          pomodoroBreakMinutes: 5,
          pomodoroLongBreakMinutes: 15,
          pomodoroSessionsUntilLongBreak: 4,
          dailyGoalMinutes: 60,
        }),
      },
      analytics: {
        summary: async () => ({
          daily: [],
          weekly: [],
          monthly: [],
          subjectBreakdown: [],
          trends: [],
          averageLessonDurationMinutes: 0,
          subjectsNeedingAttention: [],
          currentStreakDays: 0,
          longestStreakDays: 0,
        }),
      },
      planner: { generate: async () => ({ schedule: [], unscheduled: [] }) },
      browserCompanion: {
        open: async () => ({ running: false, currentUrl: null }),
        navigate: async () => ({ running: false, currentUrl: null }),
        highlightSelection: async () => ({ highlighted: false }),
        screenshot: async () => ({ filePath: '', takenAt: '' }),
        close: async () => ({ running: false, currentUrl: null }),
        status: async () => ({ running: false, currentUrl: null }),
        listDownloads: empty,
      },
      system: { openExternal: async () => undefined, getAppVersion: async () => '1.0.0' },
    };
  });

  await page.goto(server.url);

  await expect(page.getByText('Acellus Assistant')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();

  await page.getByRole('link', { name: /Study Planner/i }).click();
  await expect(page.getByRole('heading', { name: 'Study Planner' })).toBeVisible();
});
