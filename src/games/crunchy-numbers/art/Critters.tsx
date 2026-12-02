import { memo } from 'react';
import { ink, shade, tint } from '../../../art/style';
import type { CritterKind } from '../logic/play';

/*
 * The four picnic critters, in the same lined, cel-shaded style as Rodney. Silly, never scary:
 * round shapes, big eyes, no teeth. Each faces right in a 100×100 view with its feet at y≈92;
 * the board flips them to face where they're going.
 */

const OUT = 3;
const IN = 1.5;

function Eye({ x, y, r = 6 }: { x: number; y: number; r?: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill="#fff" {...ink(IN)} />
      <circle cx={x + 1.5} cy={y + 0.5} r={r * 0.55} fill="#1d1a24" />
      <circle cx={x + 2.6} cy={y - 1.5} r={r * 0.22} fill="#fff" />
    </g>
  );
}

/** Pip the Crow: a round blue-black bird who hops straight across. */
function Crow() {
  const c = '#3a3f66';
  return (
    <g>
      <path d="M20 58 L4 50 L8 64 L22 68Z" fill={shade(c, 0.2)} {...ink(OUT)} />
      <ellipse cx={46} cy={60} rx={28} ry={24} fill={c} {...ink(OUT)} />
      <path d="M58 40 C70 46 74 58 70 70 C66 80 54 84 44 84 C60 76 66 60 58 40Z" fill={shade(c)} />
      <path d="M30 60 C36 54 48 54 54 64 C46 72 36 72 30 60Z" fill={shade(c, 0.4)} {...ink(IN)} />
      <circle cx={66} cy={36} r={18} fill={c} {...ink(OUT)} />
      <path
        d="M56 22 q6 -4 12 -2"
        fill="none"
        stroke={tint(c, 0.5)}
        strokeWidth={2.5}
        strokeLinecap="round"
      />
      <path d="M58 20 l-2 -10 l6 6 l2 -8 l3 10" fill={c} {...ink(IN)} />
      <Eye x={70} y={33} />
      <path d="M82 38 L98 42 L82 47Z" fill="#f2b33d" {...ink(IN + 0.5)} />
      <path
        d="M40 84 l-4 8 m4 -8 l0 8 m0 -8 l4 8 M54 84 l-4 8 m4 -8 l0 8 m0 -8 l4 8"
        stroke="#f2b33d"
        strokeWidth={3}
        strokeLinecap="round"
      />
    </g>
  );
}

/** Bramble the Badger: a gray loaf with a white stripe, who walks toward Rodney. */
function Badger() {
  const c = '#7d7a86';
  return (
    <g>
      <ellipse cx={30} cy={88} rx={8} ry={5} fill="#3a3640" {...ink(OUT)} />
      <ellipse cx={58} cy={88} rx={8} ry={5} fill="#3a3640" {...ink(OUT)} />
      <path
        d="M8 66 C8 46 26 40 46 42 C66 44 76 54 76 68 C76 84 62 88 42 88 C22 88 8 84 8 66Z"
        fill={c}
        {...ink(OUT)}
      />
      <path d="M60 46 C72 52 76 60 76 68 C76 82 64 88 48 88 C64 80 68 64 60 46Z" fill={shade(c)} />
      <path d="M10 62 l-6 -2" stroke="#3a3640" strokeWidth={5} strokeLinecap="round" />
      <path
        d="M62 52 C66 36 80 30 90 38 C98 46 98 58 90 64 C82 68 70 66 62 60Z"
        fill="#f4efe6"
        {...ink(OUT)}
      />
      <path d="M66 42 C72 36 80 36 84 40 C86 50 84 58 80 64 C76 54 72 48 66 42Z" fill="#2f2c35" />
      <path d="M86 42 C90 46 92 52 90 60 C88 56 88 50 86 42Z" fill="#2f2c35" />
      <circle cx={70} cy={38} r={5} fill="#2f2c35" {...ink(IN)} />
      <Eye x={80} y={49} r={4.5} />
      <ellipse cx={96} cy={56} rx={4} ry={3} fill="#1d1a24" />
      <path
        d="M84 62 q4 3 8 0"
        fill="none"
        stroke="#1d1a24"
        strokeWidth={IN}
        strokeLinecap="round"
      />
    </g>
  );
}

