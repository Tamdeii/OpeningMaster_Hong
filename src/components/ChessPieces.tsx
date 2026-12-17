import type { Color, PieceType } from '../types/chess';

interface Props { type: PieceType; color: Color }

export function ChessPieces({ type, color }: Props) {
  const fill = color === 'w' ? '#fff' : '#45413d';
  const stroke = color === 'w' ? '#45413d' : '#1f1d1b';
  const common = { fill, stroke, strokeWidth: 1.5, strokeLinejoin: 'round' as const };
  if (type === 'p') return <svg viewBox="0 0 45 45"><path d="M22.5 9a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9z" {...common}/><path d="M17 29c0-5 11-5 11 0v7H17z" {...common}/><path d="M14 37h17v5H14z" {...common}/></svg>;
  if (type === 'r') return <svg viewBox="0 0 45 45"><path d="M9 6h7v5h4V6h5v5h4V6h7v12l-5 5H14l-5-5z" {...common}/><path d="M14 23h17l3 15H11z" {...common}/><path d="M10 38h25v4H10z" {...common}/></svg>;
  if (type === 'n') return <svg viewBox="0 0 45 45"><path d="M12 36h21l-2-7H14z" {...common}/><path d="M14 29c-5-8 2-17 13-22l4 4c-7 4-10 9-8 18z" {...common}/><circle cx="25" cy="15" r="1.5" fill={stroke}/><path d="M12 36h21v4H12z" {...common}/></svg>;
  if (type === 'b') return <svg viewBox="0 0 45 45"><circle cx="22.5" cy="10" r="3" {...common}/><path d="M22 13c-8 7-9 15-3 22h7c6-7 4-15-4-22z" {...common}/><path d="M16 35h13l4 5H12z" {...common}/><path d="M16 23l12-7" stroke={stroke} fill="none"/></svg>;
  if (type === 'q') return <svg viewBox="0 0 45 45"><circle cx="9" cy="10" r="3" {...common}/><circle cx="18" cy="7" r="3" {...common}/><circle cx="27" cy="7" r="3" {...common}/><circle cx="36" cy="10" r="3" {...common}/><path d="M9 14l4 17h19l4-17-9 8-4-8-4 8z" {...common}/><path d="M14 31h17l4 7H10z" {...common}/><path d="M10 38h25v4H10z" {...common}/></svg>;
  return <svg viewBox="0 0 45 45"><path d="M22.5 6v5M20 9h5" stroke={stroke} strokeWidth="2"/><path d="M22 11c-7 0-10 6-8 12h16c2-6-1-12-8-12z" {...common}/><path d="M14 23h17l3 14H11z" {...common}/><path d="M9 37h27v5H9z" {...common}/></svg>;
}
