import fs from 'node:fs';
import path from 'node:path';
import { app } from 'electron';
import Database from 'better-sqlite3';
import log from '../logger';
import { runMigrations } from './schema';

let db: Database.Database | null = null;

export function getDatabasePath(): string {
  const dir = path.join(app.getPath('userData'), 'data');
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  return path.join(dir, 'acellus.sqlite3');
}

export function getDb(): Database.Database {
  if (db) return db;

  const dbPath = getDatabasePath();
  db = new Database(dbPath);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  runMigrations(db);
  log.info(`SQLite database ready at ${dbPath}`);
  return db;
}

export function closeDb(): void {
  db?.close();
  db = null;
}
