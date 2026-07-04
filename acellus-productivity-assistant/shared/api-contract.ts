import type {
  AnalyticsSummary,
  AppSettings,
  Assignment,
  AssignmentInput,
  Bookmark,
  BookmarkInput,
  BrowserCompanionStatus,
  Course,
  CourseInput,
  DownloadEntry,
  Flashcard,
  Goal,
  GoalInput,
  Note,
  NoteGenerationResult,
  NoteInput,
  PlannerResult,
  Reminder,
  ReminderInput,
  ScreenshotResult,
  StudySession,
} from './types';

/**
 * The full surface exposed on `window.api` via the preload contextBridge.
 * Every method is a thin, typed wrapper around `ipcRenderer.invoke`.
 */
export interface AcellusApi {
  courses: {
    list(): Promise<Course[]>;
    create(input: CourseInput): Promise<Course>;
    update(id: number, input: Partial<CourseInput>): Promise<Course>;
    remove(id: number): Promise<void>;
  };
  assignments: {
    list(courseId?: number): Promise<Assignment[]>;
    create(input: AssignmentInput): Promise<Assignment>;
    update(id: number, input: Partial<AssignmentInput>): Promise<Assignment>;
    remove(id: number): Promise<void>;
    complete(id: number, completed: boolean): Promise<Assignment>;
  };
  sessions: {
    list(limit?: number): Promise<StudySession[]>;
    start(input: {
      courseId?: number | null;
      assignmentId?: number | null;
      kind: StudySession['kind'];
    }): Promise<StudySession>;
    stop(id: number, notes?: string): Promise<StudySession>;
    active(): Promise<StudySession | null>;
  };
  goals: {
    list(): Promise<Goal[]>;
    upsert(input: GoalInput): Promise<Goal>;
    today(): Promise<Goal | null>;
  };
  notes: {
    list(courseId?: number): Promise<Note[]>;
    get(id: number): Promise<Note | null>;
    create(input: NoteInput): Promise<Note>;
    update(id: number, input: Partial<NoteInput>): Promise<Note>;
    remove(id: number): Promise<void>;
    generate(content: string): Promise<NoteGenerationResult>;
  };
  flashcards: {
    listByNote(noteId: number): Promise<Flashcard[]>;
    create(noteId: number, front: string, back: string): Promise<Flashcard>;
    remove(id: number): Promise<void>;
  };
  bookmarks: {
    list(): Promise<Bookmark[]>;
    create(input: BookmarkInput): Promise<Bookmark>;
    remove(id: number): Promise<void>;
  };
  reminders: {
    list(): Promise<Reminder[]>;
    create(input: ReminderInput): Promise<Reminder>;
    toggle(id: number, done: boolean): Promise<Reminder>;
    remove(id: number): Promise<void>;
  };
  settings: {
    get(): Promise<AppSettings>;
    update(patch: Partial<AppSettings>): Promise<AppSettings>;
  };
  analytics: {
    summary(): Promise<AnalyticsSummary>;
  };
  planner: {
    generate(daysAhead: number, dailyCapacityMinutes: number): Promise<PlannerResult>;
  };
  browserCompanion: {
    open(url: string): Promise<BrowserCompanionStatus>;
    navigate(url: string): Promise<BrowserCompanionStatus>;
    highlightSelection(color?: string): Promise<{ highlighted: boolean }>;
    screenshot(): Promise<ScreenshotResult>;
    close(): Promise<BrowserCompanionStatus>;
    status(): Promise<BrowserCompanionStatus>;
    listDownloads(): Promise<DownloadEntry[]>;
  };
  system: {
    openExternal(url: string): Promise<void>;
    getAppVersion(): Promise<string>;
  };
}
