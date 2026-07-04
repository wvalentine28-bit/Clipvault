import { defineConfig } from '@playwright/test';

// Allows CI/sandboxed environments with a pre-provisioned Chromium binary in a
// non-standard location to point Playwright at it instead of downloading one.
const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE;

export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 30_000,
  retries: 0,
  reporter: [['list']],
  use: {
    trace: 'retain-on-failure',
    launchOptions: executablePath ? { executablePath } : {},
  },
});
