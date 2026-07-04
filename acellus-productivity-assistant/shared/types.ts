/**
 * Domain types shared between the Electron main process and the React renderer.
 * Keeping these in one place ensures the IPC boundary stays type-safe end to end.
 */

export type AssignmentType = 'lesson' | 'quiz' | 'exam' | 'project' | 'reading' | 'other';
export type Priority = 'low' | 'medium' | 'high';
export type SessionKind = 'study' | 'pomodoro' | 'lesson' | 'break';

export interface Course {
  id: number;
  name: string;
  subject: string;
  color: string;
  totalLessons: number;
  completedLessons: number;
  createdAt: string;
  updatedAt: string;
}

export type CourseInput = Pick<Course, 'name' | 'subject' | 'color' | 'totalLessons'> &
  Partial<Pick<Course, 'completedLessons'>>;

export interface Assignment {
  id: number;
  courseId: number;
  title: string;
  type: AssignmentType;
  dueDate: string | null;
  estimatedMinutes: number;
  priority: Priority;
  completed: boolean;
  completedAt: string | null;
  createdAt: string;
}

export type AssignmentInput = Pick<
  Assignment,
  'courseId' | 'title' | 'type' | 'dueDate' | 'estimatedMinutes' | 'priority'
>;

export interface StudySession {
  id: number;
  courseId: number | null;
  assignmentId: number | null;
  kind: SessionKind;
  startedAt: string;
  endedAt: string | null;
  durationSeconds: number;
  notes: string | null;
}

export interface Goal {
  id: number;
  date: string;
  targetMinutes: number;
  targetLessons: number;
  createdAt: string;
}

export type GoalInput = Pick<Goal, 'date' | 'targetMinutes' | 'targetLessons'>;

export interface Note {
  id: number;
  courseId: number | null;
  title: string;
  content: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export type NoteInput = Pick<Note, 'courseId' | 'title' | 'content' | 'tags'>;

export interface Flashcard {
  id: number;
  noteId: number;
  front: string;
  back: string;
  createdAt: string;
}

export interface NoteGenerationResult {
  summary: string[];
  keyTerms: { term: string; context: string }[];
  flashcards: { front: string; back: string }[];
}

export interface Bookmark {
  id: number;
  courseId: number | null;
  title: string;
  url: string;
  lessonName: string | null;
  createdAt: string;
}

export type BookmarkInput = Pick<Bookmark, 'courseId' | 'title' | 'url' | 'lessonName'>;

export interface Reminder {
  id: number;
  title: string;
  remindAt: string;
  note: string | null;
  done: boolean;
  createdAt: string;
}

export type ReminderInput = Pick<Reminder, 'title' | 'remindAt' | 'note'>;

export interface AppSettings {
  theme: 'dark' | 'light' | 'system';
  focusModeEnabled: boolean;
  distractionBlockerEnabled: boolean;
  blockedDomains: string[];
  pomodoroWorkMinutes: number;
  pomodoroBreakMinutes: number;
  pomodoroLongBreakMinutes: number;
  pomodoroSessionsUntilLongBreak: number;
  dailyGoalMinutes: number;
}

export interface DailyProgressPoint {
  date: string;
  minutes: number;
  lessonsCompleted: number;
}

export interface SubjectTimeBreakdown {
  subject: string;
  minutes: number;
  color: string;
}

export interface ProductivityTrendPoint {
  date: string;
  averageSessionMinutes: number;
  sessionsCount: number;
}

export interface AnalyticsSummary {
  daily: DailyProgressPoint[];
  weekly: DailyProgressPoint[];
  monthly: DailyProgressPoint[];
  subjectBreakdown: SubjectTimeBreakdown[];
  trends: ProductivityTrendPoint[];
  averageLessonDurationMinutes: number;
  subjectsNeedingAttention: { subject: string; completionRate: number }[];
  currentStreakDays: number;
  longestStreakDays: number;
}

export interface ScheduledBlock {
  date: string;
  assignmentId: number;
  title: string;
  courseId: number;
  courseName: string;
  estimatedMinutes: number;
  priority: Priority;
  dueDate: string | null;
}

export interface DailySchedule {
  date: string;
  totalMinutes: number;
  blocks: ScheduledBlock[];
}

export interface PlannerResult {
  schedule: DailySchedule[];
  unscheduled: ScheduledBlock[];
}

export interface BrowserCompanionStatus {
  running: boolean;
  currentUrl: string | null;
}

export interface ScreenshotResult {
  filePath: string;
  takenAt: string;
}

export interface DownloadEntry {
  fileName: string;
  filePath: string;
  category: string;
  savedAt: string;
}
