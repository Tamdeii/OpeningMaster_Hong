import { describe,it,expect } from 'vitest';
import { accuracyScore,calculateSessionReward,pointsEarned } from '../src/engine/eloScorer';
describe('eloScorer',()=>{
 it('scores perfect accuracy',()=>expect(accuracyScore(0,0)).toBe(1));
 it('scores one mistake',()=>expect(accuracyScore(1,0)).toBe(0.65));
 it('scores failed line',()=>expect(accuracyScore(0,0,true)).toBe(0));
 it('awards minimum points',()=>expect(pointsEarned(800,2000,5,5,0,40)).toBeGreaterThanOrEqual(10));
 it('gives Elo loss for favorite on low accuracy',()=>expect(calculateSessionReward(1800,800,0.35,2,0,0,50).eloDelta).toBeLessThan(0));
 it('gives Elo gain for upset',()=>expect(calculateSessionReward(800,1800,1,0,0,0,50).eloDelta).toBeGreaterThan(0));
});
