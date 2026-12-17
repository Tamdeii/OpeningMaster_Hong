import type { EloState } from '../types/chess';

export function accuracyScore(mistakes: number, hints: number, failed = false): number {
  if (failed) return 0;
  if (mistakes === 0 && hints === 0) return 1;
  if (mistakes <= 1 && hints <= 1) return 0.65;
  return 0.35;
}

export function calculateSessionReward(playerElo: number, itemElo: number, accuracy: number, mistakes: number, hints: number, streakDays: number, basePoints: number, k = 32): { eloDelta: number; points: number } {
  const expected = 1 / (1 + 10 ** ((itemElo - playerElo) / 400));
  const eloDelta = Math.round(k * (accuracy - expected));
  const difficultyBonus = Math.max(0, Math.round((itemElo - playerElo) / 8));
  const streakBonus = Math.min(25, streakDays * 3);
  const deduction = mistakes * 10 + hints * 8;
  const points = accuracy > 0
    ? Math.max(10, basePoints + difficultyBonus + streakBonus - deduction)
    : 0;
  return { eloDelta, points };
}

export function pointsEarned(playerElo: number, itemElo: number, mistakes: number, hints: number, streakDays: number, basePoints: number): number {
  const accuracy = accuracyScore(mistakes, hints);
  return calculateSessionReward(playerElo, itemElo, accuracy, mistakes, hints, streakDays, basePoints).points;
}

export function applyEloDelta(state: EloState, field: 'openingElo' | 'tacticElo', delta: number, points: number): EloState {
  return { ...state, [field]: Math.max(100, state[field] + delta), points: state.points + points };
}
