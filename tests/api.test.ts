import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import Database from 'better-sqlite3';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { openDatabase } from '../server/src/database';
import { createApp } from '../server/src/app';

const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'openingmaster-'));
const databasePath = path.join(directory, 'test.db');
const database = openDatabase(databasePath);
const app = createApp({ database, jwtSecret: 'test-secret', production: false });

describe('API', () => {
  let token = '';
  let profileToken = '';
  let profileId = 0;

  beforeAll(async () => {
    const response = await request(app).post('/api/auth/register').send({ username: 'player1', password: 'secret123' });
    expect(response.status).toBe(201);
    token = response.body.token;
  });

  afterAll(()=>database.close());

  it('returns health', async () => {
    const response = await request(app).get('/api/health');
    expect(response.status).toBe(200);
    expect(response.body.status).toBe('ok');
  });

  it('logs in and returns the current profile', async () => {
    const login = await request(app).post('/api/auth/login').send({ username: 'player1', password: 'secret123' });
    expect(login.status).toBe(200);
    const me = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${login.body.token}`);
    expect(me.status).toBe(200);
    expect(me.body.name).toBe('player1');
    expect(me.body.openingElo).toBe(800);
  });

  it('updates username, name, and password after verifying the current password', async () => {
    const created = await request(app).post('/api/auth/register')
      .send({ username: 'profile1', password: 'secret123' });
    expect(created.status).toBe(201);
    expect(created.body.user.name).toBe('profile1');
    profileToken = created.body.token;
    profileId = created.body.user.id;

    const rejected = await request(app).patch('/api/auth/me')
      .set('Authorization', `Bearer ${profileToken}`)
      .send({ username: 'profile2', name: 'Profile Two', currentPassword: 'wrongpass' });
    expect(rejected.status).toBe(403);

    const updated = await request(app).patch('/api/auth/me')
      .set('Authorization', `Bearer ${profileToken}`)
      .send({
        username: 'profile2',
        name: 'Profile Two',
        currentPassword: 'secret123',
        newPassword: 'newsecret123',
      });
    expect(updated.status).toBe(200);
    expect(updated.body.username).toBe('profile2');
    expect(updated.body.name).toBe('Profile Two');

    const oldLogin = await request(app).post('/api/auth/login')
      .send({ username: 'profile1', password: 'secret123' });
    const newLogin = await request(app).post('/api/auth/login')
      .send({ username: 'profile2', password: 'newsecret123' });
    expect(oldLogin.status).toBe(401);
    expect(newLogin.status).toBe(200);
  });

  it('deletes profile data after password confirmation and invalidates existing tokens', async () => {
    const progress = await request(app).post('/api/progress/memory')
      .set('Authorization', `Bearer ${profileToken}`)
      .send({ key: 'delete-test', mistakes: 0, hints: 0, itemElo: 1500 });
    expect(progress.status).toBe(200);
    const tacticProgress = await request(app).post('/api/progress/tactic')
      .set('Authorization', `Bearer ${profileToken}`)
      .send({ puzzleId: 'delete-test', mistakes: 0, hints: 0, itemElo: 1500 });
    expect(tacticProgress.status).toBe(200);
    expect(database.prepare('SELECT openingElo, tacticElo, points FROM users WHERE id = ?').get(profileId)).toBeDefined();

    const rejected = await request(app).delete('/api/auth/me')
      .set('Authorization', `Bearer ${profileToken}`)
      .send({ password: 'wrongpass' });
    expect(rejected.status).toBe(403);

    const deleted = await request(app).delete('/api/auth/me')
      .set('Authorization', `Bearer ${profileToken}`)
      .send({ password: 'newsecret123' });
    expect(deleted.status).toBe(204);

    const me = await request(app).get('/api/auth/me')
      .set('Authorization', `Bearer ${profileToken}`);
    expect(me.status).toBe(401);
    expect(database.prepare('SELECT id FROM users WHERE id = ?').get(profileId)).toBeUndefined();
    expect(database.prepare('SELECT key FROM sm2_records WHERE user_id = ?').all(profileId)).toEqual([]);
    expect(database.prepare('SELECT openingElo, tacticElo, points FROM users WHERE id = ?').get(profileId)).toBeUndefined();
  });

  it('updates protected memory and tactic progress', async () => {
    const memory = await request(app).post('/api/progress/memory')
      .set('Authorization', `Bearer ${token}`)
      .send({ key: 'test-variation', mistakes: 0, hints: 0, itemElo: 1500 });
    expect(memory.status).toBe(200);
    const tactic = await request(app).post('/api/progress/tactic')
      .set('Authorization', `Bearer ${token}`)
      .send({ puzzleId: 'test-puzzle', mistakes: 0, hints: 0, itemElo: 1500 });
    expect(tactic.status).toBe(200);
    const progress = await request(app).get('/api/progress').set('Authorization', `Bearer ${token}`);
    expect(progress.status).toBe(200);
    expect(progress.body.sm2['test-variation']).toBeDefined();
  });

  it('retrieves the leaderboard', async () => {
    const response = await request(app).get('/api/leaderboard');
    expect(response.status).toBe(200);
    expect(response.body[0].username).toBe('player1');
  });

  it('serves complete opening and tactic seed data', async () => {
    const openingResponse = await request(app).get('/api/openings');
    const allTacticsResponse = await request(app).get('/api/tactics');
    const tacticResponse = await request(app).get('/api/tactics?openingId=queens-gambit');
    expect(openingResponse.body.length).toBeGreaterThanOrEqual(50);
    expect(openingResponse.body[0].variations[0].root.uci).toBeTruthy();
    const queensGambit = openingResponse.body.find((item: { id: string }) => item.id === 'queens-gambit');
    expect(queensGambit.variations.length).toBeGreaterThanOrEqual(40);
    expect(tacticResponse.body.length).toBeGreaterThan(0);
    expect(tacticResponse.body.every((puzzle: { openingId: string }) => puzzle.openingId === 'queens-gambit')).toBe(true);
    expect(new Set(allTacticsResponse.body.map((puzzle: { id: string }) => puzzle.id)).size).toBe(allTacticsResponse.body.length);
  });

  it('migrates existing user rows to include a display name', () => {
    const legacyPath = path.join(directory, 'legacy.db');
    const legacy = new Database(legacyPath);
    legacy.exec(`
      CREATE TABLE users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        openingElo INTEGER NOT NULL DEFAULT 800,
        tacticElo INTEGER NOT NULL DEFAULT 800,
        points INTEGER NOT NULL DEFAULT 0,
        streakDays INTEGER NOT NULL DEFAULT 0
      );
      INSERT INTO users (username, password_hash) VALUES ('legacyuser', 'hash');
    `);
    legacy.close();

    const migrated = openDatabase(legacyPath);
    const user = migrated.prepare('SELECT username, name FROM users WHERE username = ?').get('legacyuser') as
      | { username: string; name: string }
      | undefined;
    expect(user).toEqual({ username: 'legacyuser', name: 'legacyuser' });
    migrated.close();
  });
});
