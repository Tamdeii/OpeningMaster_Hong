export type Color = 'w' | 'b';
export type PieceType = 'p' | 'n' | 'b' | 'r' | 'q' | 'k';
export type Square = string;
export type Locale = 'en' | 'vi';
export type MoveBadgeType = 'book' | 'best' | 'mistake';

export interface MoveInput {
  from: Square;
  to: Square;
  promotion?: PieceType;
}

export interface MoveTreeNode {
  uci: string;
  san: string;
  name?: string;
  eloRating?: number;
  noteKey?: string;
  children: MoveTreeNode[];
}

export interface OpeningVariation {
  id: string;
  name: string;
  eloRating: number;
  color?: Color;
  root: MoveTreeNode;
}

export interface OpeningFamily {
  id: string;
  name: string;
  eco: string;
  color?: Color;
  descriptionKey: string;
  variations: OpeningVariation[];
}

export interface TacticPuzzle {
  id: string;
  openingId: string;
  variationId: string;
  fen: string;
  opponentBlunderUci: string;
  solutionUci: string[];
  rating: number;
  themes: string[];
  explanationKey: string;
}

export interface SM2Record {
  easeFactor: number;
  interval: number;
  repetitions: number;
  dueAt: string;
  lastReviewedAt?: string;
}

export interface EloState {
  openingElo: number;
  tacticElo: number;
  points: number;
  streakDays: number;
}
