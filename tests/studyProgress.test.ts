import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { openings } from '../src/data/openings';
import { applyUci, loadFen } from '../src/engine/boardEngine';
import { flattenMainline } from '../src/engine/moveTree';
import {
  getStudyProgress,
  loadStudyProgress,
  saveStudyProgress,
} from '../src/storage/localStore';

describe('opening study progress', () => {
  let storage: Map<string, string>;

  beforeEach(() => {
    storage = new Map();
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => storage.set(key, value),
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('resumes and records completion for every opening variation', () => {
    const variations = openings.flatMap((opening) => opening.variations);
    expect(new Set(variations.map((variation) => variation.id)).size).toBe(variations.length);

    for (const variation of variations) {
      const moves = flattenMainline(variation.root);
      const partialIndex = Math.max(-1, moves.length - 2);

      const game = loadFen();
      moves.forEach((move) => applyUci(game, move.uci));

      saveStudyProgress(variation.id, partialIndex, moves.length);
      expect(getStudyProgress(variation.id, moves.length)).toEqual({
        moveIndex: partialIndex,
        completed: false,
      });

      saveStudyProgress(variation.id, moves.length - 1, moves.length);
      expect(getStudyProgress(variation.id, moves.length)).toEqual({
        moveIndex: moves.length - 1,
        completed: true,
      });

      saveStudyProgress(variation.id, partialIndex, moves.length);
      expect(getStudyProgress(variation.id, moves.length)).toEqual({
        moveIndex: partialIndex,
        completed: true,
      });
    }

    const saved = loadStudyProgress();
    expect(Object.keys(saved)).toHaveLength(variations.length);
    expect(Object.values(saved).every((progress) => progress.completed)).toBe(true);
  });

  it('clamps a saved move index when the line length changes', () => {
    saveStudyProgress('test-line', 20, 3);

    expect(getStudyProgress('test-line', 3)).toEqual({
      moveIndex: 2,
      completed: false,
    });
  });
});
