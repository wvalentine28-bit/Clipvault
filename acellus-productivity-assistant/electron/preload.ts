import { contextBridge, ipcRenderer } from 'electron';
import { IpcChannels } from '../shared/ipc-channels';
import type { AcellusApi } from '../shared/api-contract';

const api: AcellusApi = {
  courses: {
    list: () => ipcRenderer.invoke(IpcChannels.courses.list),
    create: (input) => ipcRenderer.invoke(IpcChannels.courses.create, input),
    update: (id, input) => ipcRenderer.invoke(IpcChannels.courses.update, id, input),
    remove: (id) => ipcRenderer.invoke(IpcChannels.courses.remove, id),
  },
  assignments: {
    list: (courseId) => ipcRenderer.invoke(IpcChannels.assignments.list, courseId),
    create: (input) => ipcRenderer.invoke(IpcChannels.assignments.create, input),
    update: (id, input) => ipcRenderer.invoke(IpcChannels.assignments.update, id, input),
    remove: (id) => ipcRenderer.invoke(IpcChannels.assignments.remove, id),
    complete: (id, completed) =>
      ipcRenderer.invoke(IpcChannels.assignments.complete, id, completed),
  },
  sessions: {
    list: (limit) => ipcRenderer.invoke(IpcChannels.sessions.list, limit),
    start: (input) => ipcRenderer.invoke(IpcChannels.sessions.start, input),
    stop: (id, notes) => ipcRenderer.invoke(IpcChannels.sessions.stop, id, notes),
    active: () => ipcRenderer.invoke(IpcChannels.sessions.active),
  },
  goals: {
    list: () => ipcRenderer.invoke(IpcChannels.goals.list),
    upsert: (input) => ipcRenderer.invoke(IpcChannels.goals.upsert, input),
    today: () => ipcRenderer.invoke(IpcChannels.goals.today),
  },
  notes: {
    list: (courseId) => ipcRenderer.invoke(IpcChannels.notes.list, courseId),
    get: (id) => ipcRenderer.invoke(IpcChannels.notes.get, id),
    create: (input) => ipcRenderer.invoke(IpcChannels.notes.create, input),
    update: (id, input) => ipcRenderer.invoke(IpcChannels.notes.update, id, input),
    remove: (id) => ipcRenderer.invoke(IpcChannels.notes.remove, id),
    generate: (content) => ipcRenderer.invoke(IpcChannels.notes.generate, content),
  },
  flashcards: {
    listByNote: (noteId) => ipcRenderer.invoke(IpcChannels.flashcards.listByNote, noteId),
    create: (noteId, front, back) =>
      ipcRenderer.invoke(IpcChannels.flashcards.create, noteId, front, back),
    remove: (id) => ipcRenderer.invoke(IpcChannels.flashcards.remove, id),
  },
  bookmarks: {
    list: () => ipcRenderer.invoke(IpcChannels.bookmarks.list),
    create: (input) => ipcRenderer.invoke(IpcChannels.bookmarks.create, input),
    remove: (id) => ipcRenderer.invoke(IpcChannels.bookmarks.remove, id),
  },
  reminders: {
    list: () => ipcRenderer.invoke(IpcChannels.reminders.list),
    create: (input) => ipcRenderer.invoke(IpcChannels.reminders.create, input),
    toggle: (id, done) => ipcRenderer.invoke(IpcChannels.reminders.toggle, id, done),
    remove: (id) => ipcRenderer.invoke(IpcChannels.reminders.remove, id),
  },
  settings: {
    get: () => ipcRenderer.invoke(IpcChannels.settings.get),
    update: (patch) => ipcRenderer.invoke(IpcChannels.settings.update, patch),
  },
  analytics: {
    summary: () => ipcRenderer.invoke(IpcChannels.analytics.summary),
  },
  planner: {
    generate: (daysAhead, dailyCapacityMinutes) =>
      ipcRenderer.invoke(IpcChannels.planner.generate, daysAhead, dailyCapacityMinutes),
  },
  browserCompanion: {
    open: (url) => ipcRenderer.invoke(IpcChannels.browserCompanion.open, url),
    navigate: (url) => ipcRenderer.invoke(IpcChannels.browserCompanion.navigate, url),
    highlightSelection: (color) =>
      ipcRenderer.invoke(IpcChannels.browserCompanion.highlightSelection, color),
    screenshot: () => ipcRenderer.invoke(IpcChannels.browserCompanion.screenshot),
    close: () => ipcRenderer.invoke(IpcChannels.browserCompanion.close),
    status: () => ipcRenderer.invoke(IpcChannels.browserCompanion.status),
    listDownloads: () => ipcRenderer.invoke(IpcChannels.browserCompanion.listDownloads),
  },
  system: {
    openExternal: (url) => ipcRenderer.invoke(IpcChannels.system.openExternal, url),
    getAppVersion: () => ipcRenderer.invoke(IpcChannels.system.getAppVersion),
  },
};

contextBridge.exposeInMainWorld('api', api);
