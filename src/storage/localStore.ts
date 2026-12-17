import type { EloState, Locale, SM2Record, MoveTreeNode } from '../types/chess';

const keys = {
  sm2: 'openingmaster.sm2',
  elo: 'openingmaster.elo',
  branches: 'openingmaster.branches',
  sound: 'openingmaster.sound',
  locale: 'openingmaster.locale',
};

export const defaultElo: EloState = { openingElo: 800, tacticElo: 800, points: 0, streakDays: 0 };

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
