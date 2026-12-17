import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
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
    expect(me.body.openingElo).toBe(800);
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
    const tacticResponse = await request(app).get('/api/tactics?openingId=queens-gambit');
    expect(openingResponse.body).toHaveLength(4);
    expect(openingResponse.body[0].variations[0].root.uci).toBeTruthy();
    expect(tacticResponse.body.length).toBeGreaterThan(0);
    expect(tacticResponse.body.every((puzzle: { openingId: string }) => puzzle.openingId === 'queens-gambit')).toBe(true);
  });
});
