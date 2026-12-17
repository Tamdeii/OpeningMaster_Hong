import type { SM2Record } from '../types/chess';

export function createInitialSM2(): SM2Record {
  return { easeFactor: 2.5, interval: 0, repetitions: 0, dueAt: new Date().toISOString() };
}

export function reviewSM2(record: SM2Record, quality: number, now = new Date()): SM2Record {
  const normalized = Math.max(0, Math.min(5, Math.round(quality)));
  let easeFactor = record.easeFactor + (0.1 - (5 - normalized) * (0.08 + (5 - normalized) * 0.02));
  easeFactor = Math.max(1.3, easeFactor);

  let repetitions: number;
  let interval: number;
  if (normalized < 3) {
    repetitions = 0;
    interval = 1;
  } else {
    repetitions = record.repetitions + 1;
    if (repetitions === 1) interval = 1;
    else if (repetitions === 2) interval = 6;
    else interval = Math.max(1, Math.round(record.interval * easeFactor));
  }
  const dueAt = new Date(now);
  dueAt.setUTCDate(dueAt.getUTCDate() + interval);
  return { easeFactor, interval, repetitions, dueAt: dueAt.toISOString(), lastReviewedAt: now.toISOString() };
}

export function isDueForReview(record: SM2Record, now = new Date()): boolean {
  return new Date(record.dueAt).getTime() <= now.getTime();
}

export function getMasteryPercent(record: SM2Record): number {
  return Math.min(100, Math.round((record.repetitions / 8) * 100));
}
