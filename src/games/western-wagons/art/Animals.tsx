import { memo } from 'react';
import { INK, shade, tint } from '../../../art/style';
import { ANIMAL, type AnimalKind } from '../logic/hunt';

/*
 * The hunt's animals, lined and cel-shaded, facing right, feet on the bottom of their box
 * (`ANIMAL[kind].w × h`). Legs scamper by CSS. A caught animal turns into a tied food bundle.
 */

const OUT = 3;
const IN = 1.5;

function Buffalo() {
  const c = '#6a4a32';
  return (
    <>
      <g className="ww-run__b">
        <rect x={50} y={110} width={16} height={40} rx={6} fill={shade(c, 0.35)} />
        <rect x={160} y={110} width={16} height={40} rx={6} fill={shade(c, 0.35)} />
      </g>
      <g className="ww-run__a">
        <rect x={66} y={110} width={16} height={40} rx={6} fill={c} stroke={INK} strokeWidth={IN} />
        <rect
          x={176}
          y={110}
          width={16}
          height={40}
          rx={6}
          fill={c}
          stroke={INK}
          strokeWidth={IN}
        />
      </g>
      <path
        d="M20 86 C16 60 40 50 80 54 L120 30 C170 20 214 40 220 80 C224 108 210 124 186 126 L60 126 C32 124 22 108 20 86Z"
        fill={c}
        stroke={INK}
        strokeWidth={OUT}
      />
      <path d="M120 30 C170 20 214 40 220 80 C196 60 160 52 124 56Z" fill={tint('#8a6040', 0.1)} />
      <path
        d="M24 100 C40 124 160 130 214 108 L210 118 C160 132 50 132 26 112Z"
        fill={shade(c, 0.35)}
      />
      <path
        d="M190 70 C210 70 226 86 222 108 C218 124 200 126 192 112Z"
        fill="#4a3222"
        stroke={INK}
        strokeWidth={IN}
      />
      <circle cx={206} cy={84} r={3.5} fill={INK} />
      <path
        d="M196 62 C190 50 196 42 206 42"
        fill="none"
        stroke="#efe6cc"
        strokeWidth={5}
        strokeLinecap="round"
      />
      <path
        d="M20 80 C8 82 6 94 10 100"
        fill="none"
        stroke={INK}
        strokeWidth={OUT}
        strokeLinecap="round"
      />
    </>
  );
}

function Antelope() {
  const c = '#c98a4a';
  return (
    <>
      <g className="ww-run__b">
        <rect x={34} y={70} width={8} height={50} rx={3} fill={shade(c, 0.35)} />
        <rect x={98} y={70} width={8} height={50} rx={3} fill={shade(c, 0.35)} />
      </g>
      <g className="ww-run__a">
        <rect x={44} y={70} width={8} height={50} rx={3} fill={c} stroke={INK} strokeWidth={IN} />
        <rect x={108} y={70} width={8} height={50} rx={3} fill={c} stroke={INK} strokeWidth={IN} />
      </g>
      <path
        d="M24 60 C22 44 40 38 70 40 L108 42 C126 44 130 60 124 74 C118 84 100 84 90 82 L44 82 C30 82 24 72 24 60Z"
        fill={c}
        stroke={INK}
        strokeWidth={OUT}
      />
      <path d="M30 70 C50 84 100 86 122 74 L118 80 C100 88 46 88 32 78Z" fill="#fbf3e4" />
      <path
        d="M112 46 L126 20 L144 18 C150 22 150 30 142 34 L130 52Z"
        fill={c}
        stroke={INK}
        strokeWidth={OUT}
      />
      <path d="M132 4 L134 20 M140 6 L138 20" stroke={INK} strokeWidth={4} strokeLinecap="round" />
      <circle cx={138} cy={26} r={2.6} fill={INK} />
      <path d="M24 56 C16 54 14 60 20 64" fill="#fbf3e4" stroke={INK} strokeWidth={IN} />
    </>
  );
}

function Deer() {
  const c = '#a86c40';
  return (
    <>
      <g className="ww-run__b">
        <rect x={34} y={80} width={9} height={54} rx={3} fill={shade(c, 0.35)} />
        <rect x={98} y={80} width={9} height={54} rx={3} fill={shade(c, 0.35)} />
      </g>
      <g className="ww-run__a">
        <rect x={44} y={80} width={9} height={54} rx={3} fill={c} stroke={INK} strokeWidth={IN} />
        <rect x={108} y={80} width={9} height={54} rx={3} fill={c} stroke={INK} strokeWidth={IN} />
      </g>
      <path
        d="M24 72 C20 54 40 48 70 50 L108 52 C126 54 132 70 126 84 C120 94 100 94 90 92 L44 92 C30 92 24 84 24 72Z"
        fill={c}
        stroke={INK}
        strokeWidth={OUT}
      />
      <path d="M28 82 C50 96 100 98 124 86 L120 92 C100 100 46 100 30 90Z" fill={shade(c, 0.3)} />
      <path
        d="M112 56 L124 26 L142 24 C150 28 150 38 140 42 L128 62Z"
        fill={c}
        stroke={INK}
        strokeWidth={OUT}
      />
      <path
        d="M128 24 C120 10 124 2 132 0 M128 24 C134 12 142 8 148 10"
        stroke="#6a4a2a"
        strokeWidth={4}
        fill="none"
        strokeLinecap="round"
      />
      <circle cx={136} cy={32} r={2.6} fill={INK} />
      <path d="M22 66 C14 60 12 70 18 74Z" fill="#fbf3e4" stroke={INK} strokeWidth={IN} />
    </>
  );
}

