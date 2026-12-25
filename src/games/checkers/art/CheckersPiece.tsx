import { memo } from 'react';
import { ink, shade, tint } from '../../../art/style';
import type { Piece } from '../../../board/rules';

/** A checker: a thick ridged disc, red or cream; a king is two high and wears a gold crown. */

const COLORS = ['#e0453a', '#fff3d8'] as const;

export const CheckersPiece = memo(function CheckersPiece({
  piece,
  size,
}: {
  piece: Piece;
  size: number;
}) {
  const color = COLORS[piece.side];
  const king = piece.kind === 'king';
  const y = king ? 40 : 46;
  const disc = (cy: number) => (
    <>
      <path
        d={`M12 ${cy} V${cy + 10} A38 34 0 0 0 88 ${cy + 10} V${cy} Z`}
        fill={shade(color, 0.38)}
        {...ink(4)}
      />
      <ellipse cx={50} cy={cy} rx={38} ry={34} fill={color} {...ink(4)} />
    </>
  );
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden>
      <ellipse cx={50} cy={62} rx={41} ry={34} fill="rgba(26,18,32,0.28)" />
      {king && disc(y + 11)}
      {disc(y)}
      <ellipse
        cx={50}
        cy={y}
        rx={27}
        ry={23.5}
        fill={shade(color, 0.12)}
        stroke={shade(color, 0.45)}
        strokeWidth={2.6}
      />
      <path
        d={`M19 ${y - 6} A32 28 0 0 1 44 ${y - 28}`}
        fill="none"
        stroke={tint(color, 0.75)}
        strokeWidth={5}
        strokeLinecap="round"
      />
      {king ? (
        <path
          transform={`translate(50 ${y})`}
          d="M-20 12 L-23 -10 L-10 0 L0 -17 L10 0 L23 -10 L20 12 Z"
          fill="#ffc53d"
          {...ink(3)}
        />
      ) : (
        <ellipse
          cx={50}
          cy={y}
          rx={13}
          ry={11}
          fill="none"
          stroke={shade(color, 0.45)}
          strokeWidth={2.6}
        />
      )}
    </svg>
  );
});
