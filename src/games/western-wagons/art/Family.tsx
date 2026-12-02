import { memo } from 'react';
import { INK, shade, tint } from '../../../art/style';

/*
 * The family walking beside the wagon: Grandma June, Uncle Abe and little cousin Tess. Simple
 * lined, cel-shaded figures facing right, feet on the bottom of a 100×170 view (like the hero's),
 * legs swinging by CSS (`.ww-walker`).
 */

export type Member = 'june' | 'abe' | 'tess';

const SKIN: Record<Member, string> = { june: '#e8b48c', abe: '#c98d62', tess: '#f0c29c' };
const OUT = 2.6;
const IN = 1.3;

function Legs({ color, short = false }: { color: string; short?: boolean }) {
  const top = short ? 128 : 118;
  return (
    <>
      <g className="ww-walker__leg ww-walker__leg--b">
        <rect
          x={46}
          y={top}
          width={11}
          height={166 - top}
          rx={4}
          fill={shade(color, 0.3)}
          stroke={INK}
          strokeWidth={IN}
        />
        <ellipse cx={55} cy={166} rx={10} ry={5} fill="#3a2a22" stroke={INK} strokeWidth={IN} />
      </g>
      <g className="ww-walker__leg ww-walker__leg--a">
        <rect
          x={42}
          y={top}
          width={12}
          height={166 - top}
          rx={4}
          fill={color}
          stroke={INK}
          strokeWidth={IN}
        />
        <ellipse cx={52} cy={166} rx={10} ry={5} fill="#4a3428" stroke={INK} strokeWidth={IN} />
      </g>
    </>
  );
}

function Face({ x, y, skin, r }: { x: number; y: number; skin: string; r: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={skin} stroke={INK} strokeWidth={OUT} />
      <path
        d={`M${x - r * 0.2} ${y + r * 0.9} A${r} ${r} 0 0 1 ${x - r} ${y}`}
        fill={shade(skin, 0.18)}
      />
      <ellipse cx={x + r * 0.35} cy={y - r * 0.05} rx={r * 0.12} ry={r * 0.17} fill={INK} />
      <path
        d={`M${x + r * 0.15} ${y + r * 0.45} q${r * 0.25} ${r * 0.18} ${r * 0.45} 0`}
        fill="none"
        stroke={INK}
        strokeWidth={IN}
        strokeLinecap="round"
      />
      <circle cx={x + r * 0.55} cy={y + r * 0.25} r={r * 0.12} fill="#e88a7a" opacity={0.6} />
    </g>
  );
}

function June() {
  const dress = '#6a7fb8';
  return (
    <>
      <Legs color="#5a4a5a" short />
      <path
        d="M34 66 C30 100 24 130 22 152 L80 152 C78 130 72 100 66 66Z"
        fill={dress}
        stroke={INK}
        strokeWidth={OUT}
      />
      <path
        d="M50 70 C52 100 56 130 58 152 L80 152 C78 130 72 100 66 66Z"
        fill={shade(dress, 0.25)}
      />
      <path d="M30 70 L70 70 L58 98 L42 98Z" fill="#c8506a" stroke={INK} strokeWidth={IN} />
      <path
        d="M40 96 C44 104 52 104 56 96 L58 150 L42 150Z"
        fill="#f4ead2"
        stroke={INK}
        strokeWidth={IN}
      />
      <g className="ww-walker__arm">
        <rect
          x={60}
          y={72}
          width={11}
          height={40}
          rx={5}
          fill="#c8506a"
          stroke={INK}
          strokeWidth={IN}
        />
        <circle cx={65} cy={114} r={6} fill={SKIN.june} stroke={INK} strokeWidth={IN} />
      </g>
      <Face x={52} y={46} skin={SKIN.june} r={17} />
      <path
        d="M36 40 C38 26 60 24 68 36 C60 30 46 32 40 44Z"
        fill="#c9c6cf"
        stroke={INK}
        strokeWidth={IN}
      />
      <circle cx={36} cy={34} r={8} fill="#c9c6cf" stroke={INK} strokeWidth={IN} />
      <circle cx={58} cy={46} r={5} fill="none" stroke={INK} strokeWidth={1.2} />
    </>
  );
}

