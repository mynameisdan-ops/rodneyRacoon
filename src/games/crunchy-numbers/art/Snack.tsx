import { memo } from 'react';
import { INK, ink, shade, tint } from '../../../art/style';
import type { Snack } from '../logic/rules';

/*
 * A snack on a blanket square: a cracker or a cookie (alternating by square), stamped with its
 * number in big dark type on a light face. Drawn in a 160×104 view.
 */

const CRACKER = '#efc77a';
const COOKIE = '#e3b37a';

function SnackArt({ snack, variant }: { snack: Snack; variant: number }) {
  const cookie = variant % 2 === 1;
  const base = cookie ? COOKIE : CRACKER;
  const len = snack.frac ? 2 : snack.text.length;
  const font = len <= 2 ? 52 : len <= 3 ? 46 : len <= 4 ? 40 : len <= 5 ? 34 : 30;
  return (
    <svg className="snack" viewBox="0 0 160 104" width="100%" height="100%" aria-hidden>
      <ellipse cx={80} cy={95} rx={62} ry={6} fill="#000" opacity={0.18} />
      {cookie ? (
        <g>
          <ellipse cx={80} cy={52} rx={68} ry={44} fill={base} {...ink(3)} />
          <path
            d="M120 18 C138 28 146 44 144 58 C140 78 118 92 90 95 C118 84 136 66 130 40 C128 32 124 24 120 18Z"
            fill={shade(base, 0.3)}
          />
          {[
            [30, 40],
            [128, 56],
            [44, 78],
            [118, 30],
            [108, 82],
          ].map(([x, y]) => (
            <ellipse key={`${x}`} cx={x} cy={y} rx={5} ry={4} fill="#6b3d23" />
          ))}
        </g>
      ) : (
        <g>
          <rect x={12} y={10} width={136} height={84} rx={12} fill={base} {...ink(3)} />
          <path
            d="M136 12 C144 16 148 22 148 30 L148 80 C148 88 142 94 134 94 L30 94 C110 88 136 70 136 12Z"
            fill={shade(base, 0.3)}
          />
          <path
            d="M22 20 q40 -6 80 -4"
            fill="none"
            stroke={tint(base, 0.6)}
            strokeWidth={3}
            strokeLinecap="round"
          />
          {[
            [26, 28],
            [134, 28],
            [26, 78],
            [134, 78],
          ].map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r={3} fill={shade(base, 0.45)} />
          ))}
        </g>
      )}
      {/* A light label so the number reads at a glance. */}
      <rect x={34} y={20} width={92} height={64} rx={18} fill="#fffaf0" opacity={0.85} />
      {snack.frac ? (
        <g fill={INK} fontFamily="'Lilita One', sans-serif" textAnchor="middle" fontSize={30}>
          <text x={80} y={48}>
            {snack.frac.num}
          </text>
          <line
            x1={62}
            x2={98}
            y1={53}
            y2={53}
            stroke={INK}
            strokeWidth={3.5}
            strokeLinecap="round"
          />
          <text x={80} y={80}>
            {snack.frac.den}
          </text>
        </g>
      ) : (
        <text
          x={80}
          y={52 + font * 0.36}
          fill={INK}
          fontFamily="'Lilita One', sans-serif"
          fontSize={font}
          textAnchor="middle"
          textLength={len >= 5 ? 112 : undefined}
          lengthAdjust="spacingAndGlyphs"
        >
          {snack.text}
        </text>
      )}
    </svg>
  );
}

export const SnackView = memo(SnackArt);

/** Crumbs left on an eaten square. */
export function Crumbs() {
  return (
    <svg viewBox="0 0 160 104" width="100%" height="100%" aria-hidden>
      {[
        [60, 60, 5],
        [84, 52, 4],
        [98, 66, 6],
        [72, 74, 3.5],
        [108, 50, 3],
      ].map(([x, y, r]) => (
        <circle key={`${x}`} cx={x} cy={y} r={r} fill={CRACKER} stroke={INK} strokeWidth={1.2} />
      ))}
    </svg>
  );
}
