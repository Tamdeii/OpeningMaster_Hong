import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  clearLearningHistory,
  defaultElo,
  loadBranches,
  loadElo,
  loadLocale,
  loadSM2,
  loadSound,
  loadStudyProgress,
  saveBranches,
  saveElo,
  saveLocale,
  saveSM2,
  saveSound,
  saveStudyProgress,
} from '../src/storage/localStore';

describe('local profile data', () => {
  let storage: Map<string, string>;

  beforeEach(() => {
    storage = new Map();
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => storage.set(key, value),
      removeItem: (key: string) => storage.delete(key),
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('clears learning history while preserving app preferences', () => {
    saveElo({ openingElo: 1200, tacticElo: 1300, points: 400, streakDays: 5 });
    saveSM2({ variation: { easeFactor: 2.5, interval: 6, repetitions: 2, dueAt: '2026-12-20' } });
    saveBranches({ custom: [] });
    saveStudyProgress('variation', 3, 10);
    saveSound(false);
    saveLocale('vi');

    clearLearningHistory();

    expect(loadElo()).toEqual(defaultElo);
    expect(loadSM2()).toEqual({});
    expect(loadBranches()).toEqual({});
    expect(loadStudyProgress()).toEqual({});
    expect(loadSound()).toBe(false);
    expect(loadLocale()).toBe('vi');
    expect([...storage.keys()].sort()).toEqual(['openingmaster.locale', 'openingmaster.sound']);
  });
});
