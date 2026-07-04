# Acellus Productivity Assistant

A desktop productivity assistant for students working through Acellus coursework.
It helps with organization, planning, note-taking, and focus — it never answers
questions, selects quiz/exam choices, or bypasses platform protections. You stay
responsible for completing and submitting your own work.

## Academic integrity boundary

This is a hard design constraint, not a feature toggle:

- The app never reads assessment content, never selects answers, and never
  submits quizzes or exams on your behalf.
- The **Browser Companion** (see `electron/services/browserCompanionService.ts`)
  only navigates to URLs you type, highlights text you've already selected,
  takes screenshots, and files completed downloads into folders.
- The **Smart Notes** generator (see `shared/notesProcessor.ts`) only
  reorganizes text you already wrote — summaries, key terms, and flashcards are
  extracted heuristically from your own notes, never fetched or invented from
  an external source.

## Features

- **Smart Dashboard** — courses, completion %, daily goals, time remaining,
  streaks, weekly progress, time per subject.
- **Study Planner** — organizes assignments and proposes a balanced daily
  schedule based on priority, due dates, and a daily time budget.
- **Session Assistant** — resume where you left off, bookmarks, reminders,
  completed-lesson tracking.
- **Smart Notes** — local, heuristic summaries / key terms / flashcards /
  review sheets from notes you write yourself.
- **Progress Analytics** — daily/weekly/monthly charts, subjects needing
  attention, average lesson duration, productivity trends.
- **Browser Companion** — Playwright-controlled browser window for opening and
  navigating your coursework (see the integrity boundary above).
- **Productivity Tools** — Pomodoro timer, break reminders, focus mode,
  distraction blocker, keyboard shortcuts, dark mode.

## Tech stack

TypeScript · Electron · React · Vite · Node.js · Playwright · Tailwind CSS ·
Zustand · SQLite (better-sqlite3) · ESLint · Prettier · Vitest

## Project structure

```
electron/            Main process (Node/Electron side)
  db/                 better-sqlite3 connection, schema, repositories
  services/           planner, analytics, notes, browser companion services
  ipc/                ipcMain handler registration
  main.ts             app entry point, window lifecycle
  preload.ts          contextBridge API surface (window.api)
shared/               Types + pure logic shared by main and renderer
  types.ts            Domain types
  ipc-channels.ts      IPC channel name registry
  api-contract.ts      window.api TypeScript contract
  planner.ts            Pure scheduling algorithm
  notesProcessor.ts      Pure note -> summary/flashcards heuristics
  analyticsCompute.ts    Pure analytics aggregation
src/                  React renderer
  components/          Feature pages + shared UI
  store/               Zustand stores (one per domain)
  lib/                 IPC client, class-name helper, chart color tokens
tests/
  unit/                Vitest unit tests (planner, notes, analytics)
  e2e/                 Playwright smoke test for the built renderer
```

## Scripts

| Command                           | Description                                                |
| --------------------------------- | ---------------------------------------------------------- |
| `npm run dev`                     | Vite dev server + Electron with hot reload                 |
| `npm run build`                   | Build renderer (Vite) and main process (tsc)               |
| `npm run package`                 | Build and package with electron-builder                    |
| `npm run type-check`              | `tsc --noEmit` for both renderer and main                  |
| `npm run lint` / `lint:fix`       | ESLint                                                     |
| `npm run format` / `format:check` | Prettier                                                   |
| `npm test`                        | Vitest unit tests                                          |
| `npm run test:e2e`                | Playwright smoke test (run `build:renderer` first)         |
| `npm run rebuild:native`          | Rebuild native modules (better-sqlite3) for Electron's ABI |

See `docs/INSTALL.md` for full setup and packaging instructions.
