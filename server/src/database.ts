import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';

export interface UserRow {
  id: number;
  username: string;
  name: string;
  password_hash: string;
  openingElo: number;
  tacticElo: number;
  points: number;
  streakDays: number;
}

export interface SM2Row {
  key: string;
  easeFactor: number;
  interval: number;
  repetitions: number;
  dueAt: string;
  lastReviewedAt: string | null;
}

export function openDatabase(databasePath: string): Database.Database {
  fs.mkdirSync(path.dirname(databasePath), { recursive: true });
  const database = new Database(databasePath);
  database.pragma('journal_mode = WAL');
  database.pragma('foreign_keys = ON');
  database.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL DEFAULT '',
      password_hash TEXT NOT NULL,
      openingElo INTEGER NOT NULL DEFAULT 800,
      tacticElo INTEGER NOT NULL DEFAULT 800,
      points INTEGER NOT NULL DEFAULT 0,
      streakDays INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS sm2_records (
      user_id INTEGER NOT NULL,
      key TEXT NOT NULL,
      easeFactor REAL NOT NULL,
      interval INTEGER NOT NULL,
      repetitions INTEGER NOT NULL,
      dueAt TEXT NOT NULL,
      lastReviewedAt TEXT,
      PRIMARY KEY (user_id, key),
      FOREIGN KEY (user_id) REFERENCES users(id)
    );
  `);
  const usernameColumn = database.prepare("PRAGMA table_info(users)").all() as Array<{ name: string }>;
  if (!usernameColumn.some((column) => column.name === 'username')) {
    throw new Error('Invalid users table schema');
  }
  if (!usernameColumn.some((column) => column.name === 'name')) {
    database.exec("ALTER TABLE users ADD COLUMN name TEXT NOT NULL DEFAULT ''");
    database.exec('UPDATE users SET name = username WHERE name = \'\'');
  }
  return database;
}
