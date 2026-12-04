import { memo } from 'react';
import { INK, shade, tint } from '../../../art/style';

/**
 * Smudge the Ink Weasel: a long, sly weasel in a beret, splashed with his own purple ink, with
 * a bottle of vanishing ink. A 200×200 view, feet at (100, 194), facing right.
 * `caught`: paws up, eyes wide. `sly`: a sideways grin.
 */
const FUR = '#8a6a5a';
const BELLY = '#f3e2c4';
const INKC = '#5a2a8a';

function SmudgeArt({
  mood = 'sly',
  size = 200,
  facing = 'right',
  className,
}: {
  mood?: 'sly' | 'caught';
  size?: number;
  facing?: 'left' | 'right';
  className?: string;
}) {
  const caught = mood === 'caught';
  return (
    <svg
      viewBox="0 0 200 200"
      width={size}
      height={size}
      className={['lad-smudge', className].filter(Boolean).join(' ')}
      style={{ overflow: 'visible' }}
      aria-hidden
    >
      <g transform={facing === 'left' ? 'translate(200 0) scale(-1 1)' : undefined}>
        <ellipse cx={100} cy={196} rx={56} ry={7} fill="#000" opacity={0.25} />
        {/* Tail. */}
        <path
          d="M66 168 C20 170 14 120 36 104 C40 130 56 150 76 154Z"
          fill={FUR}
          stroke={INK}
          strokeWidth={4}
          strokeLinejoin="round"
        />
        <path d="M36 104 C32 112 30 122 34 130 C40 122 40 112 36 104Z" fill={INKC} />
        {/* Body: long and bendy. */}
        <path
          d="M70 192 C60 150 70 100 98 84 C126 72 140 100 132 140 C128 170 122 186 120 192Z"
          fill={FUR}
          stroke={INK}
          strokeWidth={4}
          strokeLinejoin="round"
        />
        <path d="M100 100 C120 100 124 150 112 186 L92 186 C86 150 86 104 100 100Z" fill={BELLY} />
        <path
          d="M74 188 L94 188 M108 188 L128 188"
          stroke={INK}
          strokeWidth={8}
          strokeLinecap="round"
        />
        {/* Ink splats. */}
        <path
          d="M78 130 C70 126 72 116 80 118 C84 110 92 116 88 122 C94 126 88 134 82 130Z"
          fill={INKC}
        />
        <circle cx={126} cy={160} r={5} fill={INKC} />
        {/* Arms. */}
        {caught ? (
          <path
            d="M84 104 L60 70 M124 104 L150 68"
            stroke={FUR}
            strokeWidth={12}
            strokeLinecap="round"
          />
        ) : (
          <path
            d="M86 110 L70 134 M124 108 L146 124"
            stroke={FUR}
            strokeWidth={12}
            strokeLinecap="round"
          />
        )}
        {/* The ink bottle (dropped when caught). */}
        <g transform={caught ? 'translate(150 160) rotate(70)' : 'translate(146 112)'}>
          <path
            d="M-12 0 L12 0 L14 30 C14 36 -14 36 -14 30Z"
            fill={INKC}
            stroke={INK}
            strokeWidth={3}
            strokeLinejoin="round"
          />
          <rect x={-7} y={-10} width={14} height={10} fill="#c89a5a" stroke={INK} strokeWidth={3} />
          <path d="M-6 12 L6 12" stroke={tint(INKC, 0.6)} strokeWidth={3} />
        </g>
        {/* Head. */}
        <g transform={caught ? 'translate(0 -6)' : undefined}>
          <path
            d="M70 58 C70 30 130 26 138 52 C146 76 128 90 104 90 C84 90 70 80 70 58Z"
            fill={FUR}
            stroke={INK}
            strokeWidth={4}
            strokeLinejoin="round"
          />
          <path
            d="M120 62 C140 58 152 66 148 74 C144 82 124 80 116 74Z"
            fill={BELLY}
            stroke={INK}
            strokeWidth={3}
            strokeLinejoin="round"
          />
          <circle cx={150} cy={70} r={6} fill={INK} />
          <circle cx={78} cy={36} r={11} fill={FUR} stroke={INK} strokeWidth={3} />
          <circle cx={78} cy={36} r={5} fill={shade(FUR, 0.4)} />
          {/* Mask of ink round the eyes. */}
          <path d="M88 54 C96 44 128 44 134 56 C128 64 96 64 88 54Z" fill={INKC} />
          {caught ? (
            <>
              <circle cx={102} cy={54} r={8} fill="#fff" stroke={INK} strokeWidth={2} />
              <circle cx={122} cy={54} r={8} fill="#fff" stroke={INK} strokeWidth={2} />
              <circle cx={103} cy={54} r={3} fill={INK} />
              <circle cx={123} cy={54} r={3} fill={INK} />
              <ellipse cx={128} cy={82} rx={6} ry={5} fill="#6a1d24" />
            </>
          ) : (
            <>
              <path
                d="M96 56 Q102 50 108 56"
                stroke="#fff"
                strokeWidth={4}
                fill="none"
                strokeLinecap="round"
              />
              <path
                d="M116 56 Q122 50 128 56"
                stroke="#fff"
                strokeWidth={4}
                fill="none"
                strokeLinecap="round"
              />
              <path
                d="M118 80 Q130 86 140 78"
                stroke={INK}
                strokeWidth={3}
                fill="none"
                strokeLinecap="round"
              />
            </>
          )}
          {/* Whiskers. */}
          <path d="M140 74 L164 68 M140 78 L164 80" stroke={INK} strokeWidth={1.5} />
          {/* Beret. */}
          <path
            d="M74 38 C80 14 130 8 140 32 C128 30 96 30 74 38Z"
            fill="#2a2440"
            stroke={INK}
            strokeWidth={3}
            strokeLinejoin="round"
          />
          <path d="M108 14 L110 6" stroke={INK} strokeWidth={4} strokeLinecap="round" />
        </g>
      </g>
    </svg>
  );
}

export const Smudge = memo(SmudgeArt);
