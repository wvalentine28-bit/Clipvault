import { app, ipcMain, shell } from 'electron';
import { IpcChannels } from '../../shared/ipc-channels';
import type {
  AppSettings,
  AssignmentInput,
  BookmarkInput,
  CourseInput,
  GoalInput,
  NoteInput,
  ReminderInput,
  SessionKind,
} from '../../shared/types';
import log from '../logger';

import * as courses from '../db/repositories/courses';
import * as assignments from '../db/repositories/assignments';
import * as sessions from '../db/repositories/sessions';
import * as goals from '../db/repositories/goals';
import * as notes from '../db/repositories/notes';
import * as flashcards from '../db/repositories/flashcards';
import * as bookmarks from '../db/repositories/bookmarks';
import * as reminders from '../db/repositories/reminders';
import * as settings from '../db/repositories/settings';
import { generateNoteMaterials } from '../../shared/notesProcessor';
import { getAnalyticsSummary } from '../services/analyticsService';
import { generatePlan } from '../services/plannerService';
import * as browserCompanion from '../services/browserCompanionService';

/** Wraps ipcMain.handle with consistent error logging so failures surface in the log file. */
function handle<Args extends unknown[], Result>(
  channel: string,
  fn: (...args: Args) => Result | Promise<Result>,
): void {
  ipcMain.handle(channel, async (_event, ...args: Args) => {
    try {
      return await fn(...args);
    } catch (error) {
      log.error(`IPC handler failed for ${channel}:`, error);
      throw error;
    }
  });
}

export function registerIpcHandlers(): void {
  handle(IpcChannels.courses.list, () => courses.listCourses());
  handle(IpcChannels.courses.create, (input: CourseInput) => courses.createCourse(input));
  handle(IpcChannels.courses.update, (id: number, input: Partial<CourseInput>) =>
    courses.updateCourse(id, input),
  );
  handle(IpcChannels.courses.remove, (id: number) => courses.removeCourse(id));

  handle(IpcChannels.assignments.list, (courseId?: number) =>
    assignments.listAssignments(courseId),
  );
  handle(IpcChannels.assignments.create, (input: AssignmentInput) =>
    assignments.createAssignment(input),
  );
  handle(IpcChannels.assignments.update, (id: number, input: Partial<AssignmentInput>) =>
    assignments.updateAssignment(id, input),
  );
  handle(IpcChannels.assignments.remove, (id: number) => assignments.removeAssignment(id));
  handle(IpcChannels.assignments.complete, (id: number, completed: boolean) =>
    assignments.setAssignmentCompleted(id, completed),
  );

  handle(IpcChannels.sessions.list, (limit?: number) => sessions.listSessions(limit));
  handle(
    IpcChannels.sessions.start,
    (input: { courseId?: number | null; assignmentId?: number | null; kind: SessionKind }) =>
      sessions.startSession(input),
  );
  handle(IpcChannels.sessions.stop, (id: number, notes?: string) =>
    sessions.stopSession(id, notes),
  );
  handle(IpcChannels.sessions.active, () => sessions.getActiveSession());

  handle(IpcChannels.goals.list, () => goals.listGoals());
  handle(IpcChannels.goals.upsert, (input: GoalInput) => goals.upsertGoal(input));
  handle(IpcChannels.goals.today, () => goals.getTodayGoal());

  handle(IpcChannels.notes.list, (courseId?: number) => notes.listNotes(courseId));
  handle(IpcChannels.notes.get, (id: number) => notes.getNote(id));
  handle(IpcChannels.notes.create, (input: NoteInput) => notes.createNote(input));
  handle(IpcChannels.notes.update, (id: number, input: Partial<NoteInput>) =>
    notes.updateNote(id, input),
  );
  handle(IpcChannels.notes.remove, (id: number) => notes.removeNote(id));
  handle(IpcChannels.notes.generate, (content: string) => generateNoteMaterials(content));

  handle(IpcChannels.flashcards.listByNote, (noteId: number) =>
    flashcards.listFlashcardsByNote(noteId),
  );
  handle(IpcChannels.flashcards.create, (noteId: number, front: string, back: string) =>
    flashcards.createFlashcard(noteId, front, back),
  );
  handle(IpcChannels.flashcards.remove, (id: number) => flashcards.removeFlashcard(id));

  handle(IpcChannels.bookmarks.list, () => bookmarks.listBookmarks());
  handle(IpcChannels.bookmarks.create, (input: BookmarkInput) => bookmarks.createBookmark(input));
  handle(IpcChannels.bookmarks.remove, (id: number) => bookmarks.removeBookmark(id));

  handle(IpcChannels.reminders.list, () => reminders.listReminders());
  handle(IpcChannels.reminders.create, (input: ReminderInput) => reminders.createReminder(input));
  handle(IpcChannels.reminders.toggle, (id: number, done: boolean) =>
    reminders.toggleReminder(id, done),
  );
  handle(IpcChannels.reminders.remove, (id: number) => reminders.removeReminder(id));

  handle(IpcChannels.settings.get, () => settings.getSettings());
  handle(IpcChannels.settings.update, (patch: Partial<AppSettings>) =>
    settings.updateSettings(patch),
  );

  handle(IpcChannels.analytics.summary, () => getAnalyticsSummary());

  handle(IpcChannels.planner.generate, (daysAhead: number, dailyCapacityMinutes: number) =>
    generatePlan(daysAhead, dailyCapacityMinutes),
  );

  handle(IpcChannels.browserCompanion.open, (url: string) => browserCompanion.openCompanion(url));
  handle(IpcChannels.browserCompanion.navigate, (url: string) =>
    browserCompanion.navigateCompanion(url),
  );
  handle(IpcChannels.browserCompanion.highlightSelection, (color?: string) =>
    browserCompanion.highlightCompanionSelection(color),
  );
  handle(IpcChannels.browserCompanion.screenshot, () => browserCompanion.takeCompanionScreenshot());
  handle(IpcChannels.browserCompanion.close, () => browserCompanion.closeCompanion());
  handle(IpcChannels.browserCompanion.status, () => browserCompanion.getCompanionStatus());
  handle(IpcChannels.browserCompanion.listDownloads, () =>
    browserCompanion.listCompanionDownloads(),
  );

  handle(IpcChannels.system.openExternal, (url: string) => shell.openExternal(url));
  handle(IpcChannels.system.getAppVersion, () => app.getVersion());
}
