import { describe, expect, it } from 'vitest';
import { openings } from '../src/data/openings';
import { tactics } from '../src/data/tactics';
import { applyUci, loadFen, preparePuzzlePosition } from '../src/engine/boardEngine';

describe('opening tactics', () => {
  it('assigns every Lichess puzzle to one existing opening variation without duplicates', () => {
    const ids = tactics.map((puzzle) => puzzle.id);
    const positions = tactics.map((puzzle) =>
      `${puzzle.fen}|${puzzle.opponentBlunderUci} ${puzzle.solutionUci.join(' ')}`,
    );

    expect(tactics.length).toBeGreaterThan(12);
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(positions).size).toBe(positions.length);

    for (const puzzle of tactics) {
      const family = openings.find((item) => item.id === puzzle.openingId);
      expect(family, `Missing opening ${puzzle.openingId}`).toBeDefined();
      expect(
        family?.variations.some((variation) => variation.id === puzzle.variationId),
        `Missing variation ${puzzle.variationId} in ${puzzle.openingId}`,
      ).toBe(true);
    }
  });

  it('keeps the initial blunder and complete solution legal from the source FEN', () => {
    for (const puzzle of tactics) {
      const game = loadFen(puzzle.fen);
      applyUci(game, puzzle.opponentBlunderUci);
      for (const move of puzzle.solutionUci) applyUci(game, move);
    }
  });

  it('includes multiple White-to-move puzzles for the QGA Central Variation', () => {
    const puzzles = tactics.filter((puzzle) =>
      puzzle.openingId === 'queens-gambit' && puzzle.variationId === 'qga-central',
    );

    expect(puzzles).toHaveLength(20);
    for (const puzzle of puzzles) {
      const game = loadFen(puzzle.fen);
      applyUci(game, puzzle.opponentBlunderUci);
      expect(game.turn()).toBe('w');
    }
  });

  it('keeps each opening variation within the 20-puzzle limit', () => {
    const counts = new Map<string, number>();
    for (const puzzle of tactics) {
      const key = `${puzzle.openingId}:${puzzle.variationId}`;
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }

    expect(Math.max(...counts.values())).toBeLessThanOrEqual(20);
  });

  it('orients each puzzle for the solver and highlights the opponent move', () => {
    for (const color of ['w', 'b'] as const) {
      const puzzle = tactics.find((candidate) => {
        const game = loadFen(candidate.fen);
        applyUci(game, candidate.opponentBlunderUci);
        return game.turn() === color;
      });

      expect(puzzle).toBeDefined();
      if (!puzzle) throw new Error(`No puzzle found for ${color}`);

      const position = preparePuzzlePosition(puzzle.fen, puzzle.opponentBlunderUci);
      expect(position.orientation).toBe(color);
      expect(position.game.turn()).toBe(color);
      expect(position.lastMove).toEqual([
        puzzle.opponentBlunderUci.slice(0, 2),
        puzzle.opponentBlunderUci.slice(2, 4),
      ]);
    }
  });
});
