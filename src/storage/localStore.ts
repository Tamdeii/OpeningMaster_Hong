import type { EloState, Locale, SM2Record, MoveTreeNode } from '../types/chess';

const keys = {
  sm2: 'openingmaster.sm2',
  elo: 'openingmaster.elo',
  branches: 'openingmaster.branches',
  sound: 'openingmaster.sound',
  locale: 'openingmaster.locale',
  studyProgress: 'openingmaster.study-progress',
};

export const defaultElo: EloState = { openingElo: 800, tacticElo: 800, points: 0, streakDays: 0 };

export interface OpeningStudyProgress {
  moveIndex: number;
  completed: boolean;
}

export function loadLocale(): Locale {
  return localStorage.getItem(keys.locale) === 'vi' ? 'vi' : 'en';
}
export function saveLocale(locale: Locale): void { localStorage.setItem(keys.locale, locale); }
export function loadElo(): EloState {
  const value = localStorage.getItem(keys.elo);
  return value ? { ...defaultElo, ...JSON.parse(value) } : defaultElo;
}
export function saveElo(state: EloState): void { localStorage.setItem(keys.elo, JSON.stringify(state)); }
export function loadSM2(): Record<string, SM2Record> {
  const value = localStorage.getItem(keys.sm2);
  return value ? JSON.parse(value) : {};
}
export function saveSM2(records: Record<string, SM2Record>): void { localStorage.setItem(keys.sm2, JSON.stringify(records)); }
export function loadBranches(): Record<string, MoveTreeNode[]> {
  const value = localStorage.getItem(keys.branches);
  return value ? JSON.parse(value) : {};
}
export function saveBranches(branches: Record<string, MoveTreeNode[]>): void { localStorage.setItem(keys.branches, JSON.stringify(branches)); }
export function loadSound(): boolean { return localStorage.getItem(keys.sound) !== 'off'; }
export function saveSound(enabled: boolean): void { localStorage.setItem(keys.sound, enabled ? 'on' : 'off'); }
export function loadStudyProgress(): Record<string, OpeningStudyProgress> {
  const value = localStorage.getItem(keys.studyProgress);
  return value ? JSON.parse(value) : {};
}
export function getStudyProgress(variationId: string, moveCount: number): OpeningStudyProgress {
  const saved = loadStudyProgress()[variationId];
  if (!saved) return { moveIndex: -1, completed: false };
  const lastIndex = Math.max(-1, moveCount - 1);
  const moveIndex = Number.isInteger(saved.moveIndex)
    ? Math.max(-1, Math.min(saved.moveIndex, lastIndex))
    : -1;
  return {
    moveIndex,
    completed: saved.completed === true,
  };
}
export function saveStudyProgress(variationId: string, moveIndex: number, moveCount: number): void {
  const progress = loadStudyProgress();
  const lastIndex = Math.max(-1, moveCount - 1);
  const requestedIndex = Number.isInteger(moveIndex) ? moveIndex : -1;
  const savedIndex = Number.isInteger(moveIndex)
    ? Math.max(-1, Math.min(requestedIndex, lastIndex))
    : -1;
  progress[variationId] = {
    moveIndex: savedIndex,
    completed: progress[variationId]?.completed === true
      || (moveCount > 0 && requestedIndex === lastIndex),
  };
  localStorage.setItem(keys.studyProgress, JSON.stringify(progress));
}
export function clearLearningHistory(): void {
  localStorage.removeItem(keys.sm2);
  localStorage.removeItem(keys.elo);
  localStorage.removeItem(keys.branches);
  localStorage.removeItem(keys.studyProgress);
}
