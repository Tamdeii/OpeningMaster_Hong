import express, { type NextFunction, type Request, type Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import type Database from 'better-sqlite3';
import path from 'node:path';
import fs from 'node:fs';
import type { UserRow, SM2Row } from './database.js';
import { openings } from '../../src/data/openings.js';
import { tactics } from '../../src/data/tactics.js';

interface AuthRequest extends Request {
  userId?: number;
}

export interface AppOptions {
  database: Database.Database;
  jwtSecret: string;
  production?: boolean;
  staticDir?: string;
}

function publicUser(row: UserRow) {
  return {
    id: row.id,
    username: row.username,
    name: row.name || row.username,
    openingElo: row.openingElo,
    tacticElo: row.tacticElo,
    points: row.points,
    streakDays: row.streakDays,
  };
}

function accuracyScore(mistakes: number, hints: number, failed = false): number {
  if (failed) return 0;
  if (mistakes === 0 && hints === 0) return 1;
  if (mistakes <= 1 && hints <= 1) return 0.65;
  return 0.35;
}

function reward(playerElo: number, itemElo: number, accuracy: number, mistakes: number, hints: number, streakDays: number, basePoints: number) {
  const expected = 1 / (1 + 10 ** ((itemElo - playerElo) / 400));
  const eloDelta = Math.round(32 * (accuracy - expected));
  const difficultyBonus = Math.max(0, Math.round((itemElo - playerElo) / 8));
  const streakBonus = Math.min(25, streakDays * 3);
  const points = accuracy > 0
    ? Math.max(10, basePoints + difficultyBonus + streakBonus - mistakes * 10 - hints * 8)
    : 0;
  return { eloDelta, points };
}

export function createApp(options: AppOptions) {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  const authenticate = (request: AuthRequest, response: Response, next: NextFunction) => {
    const header = request.headers.authorization;
    if (!header?.startsWith('Bearer ')) {
      response.status(401).json({ error: 'Unauthorized' });
      return;
    }
    let userId: number;
    try {
      const payload = jwt.verify(header.slice(7), options.jwtSecret) as { userId: number };
      userId = payload.userId;
    } catch {
      response.status(401).json({ error: 'Unauthorized' });
      return;
    }
    const user = options.database.prepare('SELECT id FROM users WHERE id = ?').get(userId);
    if (!user) {
      response.status(401).json({ error: 'Unauthorized' });
      return;
    }
    request.userId = userId;
    next();
  };

  app.get('/api/health', (_request, response) => {
    response.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  app.post('/api/auth/register', (request, response) => {
    const username = String(request.body.username ?? '').trim();
    const password = String(request.body.password ?? '');
    if (username.length < 3 || password.length < 6) {
      response.status(400).json({ error: 'Username and password are too short' });
      return;
    }
    const existing = options.database.prepare('SELECT id FROM users WHERE username = ?').get(username);
    if (existing) {
      response.status(409).json({ error: 'Username already exists' });
      return;
    }
    const result = options.database.prepare(
      'INSERT INTO users (username, name, password_hash) VALUES (?, ?, ?)',
    ).run(username, username, bcrypt.hashSync(password, 10));
    const row = options.database.prepare('SELECT * FROM users WHERE id = ?').get(result.lastInsertRowid) as UserRow;
    const token = jwt.sign({ userId: row.id }, options.jwtSecret, { expiresIn: '30d' });
    response.status(201).json({ token, user: publicUser(row) });
  });

  app.post('/api/auth/login', (request, response) => {
    const username = String(request.body.username ?? '').trim();
    const password = String(request.body.password ?? '');
    const row = options.database.prepare('SELECT * FROM users WHERE username = ?').get(username) as UserRow | undefined;
    if (!row || !bcrypt.compareSync(password, row.password_hash)) {
      response.status(401).json({ error: 'Invalid username or password' });
      return;
    }
    const token = jwt.sign({ userId: row.id }, options.jwtSecret, { expiresIn: '30d' });
    response.json({ token, user: publicUser(row) });
  });

  app.get('/api/auth/me', authenticate, (request: AuthRequest, response) => {
    const row = options.database.prepare('SELECT * FROM users WHERE id = ?').get(request.userId) as UserRow | undefined;
    if (!row) {
      response.status(404).json({ error: 'User not found' });
      return;
    }
    response.json(publicUser(row));
  });

  app.patch('/api/auth/me', authenticate, (request: AuthRequest, response) => {
    const row = options.database.prepare('SELECT * FROM users WHERE id = ?').get(request.userId) as UserRow | undefined;
    if (!row) {
      response.status(404).json({ error: 'User not found' });
      return;
    }
    const currentPassword = String(request.body.currentPassword ?? '');
    if (!bcrypt.compareSync(currentPassword, row.password_hash)) {
      response.status(403).json({ error: 'Current password is incorrect' });
      return;
    }
    const username = String(request.body.username ?? row.username).trim();
    const name = String(request.body.name ?? row.name).trim();
    const newPassword = String(request.body.newPassword ?? '');
    if (username.length < 3 || !name || name.length > 80) {
      response.status(400).json({ error: 'Username must be at least 3 characters and name must be 1 to 80 characters' });
      return;
    }
    if (newPassword && newPassword.length < 6) {
      response.status(400).json({ error: 'Password must be at least 6 characters' });
      return;
    }
    const existing = options.database.prepare('SELECT id FROM users WHERE username = ? AND id != ?').get(username, row.id);
    if (existing) {
      response.status(409).json({ error: 'Username already exists' });
      return;
    }
    const passwordHash = newPassword ? bcrypt.hashSync(newPassword, 10) : row.password_hash;
    options.database.prepare(
      'UPDATE users SET username = ?, name = ?, password_hash = ? WHERE id = ?',
    ).run(username, name, passwordHash, row.id);
    const updated = options.database.prepare('SELECT * FROM users WHERE id = ?').get(row.id) as UserRow;
    response.json(publicUser(updated));
  });

  app.delete('/api/auth/me', authenticate, (request: AuthRequest, response: Response) => {
    const row = options.database.prepare('SELECT * FROM users WHERE id = ?').get(request.userId) as UserRow | undefined;
    if (!row) {
      response.status(404).json({ error: 'User not found' });
      return;
    }
    const password = String(request.body.password ?? '');
    if (!bcrypt.compareSync(password, row.password_hash)) {
      response.status(403).json({ error: 'Password is incorrect' });
      return;
    }
    const deleteAccount = options.database.transaction((userId: number) => {
      options.database.prepare('DELETE FROM sm2_records WHERE user_id = ?').run(userId);
      options.database.prepare('DELETE FROM users WHERE id = ?').run(userId);
    });
    deleteAccount(row.id);
    response.status(204).end();
  });

  app.get('/api/openings', (_request, response) => response.json(openings));
  app.get('/api/tactics', (request, response) => {
    const openingId = request.query.openingId ? String(request.query.openingId) : undefined;
    response.json(openingId ? tactics.filter((puzzle: (typeof tactics)[number]) => puzzle.openingId === openingId) : tactics);
  });

  app.get('/api/progress', authenticate, (request: AuthRequest, response) => {
    const row = options.database.prepare('SELECT * FROM users WHERE id = ?').get(request.userId) as UserRow;
    const records = options.database.prepare(
      'SELECT key, easeFactor, interval, repetitions, dueAt, lastReviewedAt FROM sm2_records WHERE user_id = ?',
    ).all(request.userId) as SM2Row[];
    response.json({
      sm2: Object.fromEntries(records.map((record) => [record.key, record])),
      elo: {
        openingElo: row.openingElo,
        tacticElo: row.tacticElo,
        points: row.points,
        streakDays: row.streakDays,
      },
    });
  });

  app.post('/api/progress/memory', authenticate, (request: AuthRequest, response) => {
    const row = options.database.prepare('SELECT * FROM users WHERE id = ?').get(request.userId) as UserRow;
    const key = String(request.body.key ?? 'variation');
    const mistakes = Number(request.body.mistakes ?? 0);
    const hints = Number(request.body.hints ?? 0);
    const itemElo = Number(request.body.itemElo ?? 1500);
    const playerElo = row.openingElo;
    const accuracy = accuracyScore(mistakes, hints);
    const result = reward(playerElo, itemElo, accuracy, mistakes, hints, row.streakDays, 50);
    const existing = options.database.prepare(
      'SELECT * FROM sm2_records WHERE user_id = ? AND key = ?',
    ).get(request.userId, key) as SM2Row | undefined;
    const easeFactor = Math.max(1.3, (existing?.easeFactor ?? 2.5) + (accuracy >= 0.65 ? 0.1 : -0.2));
    const repetitions = accuracy < 0.65 ? 0 : (existing?.repetitions ?? 0) + 1;
    const interval = repetitions === 0 ? 1 : repetitions === 1 ? 1 : repetitions === 2 ? 6 : Math.max(1, Math.round((existing?.interval ?? 6) * easeFactor));
    const dueAt = new Date();
    dueAt.setUTCDate(dueAt.getUTCDate() + interval);
    options.database.prepare(`
      INSERT INTO sm2_records (user_id, key, easeFactor, interval, repetitions, dueAt, lastReviewedAt)
      VALUES (?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(user_id, key) DO UPDATE SET
        easeFactor=excluded.easeFactor, interval=excluded.interval,
        repetitions=excluded.repetitions, dueAt=excluded.dueAt, lastReviewedAt=excluded.lastReviewedAt
    `).run(request.userId, key, easeFactor, interval, repetitions, dueAt.toISOString(), new Date().toISOString());
    options.database.prepare(
      'UPDATE users SET openingElo = max(100, openingElo + ?), points = points + ? WHERE id = ?',
    ).run(result.eloDelta, result.points, request.userId);
    const updated = options.database.prepare('SELECT * FROM users WHERE id = ?').get(request.userId) as UserRow;
    response.json({
      eloDelta: result.eloDelta,
      points: result.points,
      elo: { openingElo: updated.openingElo, tacticElo: updated.tacticElo, points: updated.points, streakDays: updated.streakDays },
    });
  });

  app.post('/api/progress/tactic', authenticate, (request: AuthRequest, response) => {
    const row = options.database.prepare('SELECT * FROM users WHERE id = ?').get(request.userId) as UserRow;
    const mistakes = Number(request.body.mistakes ?? 0);
    const hints = Number(request.body.hints ?? 0);
    const failed = Boolean(request.body.failed);
    const itemElo = Number(request.body.itemElo ?? 1500);
    const accuracy = accuracyScore(mistakes, hints, failed);
    const result = reward(row.tacticElo, itemElo, accuracy, mistakes, hints, row.streakDays, 40);
    options.database.prepare(
      'UPDATE users SET tacticElo = max(100, tacticElo + ?), points = points + ? WHERE id = ?',
    ).run(result.eloDelta, result.points, request.userId);
    const updated = options.database.prepare('SELECT * FROM users WHERE id = ?').get(request.userId) as UserRow;
    response.json({
      eloDelta: result.eloDelta,
      points: result.points,
      elo: { openingElo: updated.openingElo, tacticElo: updated.tacticElo, points: updated.points, streakDays: updated.streakDays },
    });
  });

  app.get('/api/leaderboard', (_request, response) => {
    const rows = options.database.prepare(`
      SELECT username, openingElo, tacticElo, points,
             (openingElo + tacticElo + points) AS combinedScore
      FROM users
      ORDER BY combinedScore DESC, points DESC, username ASC
      LIMIT 50
    `).all() as Array<{ username: string; openingElo: number; tacticElo: number; points: number; combinedScore: number }>;
    response.json(rows.map((row, index) => ({ rank: index + 1, ...row })));
  });

  if (options.production) {
    const staticDir = options.staticDir ?? path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(staticDir)) {
      app.use(express.static(staticDir));
      app.get('*', (_request, response) => response.sendFile(path.join(staticDir, 'index.html')));
    }
  }

  return app;
}
