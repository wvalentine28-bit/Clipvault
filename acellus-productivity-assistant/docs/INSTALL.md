# Installation Guide

## Prerequisites

- Node.js >= 20 and npm
- A C/C++ toolchain (Python 3, make, a C++ compiler) — needed if `better-sqlite3`
  falls back to building from source instead of downloading a prebuilt binary
- ~1 GB free disk space (Electron + Chromium binaries)

## 1. Install dependencies

```bash
npm install
```

This downloads the Electron binary and, on the first `npm run test:e2e`, may
also require Chromium for Playwright:

```bash
npx playwright install chromium
```

### Restricted networks / offline CI

If your network blocks GitHub release downloads, set these before `npm install`
so native/binary downloads are skipped or built from source instead:

```bash
export ELECTRON_SKIP_BINARY_DOWNLOAD=1   # skip Electron's own binary download
export npm_config_build_from_source=true # compile better-sqlite3 from source
npm install
```

With `ELECTRON_SKIP_BINARY_DOWNLOAD=1`, `npm run type-check`, `npm run lint`,
`npm run build:renderer`, `npm run build:electron`, and `npm test` all still
work (they don't need the actual Electron binary). Launching the app
(`npm run dev`, `npm start`) does need the real binary, so run a plain
`npm install` (or `npm run rebuild:native` after fetching it separately) once
you have unrestricted network access.

If your environment provides a pre-installed Chromium in a non-standard path,
point Playwright's test runner at it instead of downloading one:

```bash
export PLAYWRIGHT_CHROMIUM_EXECUTABLE=/path/to/chrome
npm run test:e2e
```

## 2. Run in development

```bash
npm run dev
```

This starts the Vite dev server, compiles the Electron main process with
`tsc --watch`, and launches Electron once both are ready.

## 3. Type-check, lint, and test

```bash
npm run type-check
npm run lint
npm test
npm run build:renderer && npm run test:e2e
```

## 4. Build for production

```bash
npm run build
```

Outputs:

- `dist/renderer/` — the built React app (Vite)
- `dist/electron/` — the compiled main process and preload script

## 5. Package a distributable

```bash
npm run rebuild:native   # rebuild better-sqlite3 for Electron's Node ABI
npm run package          # or package:linux / package:mac / package:win
```

Packages are written to `release/`.

## Data storage

SQLite data lives under the OS-specific Electron `userData` directory (for
example `~/.config/acellus-productivity-assistant/data/acellus.sqlite3` on
Linux). Logs are written alongside it under `logs/main.log`.
