import type { Color, PieceType } from '../types/chess';

interface Props {
  type: PieceType;
  color: Color;
}

const silhouettes: Record<PieceType, string> = {
  p: 'M22.5 10a5.2 5.2 0 1 0 0 10.4 5.2 5.2 0 0 0 0-10.4ZM17.5 22.8c-1.6 2.4-2.4 5.3-2.6 9.2h15.2c-.2-3.9-1-6.8-2.6-9.2-2.7 1.6-7.3 1.6-10 0ZM12 34.2h21v3.2H12zM9.5 38.2h26v3.3h-26z',
  r: 'M9 7h6v5h5V7h5v5h5V7h6v13l-4.2 3.2H13.2L9 20zM14 24.7h17l2.2 9.2H11.8zM10 35.2h25v3H10zM8 39.2h29v3H8z',
  n: 'M11 37.5h25v4H11zM13 35c1.7-3.2 3-6.8 2.2-10.2-.8-3.2-3-5.3-2.6-8.5.4-4.6 5-7.1 9.5-9.2l2.4 3.1c-2.5 1.2-4.5 2.7-5.6 4.5 2.2-1.2 5.4-1.1 7.7.4l4 4.9-2.8 3.4-4.6-2.5c2.3 4.8 3.8 9.4 4.2 14.1H13zM18.8 17.4c1.6 0 2.8.8 3.2 2.2-1.4.4-2.8.2-4-.5z',
  b: 'M22.5 6.5a3.1 3.1 0 1 0 0 6.2 3.1 3.1 0 0 0 0-6.2ZM22.5 13.5c-5.7 4.4-8.4 9.2-7.7 13.7.5 3.1 2.7 5.4 5.1 7h5.2c2.4-1.6 4.6-3.9 5.1-7 .7-4.5-2-9.3-7.7-13.7ZM12.4 35.2h20.2l3.1 4.1H9.3zM8 40.1h29v2.5H8z',
  q: 'M8.2 10.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM17.8 8a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM27.2 8a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM36.8 10.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM9.7 13l4 18.5h17.6l4-18.5-7 7-5.8-8.2-5.8 8.2zM13.5 33h18l3.1 5H10.4zM8.5 39.2h28v3h-28z',
  k: 'M22.5 3.5v8M18.5 7.5h8M22.5 12.5c-6.2 0-9.3 4.4-8.5 10h17c.8-5.6-2.3-10-8.5-10ZM15.2 24.2h14.6l2.1 9.5H13.1zM10.5 35h24v3h-24zM8.5 39.2h28v3h-28z',
};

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
  const fill = isWhite ? '#fffdf8' : '#171717';
  const stroke = isWhite ? '#171717' : '#f6ead7';

  return (
    <svg
      viewBox="0 0 45 45"
      role="img"
      aria-label={`${isWhite ? 'White' : 'Black'} ${pieceNames[type]}`}
      focusable="false"
      className="chess-piece-art"
    >
      <path
        d={silhouettes[type]}
        fill={fill}
        stroke={stroke}
        strokeWidth={isWhite ? 1.65 : 1.15}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      {type === 'b' && <path d="m19 17 7 9" stroke={stroke} strokeWidth="1.5" strokeLinecap="round" />}
      {type === 'q' && <path d="M12 12 15 28M18 10l3 16M27 10l-3 16M33 12l-3 16" stroke={stroke} strokeWidth="0.8" opacity="0.45" />}
      {type === 'r' && <path d="M13 25h19M13 34h19" stroke={stroke} strokeWidth="0.8" opacity="0.45" />}
    </svg>
  );
}