/** Whiff the Skunk: wanders about, leaving the odd stink cloud. */
function Skunk() {
  const c = '#2e2a3a';
  return (
    <g>
      <path
        d="M22 76 C2 66 2 30 20 16 C30 10 38 18 34 28 C28 42 34 58 40 70Z"
        fill={c}
        {...ink(OUT)}
      />
      <path d="M20 20 C30 16 34 22 30 30 C24 44 30 60 36 68 C24 58 18 40 20 20Z" fill="#f4efe6" />
      <ellipse cx={38} cy={88} rx={7} ry={4.5} fill={c} {...ink(OUT)} />
      <ellipse cx={62} cy={88} rx={7} ry={4.5} fill={c} {...ink(OUT)} />
      <ellipse cx={50} cy={72} rx={24} ry={17} fill={c} {...ink(OUT)} />
      <path
        d="M32 60 C44 56 60 58 70 66"
        fill="none"
        stroke="#f4efe6"
        strokeWidth={6}
        strokeLinecap="round"
      />
      <circle cx={74} cy={56} r={16} fill={c} {...ink(OUT)} />
      <path
        d="M70 41 C72 48 72 54 74 60"
        fill="none"
        stroke="#f4efe6"
        strokeWidth={4}
        strokeLinecap="round"
      />
      <path d="M62 44 l-2 -10 l8 6z M80 42 l4 -9 l3 10z" fill={c} {...ink(IN)} />
      <Eye x={78} y={54} r={5} />
      <ellipse cx={90} cy={61} rx={3} ry={2.2} fill="#e8707a" {...ink(IN)} />
      <path
        d="M80 64 q4 3 8 0"
        fill="none"
        stroke="#f4efe6"
        strokeWidth={IN}
        strokeLinecap="round"
      />
    </g>
  );
}

/** Dot and the ants: a little marching line that swaps snacks around. */
function Ants() {
  const c = '#c4422e';
  const ant = (x: number, y: number, carry: boolean) => (
    <g transform={`translate(${x} ${y})`} key={x}>
      <path
        d="M-8 6 l-4 6 M0 7 l0 7 M8 6 l4 6"
        stroke="#2a1a1a"
        strokeWidth={2.2}
        strokeLinecap="round"
      />
      <ellipse cx={-9} cy={2} rx={7} ry={6} fill={c} {...ink(IN + 0.5)} />
      <ellipse cx={1} cy={2} rx={5} ry={4.5} fill={c} {...ink(IN + 0.5)} />
      <circle cx={10} cy={-1} r={6} fill={c} {...ink(IN + 0.5)} />
      <path
        d="M12 -6 q4 -8 8 -8 M10 -7 q0 -8 4 -10"
        fill="none"
        stroke="#2a1a1a"
        strokeWidth={1.8}
        strokeLinecap="round"
      />
      <circle cx={12} cy={-2} r={2} fill="#fff" />
      <circle cx={12.6} cy={-1.8} r={1.1} fill="#1d1a24" />
      {carry && (
        <rect
          x={-2}
          y={-16}
          width={14}
          height={11}
          rx={3}
          fill="#e7b764"
          {...ink(IN)}
          transform="rotate(-12)"
        />
      )}
    </g>
  );
  return (
    <g>
      {ant(18, 80, false)}
      {ant(50, 70, true)}
      {ant(80, 82, false)}
    </g>
  );
}

const ART: Record<CritterKind, () => React.JSX.Element> = {
  crow: Crow,
  badger: Badger,
  skunk: Skunk,
  ants: Ants,
};

function CritterArt({
  kind,
  size = 100,
  facing = 'right',
}: {
  kind: CritterKind;
  size?: number;
  facing?: 'left' | 'right';
}) {
  const Art = ART[kind];
  return (
    <svg
      className={`critter critter--${kind}`}
      viewBox="0 0 100 100"
      width={size}
      height={size}
      overflow="visible"
      aria-hidden
    >
      <ellipse cx={50} cy={94} rx={32} ry={4.5} fill="#000" opacity={0.2} />
      <g
        className="critter__body"
        transform={facing === 'left' ? 'scale(-1 1) translate(-100 0)' : undefined}
      >
        <Art />
      </g>
    </svg>
  );
}

export const Critter = memo(CritterArt);
