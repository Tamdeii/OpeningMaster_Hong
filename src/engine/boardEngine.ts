import { Chess, type PieceSymbol, type Square as ChessSquare } from 'chess.js';
import type { MoveInput, Square, PieceType, Color } from '../types/chess';

export interface BoardPiece {
  square: Square;
  type: PieceType;
  color: Color;
}

export type BoardMatrix = Array<Array<BoardPiece | null>>;

export function loadFen(fen?: string): Chess {
  return fen ? new Chess(fen) : new Chess();
}

export function prepareOpeningDrillPosition(uciMoves: string[], playerColor: Color): {
  game: Chess;
  moveIndex: number;
  lastMove: [Square, Square] | null;
} {
  const game = loadFen();
  let moveIndex = 0;
  let lastMove: [Square, Square] | null = null;
  while (moveIndex < uciMoves.length && getTurn(game) !== playerColor) {
    const uci = uciMoves[moveIndex];
    applyUci(game, uci);
    lastMove = [uci.slice(0, 2), uci.slice(2, 4)];
    moveIndex += 1;
  }
  return { game, moveIndex, lastMove };
}

export function preparePuzzlePosition(fen: string, firstMoveUci: string): {
  game: Chess;
  orientation: Color;
  lastMove: [Square, Square];
} {
  const game = loadFen(fen);
  applyUci(game, firstMoveUci);
  return {
    game,
    orientation: getTurn(game),
    lastMove: [firstMoveUci.slice(0, 2), firstMoveUci.slice(2, 4)],
  };
}

export function applyUci(game: Chess, uci: string): { san: string; captured: boolean } {
  const from = uci.slice(0, 2) as ChessSquare;
  const to = uci.slice(2, 4) as ChessSquare;
  const promotion = uci.length === 5 ? uci[4] as PieceSymbol : undefined;
  const before = game.get(to);
  const move = game.move({ from, to, promotion });
  if (!move) throw new Error(`Illegal UCI move: ${uci}`);
  return { san: move.san, captured: Boolean(before || move.isCapture()) };
}

export function getLegalMovesFrom(game: Chess, square: Square): MoveInput[] {
  return game.moves({ square: square as ChessSquare, verbose: true }).map((move) => ({
    from: move.from,
    to: move.to,
    promotion: move.promotion as PieceType | undefined,
  }));
}

export function getBoardMatrix(game: Chess): BoardMatrix {
  return game.board().map((row) => row.map((piece) =>
    piece ? { square: piece.square, type: piece.type as PieceType, color: piece.color as Color } : null
  ));
}

export function orientBoardMatrix(matrix: BoardMatrix, orientation: Color): BoardMatrix {
  return orientation === 'w'
    ? matrix
    : [...matrix].reverse().map((row) => [...row].reverse());
}

export function getTurn(game: Chess): Color {
  return game.turn() as Color;
}
export function isCheck(game: Chess): boolean { return game.isCheck(); }
export function isGameOver(game: Chess): boolean { return game.isGameOver(); }
export function toSan(game: Chess, uci: string): string {
  const clone = new Chess(game.fen());
  return applyUci(clone, uci).san;
}
