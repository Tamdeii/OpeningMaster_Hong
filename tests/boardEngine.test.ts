import { describe,it,expect } from 'vitest';
import { applyUci,isCheck,loadFen } from '../src/engine/boardEngine';

describe('boardEngine',()=>{
 it('loads FEN and applies UCI',()=>{
  const game=loadFen('4k3/8/8/8/8/8/4P3/4K3 w - - 0 1');
  expect(applyUci(game,'e2e4').san).toBe('e4');
 });
 it('supports castling',()=>{
  const game=loadFen('4k3/8/8/8/8/8/8/R3K2R w KQ - 0 1');
  expect(applyUci(game,'e1g1').san).toContain('O-O');
 });
 it('supports en passant',()=>{
  const game=loadFen('4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 2');
  expect(applyUci(game,'e5d6').san).toContain('exd6');
 });
 it('supports promotion',()=>{
  const game=loadFen('4k3/P7/8/8/8/8/8/4K3 w - - 0 1');
  expect(applyUci(game,'a7a8q').san).toContain('=');
 });
 it('detects check',()=>{
  const game=loadFen('4k3/8/8/8/8/8/4R3/4K3 w - - 0 1');
  applyUci(game,'e2e7');
  expect(isCheck(game)).toBe(true);
 });
});
