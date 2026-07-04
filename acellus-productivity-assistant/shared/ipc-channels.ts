/**
 * Central registry of IPC channel names. Using a single source of truth prevents
 * typos from silently breaking the main <-> renderer bridge.
 */
export const IpcChannels = {
  courses: {
    list: 'courses:list',
    create: 'courses:create',
    update: 'courses:update',
    remove: 'courses:remove',
  },
  assignments: {
    list: 'assignments:list',
    create: 'assignments:create',
    update: 'assignments:update',
    remove: 'assignments:remove',
    complete: 'assignments:complete',
  },
  sessions: {
    list: 'sessions:list',
    start: 'sessions:start',
    stop: 'sessions:stop',
    active: 'sessions:active',
  },
  goals: {
    list: 'goals:list',
    upsert: 'goals:upsert',
    today: 'goals:today',
  },
  notes: {
    list: 'notes:list',
    get: 'notes:get',
    create: 'notes:create',
    update: 'notes:update',
    remove: 'notes:remove',
    generate: 'notes:generate',
  },
  flashcards: {
    listByNote: 'flashcards:listByNote',
    create: 'flashcards:create',
    remove: 'flashcards:remove',
  },
  bookmarks: {
    list: 'bookmarks:list',
    create: 'bookmarks:create',
    remove: 'bookmarks:remove',
  },
  reminders: {
    list: 'reminders:list',
    create: 'reminders:create',
    toggle: 'reminders:toggle',
    remove: 'reminders:remove',
  },
  settings: {
    get: 'settings:get',
    update: 'settings:update',
  },
  analytics: {
    summary: 'analytics:summary',
  },
  planner: {
    generate: 'planner:generate',
  },
  browserCompanion: {
    open: 'browserCompanion:open',
    navigate: 'browserCompanion:navigate',
    highlightSelection: 'browserCompanion:highlightSelection',
    screenshot: 'browserCompanion:screenshot',
    close: 'browserCompanion:close',
    status: 'browserCompanion:status',
    listDownloads: 'browserCompanion:listDownloads',
  },
  system: {
    openExternal: 'system:openExternal',
    getAppVersion: 'system:getAppVersion',
  },
} as const;
