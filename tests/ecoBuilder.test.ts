import { describe, expect, it, vi } from 'vitest';
import { Chess } from 'chess.js';
import { extendEcoLines, readExplorerMove, selectMostPopularMove } from '../scripts/eco-builder';

describe('ECO line builder', () => {
  it('selects the most played legal Masters move', () => {
    expect(selectMostPopularMove([
      { uci: 'e2e4', white: 20, draws: 10, black: 15 },
      { uci: 'd2d4', white: 40, draws: 30, black: 20 },
      { uci: 'z9z9', white: 1000, draws: 0, black: 0 },
    ])).toBe('d2d4');
    expect(readExplorerMove({ moves: [{ uci: 'e2e4', white: 0, draws: 0, black: 0 }] })).toBeNull();
  });

  it('extends legal ECO moves to the configured minimum without exceeding the cap', async () => {
    const game = new Chess();
    game.move('e4');
    const continuations = ['e7e5', 'g1f3', 'b8c6'];
    const fetchNextMove = vi.fn(async () => continuations.shift() ?? null);
    const [result] = await extendEcoLines(
      [{ eco: 'C20', name: "King's Pawn Game", moves: '1. e4' }],
      fetchNextMove,
      { minPlies: 4, maxPlies: 4 },
    );

    const completed = new Chess();
    result.moves.split(' ').forEach((san) => completed.move(san));
    expect(completed.history()).toEqual(['e4', 'e5', 'Nf3', 'Nc6']);
    expect(fetchNextMove).toHaveBeenCalledTimes(3);
  });

  it('keeps a short line when Masters has no continuation for its position', async () => {
    const [result] = await extendEcoLines(
      [{ eco: 'A00', name: 'Test Opening', moves: '1. a3' }],
      async () => null,
      { minPlies: 4, maxPlies: 4 },
    );

    expect(result.moves).toBe('a3');
  });

  it('caps source lines at fifteen full moves', async () => {
    const game = new Chess();
    const moves = ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'a6', 'Ba4', 'Nf6', 'O-O', 'Be7', 'Re1', 'b5', 'Bb3', 'd6', 'c3', 'O-O', 'h3', 'Nb8', 'd4', 'Nbd7', 'c4', 'c6', 'Nc3', 'Qc7', 'Be3', 'Re8', 'Qd2', 'Bf8', 'Rad1', 'b4', 'Nb1'];
    moves.forEach((san) => game.move(san));
    const [result] = await extendEcoLines(
      [{ eco: 'C60', name: 'Ruy Lopez', moves: `1. ${moves.join(' ')}` }],
      async () => null,
    );

    expect(result.moves.split(' ')).toHaveLength(30);
  });

  it('converts the Masters king-to-rook castling UCI into a legal SAN castle', async () => {
    const [result] = await extendEcoLines(
      [{
        eco: 'C50',
        name: 'Italian Game',
        moves: '1. e4 e5 2. Nf3 Nc6 3. Bc4 Nf6 4. d3 Be7',
      }],
      async () => 'e1h1',
      { minPlies: 9, maxPlies: 9 },
    );

    expect(result.moves.endsWith('O-O')).toBe(true);
  });
});
