import type { Color, Square } from '../types/chess';

export interface ArrowPoint {
  x: number;
  y: number;
}

interface ArrowGeometryBase {
  tip: ArrowPoint;
  headBase: ArrowPoint;
}

export interface StraightArrowGeometry extends ArrowGeometryBase {
  kind: 'straight';
  polygon: ArrowPoint[];
  shaftStart: ArrowPoint;
  shaftEnd: ArrowPoint;
}

export interface KnightArrowGeometry extends ArrowGeometryBase {
  kind: 'knight';
  shaftStart: ArrowPoint;
  corner: ArrowPoint;
  shaftEnd: ArrowPoint;
  headPoints: ArrowPoint[];
}

export type ArrowGeometry = StraightArrowGeometry | KnightArrowGeometry;

const tailOffset = 28;
const shaftHalfWidth = 9;
const headHalfWidth = 22;
const headLength = 36;

const add = (point: ArrowPoint, vector: ArrowPoint): ArrowPoint => ({
  x: point.x + vector.x,
  y: point.y + vector.y,
});

const subtract = (point: ArrowPoint, vector: ArrowPoint): ArrowPoint => ({
  x: point.x - vector.x,
  y: point.y - vector.y,
});

const scale = (point: ArrowPoint, amount: number): ArrowPoint => ({
  x: point.x * amount,
  y: point.y * amount,
});

const unitVector = (from: ArrowPoint, to: ArrowPoint): ArrowPoint => {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const length = Math.hypot(dx, dy);
  return { x: dx / length, y: dy / length };
};

const perpendicular = (vector: ArrowPoint): ArrowPoint => ({
  x: -vector.y,
  y: vector.x,
});

export function squareToPoint(square: Square, orientation: Color): ArrowPoint {
  const file = square.charCodeAt(0) - 'a'.charCodeAt(0);
  const rank = Number(square[1]) - 1;
  return {
    x: (orientation === 'w' ? file : 7 - file) * 100 + 50,
    y: (orientation === 'w' ? 7 - rank : rank) * 100 + 50,
  };
}

export function createArrowGeometry(from: ArrowPoint, to: ArrowPoint): ArrowGeometry {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const absDx = Math.abs(dx);
  const absDy = Math.abs(dy);
  const isKnightMove = (absDx === 100 && absDy === 200) || (absDx === 200 && absDy === 100);

  if (isKnightMove) {
    const corner = absDy > absDx ? { x: from.x, y: to.y } : { x: to.x, y: from.y };
    const firstDirection = unitVector(from, corner);
    const lastDirection = unitVector(corner, to);
    const shaftStart = add(from, scale(firstDirection, tailOffset));
    const headBase = subtract(to, scale(lastDirection, headLength));
    const headNormal = scale(perpendicular(lastDirection), headHalfWidth);

    return {
      kind: 'knight',
      shaftStart,
      corner,
      shaftEnd: headBase,
      headBase,
      tip: to,
      headPoints: [add(headBase, headNormal), to, subtract(headBase, headNormal)],
    };
  }

  const direction = unitVector(from, to);
  const normal = perpendicular(direction);
  const distance = Math.hypot(dx, dy);
  const tailStartDistance = Math.min(tailOffset, distance);
  const shaftEndDistance = Math.max(tailStartDistance, distance - headLength);
  const isOneSquareMove = Math.max(absDx, absDy) === 100;
  const tipDistance = isOneSquareMove ? Math.max(0, distance - 12) : distance;
  const shaftStart = add(from, scale(direction, tailStartDistance));
  const shaftEnd = add(from, scale(direction, shaftEndDistance));
  const tip = add(from, scale(direction, tipDistance));
  const shaftSide = scale(normal, shaftHalfWidth);
  const headSide = scale(normal, headHalfWidth);

  return {
    kind: 'straight',
    shaftStart,
    shaftEnd,
    headBase: shaftEnd,
    tip,
    polygon: [
      add(shaftStart, shaftSide),
      add(shaftEnd, shaftSide),
      add(shaftEnd, headSide),
      tip,
      subtract(shaftEnd, headSide),
      subtract(shaftEnd, shaftSide),
      subtract(shaftStart, shaftSide),
    ],
  };
}
