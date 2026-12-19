import { describe, expect, it } from 'vitest';
import { createArrowGeometry, squareToPoint } from '../src/engine/arrowGeometry';

describe('arrow geometry', () => {
  it('keeps one-square arrows compact and stops short of the destination center', () => {
    const geometry = createArrowGeometry(squareToPoint('e7', 'w'), squareToPoint('e6', 'w'));

    expect(geometry.kind).toBe('straight');
    if (geometry.kind !== 'straight') return;

    expect(geometry.shaftStart).toEqual({ x: 450, y: 178 });
    expect(geometry.shaftEnd).toEqual({ x: 450, y: 214 });
    expect(geometry.tip).toEqual({ x: 450, y: 238 });
  });

  it('draws a long diagonal with a 44-unit head that ends at the destination center', () => {
    const geometry = createArrowGeometry(squareToPoint('a8', 'w'), squareToPoint('h1', 'w'));

    expect(geometry.kind).toBe('straight');
    if (geometry.kind !== 'straight') return;

    expect(geometry.tip).toEqual({ x: 750, y: 750 });
    expect(geometry.polygon).toHaveLength(7);
    expect(Math.hypot(
      geometry.polygon[2].x - geometry.polygon[4].x,
      geometry.polygon[2].y - geometry.polygon[4].y,
    )).toBeCloseTo(44);
  });

  it('routes knight arrows in an L and keeps the arrowhead compact', () => {
    const geometry = createArrowGeometry(squareToPoint('b1', 'w'), squareToPoint('c3', 'w'));

    expect(geometry.kind).toBe('knight');
    if (geometry.kind !== 'knight') return;

    expect(geometry.shaftStart).toEqual({ x: 150, y: 722 });
    expect(geometry.corner).toEqual({ x: 150, y: 550 });
    expect(geometry.shaftEnd).toEqual({ x: 214, y: 550 });
    expect(Math.hypot(geometry.tip.x - geometry.headBase.x, geometry.tip.y - geometry.headBase.y)).toBeCloseTo(36);
    expect(Math.hypot(
      geometry.headPoints[0].x - geometry.headPoints[2].x,
      geometry.headPoints[0].y - geometry.headPoints[2].y,
    )).toBeCloseTo(44);
  });
});