function Abe() {
  const shirt = '#d9a640';
  return (
    <>
      <Legs color="#4a5a7a" />
      <path
        d="M32 64 C28 80 28 104 32 122 L70 122 C74 104 74 80 68 64Z"
        fill={shirt}
        stroke={INK}
        strokeWidth={OUT}
      />
      <path d="M54 64 L68 64 C74 80 74 104 70 122 L56 122Z" fill={shade(shirt, 0.22)} />
      <path d="M40 64 L44 122 M60 64 L58 122" stroke="#6a3a22" strokeWidth={4} />
      <g className="ww-walker__arm">
        <rect
          x={58}
          y={68}
          width={12}
          height={42}
          rx={5}
          fill={shirt}
          stroke={INK}
          strokeWidth={IN}
        />
        <circle cx={64} cy={112} r={6.5} fill={SKIN.abe} stroke={INK} strokeWidth={IN} />
      </g>
      <Face x={52} y={42} skin={SKIN.abe} r={18} />
      <path
        d="M40 48 C42 66 62 68 70 52 C66 58 60 60 52 58 C46 58 42 54 40 48Z"
        fill="#6a4028"
        stroke={INK}
        strokeWidth={IN}
      />
      <path
        d="M26 30 C30 24 74 24 80 30 L72 32 L32 32Z"
        fill="#7a5a3a"
        stroke={INK}
        strokeWidth={OUT}
      />
      <path d="M36 30 C36 10 70 10 70 30Z" fill="#7a5a3a" stroke={INK} strokeWidth={OUT} />
      <path d="M38 24 L68 24" stroke="#3a2a1a" strokeWidth={4} />
    </>
  );
}

function Tess() {
  const dress = '#e07a5a';
  return (
    <g transform="translate(10 40) scale(0.8)">
      <Legs color="#5a4a5a" short />
      <path
        d="M34 70 C30 100 26 120 24 140 L78 140 C76 120 72 100 66 70Z"
        fill={dress}
        stroke={INK}
        strokeWidth={OUT}
      />
      <path
        d="M52 72 C54 100 58 120 60 140 L78 140 C76 120 72 100 66 70Z"
        fill={shade(dress, 0.25)}
      />
      <path d="M36 110 L76 110" stroke={tint(dress, 0.5)} strokeWidth={4} />
      <g className="ww-walker__arm">
        <rect
          x={60}
          y={74}
          width={10}
          height={36}
          rx={5}
          fill={dress}
          stroke={INK}
          strokeWidth={IN}
        />
        <circle cx={65} cy={112} r={6} fill={SKIN.tess} stroke={INK} strokeWidth={IN} />
      </g>
      <Face x={52} y={48} skin={SKIN.tess} r={20} />
      <path
        d="M32 44 C34 22 66 18 74 40 C66 30 46 30 36 46Z"
        fill="#b8683a"
        stroke={INK}
        strokeWidth={IN}
      />
      <path
        d="M34 50 C28 62 30 74 26 82"
        fill="none"
        stroke="#b8683a"
        strokeWidth={6}
        strokeLinecap="round"
      />
      <path
        d="M30 38 C34 16 70 12 78 36 C80 42 72 44 70 38 C64 26 44 26 38 44Z"
        fill="#f4d860"
        stroke={INK}
        strokeWidth={IN}
      />
    </g>
  );
}

function FamilyMemberArt({
  who,
  size = 130,
  walking = true,
}: {
  who: Member;
  size?: number;
  walking?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 100 170"
      width={(size * 100) / 170}
      height={size}
      className={walking ? 'ww-walker ww-walker--on' : 'ww-walker'}
      aria-hidden
    >
      {who === 'june' ? <June /> : who === 'abe' ? <Abe /> : <Tess />}
    </svg>
  );
}

export const FamilyMember = memo(FamilyMemberArt);
