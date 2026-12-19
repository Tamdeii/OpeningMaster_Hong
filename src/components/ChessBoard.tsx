import { useMemo, useState } from 'react';
import type { Chess } from 'chess.js';
import type { Color, MoveBadgeType, MoveInput, Square } from '../types/chess';
import { ArrowOverlay, type ArrowInput } from './ArrowOverlay';
import { ChessPieces } from './ChessPieces';
import { getBoardMatrix } from '../engine/boardEngine';

interface Props {
  game: Chess;
  orientation?: Color;
  interactive?: boolean;
  selected?: Square | null;
  legalMoves?: MoveInput[];
  arrows?: ArrowInput[];
  badge?: { square: Square; type: MoveBadgeType } | null;
  lastMove?: [Square, Square] | null;
  shake?: boolean;
  onSquareClick?: (square: Square) => void;
  onMove?: (from: Square, to: Square) => void;
}

const files = ['a','b','c','d','e','f','g','h'];
export function ChessBoard({ game, orientation='w', interactive=true, selected, legalMoves=[], arrows=[], badge, lastMove, shake=false, onSquareClick, onMove }: Props) {
  const matrix = useMemo(() => getBoardMatrix(game), [game]);
  const [dragSquare, setDragSquare] = useState<Square | null>(null);
  const orderedRows = orientation === 'w' ? matrix : [...matrix].reverse();
  const piecePosition = (square: Square) => {
    const file = files.indexOf(square[0]);
    const rank = Number(square[1]) - 1;
    const displayFile = orientation === 'w' ? file : 7 - file;
    const displayRank = orientation === 'w' ? 7 - rank : rank;
    return { left: `${displayFile * 12.5}%`, top: `${displayRank * 12.5}%` };
  };
  const renderPieces = orderedRows.flatMap((row, rowIndex) => row.map((piece, colIndex) => {
    if (!piece) return null;
    const rank = orientation === 'w' ? 8 - rowIndex : rowIndex + 1;
    const fileIndex = orientation === 'w' ? colIndex : 7 - colIndex;
    return { ...piece, square: `${files[fileIndex]}${rank}` };
  })).filter(Boolean);

  const handleDrop = (to: Square) => {
    if (!interactive) {
      setDragSquare(null);
      return;
    }
    if (dragSquare && dragSquare !== to) onMove?.(dragSquare, to);
    setDragSquare(null);
  };

  return (
    <div className={`board-wrap${shake ? ' shake' : ''}${interactive ? '' : ' disabled'}`} aria-disabled={!interactive} onDragOver={interactive ? (event)=>event.preventDefault() : undefined} onDrop={interactive ? (event)=>{
      event.preventDefault();
      if (!dragSquare) return;
      const rect=event.currentTarget.getBoundingClientRect();
      const col=Math.max(0,Math.min(7,Math.floor((event.clientX-rect.left)/rect.width*8)));
      const row=Math.max(0,Math.min(7,Math.floor((event.clientY-rect.top)/rect.height*8)));
      const fileIndex=orientation==='w'?col:7-col;
      const rank=orientation==='w'?8-row:row+1;
      handleDrop(`${files[fileIndex]}${rank}`);
    } : undefined}>
      <div className="chess-board" role="grid" aria-label="Chess board">
        {orderedRows.map((row,rowIndex)=>row.map((piece,colIndex)=>{
          const rank = orientation === 'w' ? 8-rowIndex : rowIndex+1;
          const fileIndex = orientation === 'w' ? colIndex : 7-colIndex;
          const square = `${files[fileIndex]}${rank}`;
          const dark = (rowIndex + colIndex) % 2 === 1;
          const isLight = orientation === 'w' ? !dark : !dark;
          const isLast = lastMove?.includes(square);
          const isLegal = legalMoves.some((move)=>move.to===square);
          const capture = isLegal && piece;
          return (
            <div key={square} role="gridcell" aria-label={`${square}${piece ? ` ${piece.color === 'w' ? 'white' : 'black'} ${piece.type}` : ''}`} className={`square ${isLight?'light':'dark'}${isLast?' last':''}${selected===square?' selected':''}`}
              onClick={interactive ? ()=>onSquareClick?.(square) : undefined}
              onDragEnter={interactive ? (event)=>event.preventDefault() : undefined}
              onDragOverCapture={interactive ? (event)=>event.preventDefault() : undefined}
              onDrop={interactive ? (event)=>{event.preventDefault();handleDrop(square)} : undefined}>
              {rowIndex === 7 && <span className="coordinate file">{files[fileIndex]}</span>}
              {colIndex === 0 && <span className="coordinate rank">{rank}</span>}
              {isLegal && <span className={capture?'capture-ring':'legal-dot'} />}
              {badge?.square===square && <span className={`badge ${badge.type}`}>{badge.type==='book'?'♟':badge.type==='best'?'✓':'×'}</span>}
            </div>
          );
        }))}
      </div>
      {renderPieces.map((piece)=>{
        if (!piece) return null;
        return (
          <div key={piece.square} className={`piece${dragSquare===piece.square?' dragging':''}`}
            style={piecePosition(piece.square)}
            draggable={interactive}
            onDragStart={interactive ? (event)=>{setDragSquare(piece.square);event.dataTransfer.effectAllowed='move'} : undefined}
            onDragEnd={()=>setDragSquare(null)}
            onClick={interactive ? (event)=>{event.stopPropagation();onSquareClick?.(piece.square)} : undefined}>
            <ChessPieces type={piece.type} color={piece.color}/>
          </div>
        );
      })}
      {arrows.length > 0 && <ArrowOverlay arrows={arrows} orientation={orientation} />}
    </div>
  );
}
