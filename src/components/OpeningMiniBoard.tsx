import { useMemo } from 'react';
import { Chess } from 'chess.js';
import type { Color, Locale, OpeningVariation } from '../types/chess';
import { flattenMainline } from '../engine/moveTree';
import { t } from '../i18n/translations';
import { ChessPieces } from './ChessPieces';

interface Props {
  variation: OpeningVariation;
  openingName: string;
  locale: Locale;
  orientation: Color;
}

export function OpeningMiniBoard({ variation, openingName, locale, orientation }: Props) {
  const board = useMemo(() => {
    const game = new Chess();
    flattenMainline(variation.root).slice(0, 4).forEach((move) => {
      game.move(move.san, { strict: false });
    });
    const position = game.board();
    return orientation === 'w' ? position : position.reverse().map((row) => row.reverse());
  }, [variation, orientation]);

  return (
    <span
      className="opening-mini-board"
      role="img"
      aria-label={t(locale, 'opening_position_preview', { name: openingName })}
    >
      <span className="opening-mini-board-grid" aria-hidden="true">
        {board.flatMap((row, rowIndex) => row.map((piece, columnIndex) => (
          <span
            key={`${rowIndex}-${columnIndex}`}
            className={`opening-mini-square${(rowIndex + columnIndex) % 2 === 0 ? ' light' : ' dark'}`}
          >
            {piece && <ChessPieces color={piece.color} type={piece.type} />}
          </span>
        )))}
      </span>
    </span>
  );
}
