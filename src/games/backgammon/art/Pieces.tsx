import { memo } from 'react';
import { ink, shade, tint } from '../../../art/style';
import type { Piece } from '../../../board/rules';

/** A backgammon checker seen from above, lined and cel-shaded: orange or blue. */

const COLORS = ['#f08a3c', '#3f7fd0'] as const;

export const BackgammonPiece = memo(function BackgammonPiece({
  piece,
  size,
}: {
  piece: Piece;
  size: number;
}) {
  const color = COLORS[piece.side];
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden>
      <circle cx={50} cy={50} r={46} fill={shade(color, 0.3)} {...ink(5)} />
      <circle cx={48} cy={47} r={40} fill={color} />
      <circle
        cx={50}
        cy={50}
        r={27}
        fill={shade(color, 0.14)}
        stroke={shade(color, 0.5)}
        strokeWidth={4}
      />
      {/* The sides differ by mark as well as color: a star, or a ring. */}
      {piece.side === 0 ? (
        <path
          d="M50 34 L54.7 44.5 L66 45.8 L57.6 53.5 L59.9 64.6 L50 59 L40.1 64.6 L42.4 53.5 L34 45.8 L45.3 44.5 Z"
          fill={tint(color, 0.65)}
        />
      ) : (
        <circle cx={50} cy={50} r={11} fill="none" stroke={tint(color, 0.65)} strokeWidth={7} />
      )}
      <path
        d="M16 42 A36 36 0 0 1 42 15"
        fill="none"
        stroke={tint(color, 0.75)}
        strokeWidth={6}
        strokeLinecap="round"
      />
    </svg>
  );
});

const PIPS: Record<number, readonly (readonly [number, number])[]> = {
  1: [[50, 50]],
  2: [
    [28, 28],
    [72, 72],
  ],
  3: [
    [26, 26],
    [50, 50],
    [74, 74],
  ],
  4: [
    [28, 28],
    [72, 28],
    [28, 72],
    [72, 72],
  ],
  5: [
    [27, 27],
    [73, 27],
    [50, 50],
    [27, 73],
    [73, 73],
  ],
  6: [
    [28, 24],
    [72, 24],
    [28, 50],
    [72, 50],
    [28, 76],
    [72, 76],
  ],
};

/** A die in its side's color. */
export function Die({ value, side, size }: { value: number; side: 0 | 1; size: number }) {
  const color = COLORS[side];
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden>
      <rect x={5} y={7} width={90} height={90} rx={20} fill={shade(color, 0.4)} {...ink(5)} />
      <rect x={5} y={4} width={90} height={86} rx={20} fill="#fff8e8" {...ink(5)} />
      {PIPS[value]!.map(([x, y]) => (
        <circle key={`${x}/${y}`} cx={x} cy={y * 0.92 + 1} r={9.5} fill={shade(color, 0.25)} />
      ))}
    </svg>
  );
}