function Rabbit() {
  const c = '#a8987a';
  return (
    <>
      <path
        d="M10 40 C8 26 22 18 40 20 C56 22 62 32 60 44 C58 52 48 54 36 54 L18 54 C12 52 10 48 10 40Z"
        fill={c}
        stroke={INK}
        strokeWidth={OUT}
      />
      <path d="M48 24 C46 8 50 0 56 2 C60 8 58 18 54 26Z" fill={c} stroke={INK} strokeWidth={IN} />
      <path
        d="M40 22 C36 8 40 0 46 2 C50 8 48 18 46 24Z"
        fill={shade(c, 0.2)}
        stroke={INK}
        strokeWidth={IN}
      />
      <circle cx={54} cy={32} r={2.4} fill={INK} />
      <circle cx={10} cy={38} r={6} fill="#fbf3e4" stroke={INK} strokeWidth={IN} />
      <path
        className="ww-run__a"
        d="M20 54 l-6 0 M44 54 l8 0"
        stroke={INK}
        strokeWidth={4}
        strokeLinecap="round"
      />
    </>
  );
}

function Bird() {
  const c = '#8a7a62';
  return (
    <>
      <path
        d="M8 32 C8 18 24 12 40 14 C52 16 58 24 56 34 C54 44 40 48 28 46 C16 46 8 42 8 32Z"
        fill={c}
        stroke={INK}
        strokeWidth={OUT}
      />
      <path
        d="M18 26 C26 20 36 22 40 30 C32 32 24 32 18 26Z"
        fill={shade(c, 0.3)}
        className="ww-run__a"
      />
      <path
        d="M50 14 C54 6 62 6 64 12 C66 18 60 22 54 22Z"
        fill={c}
        stroke={INK}
        strokeWidth={IN}
      />
      <path d="M64 13 L70 15 L64 17Z" fill="#e0a040" />
      <circle cx={58} cy={13} r={2} fill={INK} />
      <path d="M8 30 L0 22 M8 34 L0 34" stroke={INK} strokeWidth={3} strokeLinecap="round" />
      <path d="M30 46 L28 52 M40 46 L42 52" stroke={INK} strokeWidth={2.5} strokeLinecap="round" />
    </>
  );
}

const VIEW: Record<AnimalKind, [number, number]> = {
  buffalo: [230, 150],
  antelope: [150, 120],
  deer: [150, 135],
  rabbit: [70, 56],
  bird: [72, 54],
};

function AnimalArt({ kind, facing = 'right' }: { kind: AnimalKind; facing?: 'left' | 'right' }) {
  const { w, h } = ANIMAL[kind];
  const [vw, vh] = VIEW[kind];
  return (
    <svg width={w} height={h} viewBox={`0 0 ${vw} ${vh}`} className="ww-animal" aria-hidden>
      <g transform={facing === 'left' ? `translate(${vw} 0) scale(-1 1)` : undefined}>
        {kind === 'buffalo' ? (
          <Buffalo />
        ) : kind === 'antelope' ? (
          <Antelope />
        ) : kind === 'deer' ? (
          <Deer />
        ) : kind === 'rabbit' ? (
          <Rabbit />
        ) : (
          <Bird />
        )}
      </g>
    </svg>
  );
}

export const AnimalView = memo(AnimalArt);

/** A tied food bundle (what a caught animal becomes). */
export function Bundle({ size = 60 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 60 60" aria-hidden>
      <path
        d="M8 30 C8 16 20 10 30 10 C40 10 52 16 52 30 C52 46 42 54 30 54 C18 54 8 46 8 30Z"
        fill="#e8d6aa"
        stroke={INK}
        strokeWidth={3}
      />
      <path d="M30 10 C40 10 52 16 52 30 C52 46 42 54 30 54 C40 46 42 24 30 10Z" fill="#cbb688" />
      <path
        d="M22 10 L30 18 L38 10"
        fill="none"
        stroke="#8a4a2a"
        strokeWidth={4}
        strokeLinecap="round"
      />
      <path d="M12 30 L48 30" stroke="#8a4a2a" strokeWidth={3} />
    </svg>
  );
}
