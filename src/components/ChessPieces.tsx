import type { Color, PieceType } from '../types/chess';

interface Props {
  type: PieceType;
  color: Color;
}

const pieceNames: Record<PieceType, string> = {
  p: 'pawn',
  n: 'knight',
  b: 'bishop',
  r: 'rook',
  q: 'queen',
  k: 'king',
};

export function ChessPieces({ type, color }: Props) {
  const isWhite = color === 'w';

  return (
    <img
      src={`/piece/maestro/${color}${type.toUpperCase()}.svg`}
      alt={`${isWhite ? 'White' : 'Black'} ${pieceNames[type]}`}
      draggable={false}
      className="chess-piece-art"
    />
  );
}
