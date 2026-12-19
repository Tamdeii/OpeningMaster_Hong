import type { Color, Square } from '../types/chess';
import { createArrowGeometry, squareToPoint, type ArrowPoint } from '../engine/arrowGeometry';

export interface ArrowInput {
  from: Square;
  to: Square;
  color: 'orange' | 'green';
}

interface Props {
  arrows: ArrowInput[];
  orientation: Color;
}

const colors = {
  orange: '#ffaa00',
  green: '#00a8c7',
} as const;

const formatPoints = (points: ArrowPoint[]) =>
  points.map(({ x, y }) => `${x},${y}`).join(' ');

export function ArrowOverlay({ arrows, orientation }: Props) {
  return (
    <svg className="arrow-overlay" viewBox="0 0 800 800" aria-hidden="true">
      {arrows.map((arrow, index) => {
        const from = squareToPoint(arrow.from, orientation);
        const to = squareToPoint(arrow.to, orientation);
        const geometry = createArrowGeometry(from, to);
        const color = colors[arrow.color];

        if (geometry.kind === 'knight') {
          return (
            <g key={index} opacity="0.68">
              <path
                d={`M ${geometry.shaftStart.x} ${geometry.shaftStart.y} L ${geometry.corner.x} ${geometry.corner.y} L ${geometry.shaftEnd.x} ${geometry.shaftEnd.y}`}
                fill="none"
                stroke={color}
                strokeWidth={18}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <polygon points={formatPoints(geometry.headPoints)} fill={color} />
            </g>
          );
        }

        return (
          <polygon
            key={index}
            points={formatPoints(geometry.polygon)}
            fill={color}
            opacity="0.68"
          />
        );
      })}
    </svg>
  );
}
