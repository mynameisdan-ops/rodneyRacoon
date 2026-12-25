import { memo, useId, type ReactNode } from 'react';
import { INK, ink, shade, tint } from '../../../art/style';
import type { Piece } from '../../../board/rules';
import type { ChessKind } from '../logic/rules';

/*
 * The chess pieces in the cartoon style: a bold outline, one crisp shadow down the right side and
 * a shine on the left. Each stands on (50, 90) in a 100×100 view. White is cream, black is plum,
 * so both stand out on light and dark squares.
 */

const COLORS = ['#fff3d8', '#5a4590'] as const;
const OUT = 4;
const IN = 2.2;

const BASE = 'M24 90 Q22 80 33 77 H67 Q78 80 76 90 Z';

/** Each piece's solid shapes, back to front, and the thin lines on top. */
const SHAPES: Record<ChessKind, { solid: string[]; lines?: string; extra?: ReactNode }> = {
  pawn: {
    solid: [
      'M41 46 Q42 66 32 78 H68 Q58 66 59 46 Z',
      'M50 18 a15 15 0 1 1 -0.1 0 Z',
      'M34 47 Q50 41 66 47 Q66 54 50 54 Q34 54 34 47 Z',
    ],
  },
  rook: {
    solid: [
      'M35 40 L31 78 H69 L65 40 Z',
      'M25 16 H37 V23 H44.5 V16 H55.5 V23 H63 V16 H75 V36 Q75 43 67 43 H33 Q25 43 25 36 Z',
    ],
    lines: 'M34 52 H66 M28 33 H72',
  },
  knight: {
    solid: [
      'M31 78 C31 62 47 58 47 46 C41 53 33 58 25 57 C16 55 16 46 21 40 L33 24 L33 9 L45 17 C66 17 76 38 70 78 Z',
    ],
    lines: 'M52 22 Q63 34 61 54 M58 25 Q70 40 66 62 M23 50 Q28 51 30 47',
    extra: <circle cx={39} cy={31} r={3.6} fill={INK} />,
  },
  bishop: {
    solid: [
      'M42 54 Q43 68 32 78 H68 Q57 68 58 54 Z',
      'M50 17 C68 30 70 48 59 57 H41 C30 48 32 30 50 17 Z',
      'M36 57 H64 Q66 63 58 64 H42 Q34 63 36 57 Z',
      'M50 6 a6 6 0 1 1 -0.1 0 Z',
    ],
    lines: 'M57 30 L48 43',
  },
  queen: {
    solid: [
      'M38 56 Q40 70 31 78 H69 Q60 70 62 56 Z',
      'M22 26 L37 42 L50 17 L63 42 L78 26 L68 60 H32 Z',
      'M22 20 a5.5 5.5 0 1 1 -0.1 0 Z',
      'M78 20 a5.5 5.5 0 1 1 -0.1 0 Z',
      'M50 8 a6 6 0 1 1 -0.1 0 Z',
    ],
    lines: 'M35 52 H65',
  },
  king: {
    solid: [
      'M46 4 H54 V10 H61 V18 H54 V30 H46 V18 H39 V10 H46 Z',
      'M38 58 Q40 70 31 78 H69 Q60 70 62 58 Z',
      'M50 36 C56 24 80 26 76 42 Q74 52 67 60 H33 Q26 52 24 42 C20 26 44 24 50 36 Z',
    ],
    lines: 'M50 37 V52 M34 53 H66',
  },
};

export const ChessPiece = memo(function ChessPiece({
  piece,
  size,
}: {
  piece: Piece;
  size: number;
}) {
  const id = useId();
  const { solid, lines, extra } = SHAPES[piece.kind as ChessKind];
  const color = COLORS[piece.side];
  const paths = [...solid, BASE];
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden>
      <clipPath id={id}>
        {paths.map((d) => (
          <path key={d} d={d} />
        ))}
      </clipPath>
      <ellipse cx={50} cy={91} rx={32} ry={5} fill="rgba(26,18,32,0.28)" />
      {paths.map((d) => (
        <path key={d} d={d} fill={color} {...ink(OUT)} />
      ))}
      <g clipPath={`url(#${id})`}>
        <path d="M60 0 Q54 50 62 100 H100 V0 Z" fill={shade(color, 0.3)} opacity={0.55} />
        <path
          d="M36 14 Q30 50 34 88"
          fill="none"
          stroke={tint(color, piece.side === 0 ? 1 : 0.5)}
          strokeWidth={5}
          opacity={0.7}
        />
      </g>
      {/* The outline again, thinner, so the shadow doesn't paint over it. */}
      {paths.map((d) => (
        <path key={d} d={d} fill="none" {...ink(IN)} />
      ))}
      {lines && (
        <path d={lines} fill="none" {...ink(IN)} stroke={piece.side === 0 ? INK : '#2a1c4a'} />
      )}
      {extra}
    </svg>
  );
});
