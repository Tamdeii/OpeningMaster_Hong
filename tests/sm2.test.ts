import { describe,it,expect } from 'vitest';
import { createInitialSM2,getMasteryPercent,isDueForReview,reviewSM2 } from '../src/engine/sm2';
describe('SM2',()=>{
 it('starts due and gains intervals',()=>{const initial=createInitialSM2();expect(isDueForReview(initial)).toBe(true);const review=reviewSM2(initial,5,new Date('2025-01-01'));expect(review.interval).toBe(1)});
 it('floors ease factor',()=>{const initial={...createInitialSM2(),easeFactor:1.3};expect(reviewSM2(initial,0).easeFactor).toBeGreaterThanOrEqual(1.3)});
 it('resets repetitions after failure',()=>{const record={easeFactor:2.5,interval:6,repetitions:3,dueAt:new Date().toISOString()};expect(reviewSM2(record,2).repetitions).toBe(0)});
 it('raises mastery',()=>{expect(getMasteryPercent({easeFactor:2.5,interval:6,repetitions:8,dueAt:''})).toBe(100)});
});
