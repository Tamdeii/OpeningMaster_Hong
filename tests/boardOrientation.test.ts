import { describe, expect, it } from 'vitest';
import {
  getBoardMatrix,
  loadFen,
  orientBoardMatrix,
  prepareOpeningDrillPosition,
} from '../src/engine/boardEngine';

describe('board orientation and opening drill setup', () => {
  it('rotates ranks and files together so Black pieces match their square labels', () => {
    const board = orientBoardMatrix(getBoardMatrix(loadFen()), 'b');

    expect(board[0][0]).toMatchObject({ square: 'h1', type: 'r', color: 'w' });
    expect(board[0][3]).toMatchObject({ square: 'e1', type: 'k', color: 'w' });
    expect(board[0][4]).toMatchObject({ square: 'd1', type: 'q', color: 'w' });
    expect(board[7][3]).toMatchObject({ square: 'e8', type: 'k', color: 'b' });
    expect(board[7][4]).toMatchObject({ square: 'd8', type: 'q', color: 'b' });
  });

  it('lets Black start an opening drill after the opponent plays the first White move', () => {
    const start = prepareOpeningDrillPosition(['e2e4', 'e7e6', 'd2d4'], 'b');

    expect(start.moveIndex).toBe(1);
    expect(start.game.turn()).toBe('b');
    expect(start.game.get('e4')).toMatchObject({ type: 'p', color: 'w' });
    expect(start.lastMove).toEqual(['e2', 'e4']);
  });

  it('leaves the initial position untouched when White is the training side', () => {
    const start = prepareOpeningDrillPosition(['e2e4', 'e7e6'], 'w');

    expect(start.moveIndex).toBe(0);
    expect(start.game.turn()).toBe('w');
    expect(start.game.get('e4')).toBeUndefined();
    expect(start.lastMove).toBeNull();
  });
});
