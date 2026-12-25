import { memo, type ReactNode } from 'react';
import { INK, ink, shade } from '../../../art/style';
import type { Piece } from '../../../board/rules';
import { faceOf } from '../logic/tiles';

/*
 * The mahjong tiles, drawn (no fonts needed for the Chinese characters: they are pen strokes).
 * Numbered tiles carry a small digit, so nobody has to read Chinese or count nine bamboos. A tile
 * is 72×88 with its thickness below and to the right.
 */

export const TILE_W = 72;
export const TILE_H = 88;
/** How far each layer is shifted up and left, and how thick a tile looks. */
export const DEPTH = 6;

const RED = '#d8402f';
const GREEN = '#2c8a4f';
const BLUE = '#2f64b8';
const INKY = '#2a2440';

/** Pen strokes in a 40×40 box: 1 to 9, ten thousand (wan), the winds and two dragons. */
const NUMBERS = [
  'M6 20H34',
  'M10 12H30 M5 29H35',
  'M9 9H31 M11 20H29 M5 32H35',
  'M6 8H34V32H6Z M16 8Q16 20 11 24 M24 8V20H30',
  'M8 7H32 M20 7L15 33 M10 19H29V33 M4 33H36',
  'M20 3V10 M5 13H35 M15 19L7 34 M25 19L33 34',
  'M5 20L35 14 M19 5V29Q19 33 24 33H34V28',
  'M16 9Q14 24 5 34 M22 7Q25 24 35 34',
  'M17 4Q17 24 5 35 M7 14H27V28Q27 34 35 33V28',
];
const WAN = 'M5 8H35 M19 8Q18 26 6 35 M18 18H30Q30 30 26 34L21 31';
const WINDS = [
  'M5 9H35 M20 3V37 M10 14H30V26H10Z M10 20H30 M19 26L6 35 M21 26L34 35',
  'M5 9H35 M20 3V13 M7 37V14H33V37 M15 17L17 21 M25 17L23 21 M12 24H28 M12 30H28 M20 24V36',
  'M5 7H35 M8 14H32V35H8Z M16 7V17Q16 22 11 24 M24 7V20H29',
  'M14 5V35 M5 16H14 M5 31L14 27 M24 5V30Q24 34 29 34H35V29 M24 19L34 12',
];
const CENTER = 'M8 12H32V25H8Z M20 4V37';
const FORTUNE =
  'M12 6L9 16H33 M20 4Q18 24 5 35 M14 22H29Q25 31 12 36 M17 25Q24 32 34 36 M27 6L32 11';

function Pen({
  d,
  color,
  x,
  y,
  scale,
  width = 4,
}: Record<'x' | 'y' | 'scale', number> & {
  d: string;
  color: string;
  width?: number;
}) {
  return (
    <path
      d={d}
      transform={`translate(${x} ${y}) scale(${scale})`}
      fill="none"
      stroke={color}
      strokeWidth={width}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
}

/** Rows of marks per number, top to bottom: how dots and bamboos are laid out. */
const ROWS = [
  [1],
  [1, 1],
  [1, 1, 1],
  [2, 2],
  [2, 1, 2],
  [2, 2, 2],
  [2, 3, 2],
  [3, 2, 3],
  [3, 3, 3],
];

/** The middle of each mark, in the space under the digit. */
function marks(n: number): { x: number; y: number }[] {
  const rows = ROWS[n - 1]!;
  return rows.flatMap((count, r) =>
    Array.from({ length: count }, (_, i) => ({
      x: 38 + (i - (count - 1) / 2) * (count === 3 ? 18 : 24),
      y: 48 + (r - (rows.length - 1) / 2) * 25,
    })),
  );
}

const DOT_COLORS = [RED, BLUE, GREEN];

function Dots({ n }: { n: number }) {
  if (n === 1)
    return (
      <>
        <circle cx={38} cy={48} r={22} fill={RED} {...ink(2.4)} />
        <circle cx={38} cy={48} r={14} fill="#fff3d8" />
        <circle cx={38} cy={48} r={8} fill={GREEN} />
      </>
    );
  return marks(n).map(({ x, y }, i) => (
    <g key={i}>
      <circle cx={x} cy={y} r={n < 4 ? 10.5 : 8.6} fill={DOT_COLORS[i % 3]} {...ink(1.8)} />
      <circle cx={x} cy={y} r={3} fill="#fff3d8" />
    </g>
  ));
}

function Bamboo({ n }: { n: number }) {
  return marks(n).map(({ x, y }, i) => {
    const color = i === 0 && n % 2 === 1 ? RED : GREEN;
    return (
      <g key={i}>
        <rect x={x - 4.5} y={y - 11} width={9} height={22} rx={4} fill={color} {...ink(1.8)} />
        <path d={`M${x - 4} ${y} h8`} stroke={INK} strokeWidth={1.8} />
        <path
          d={`M${x - 1.5} ${y - 7} v4 M${x - 1.5} ${y + 3} v4`}
          stroke="#c8f0b0"
          strokeWidth={2}
        />
      </g>
    );
  });
}

const PETALS = [
  { color: '#f28ab2', count: 5, r: 9 },
  { color: '#a878e0', count: 6, r: 8 },
  { color: '#f2b32c', count: 9, r: 7 },
  { color: '#5a9ee8', count: 4, r: 11 },
];

function Flower({ n }: { n: number }) {
  const { color, count, r } = PETALS[n - 1]!;
  return (
    <>
      <path d="M36 50 Q35 66 32 76 M35 66 Q46 60 50 66 Q44 72 35 68" fill={GREEN} {...ink(2)} />
      {Array.from({ length: count }, (_, i) => {
        const a = (i / count) * Math.PI * 2 - Math.PI / 2;
        return (
          <circle
            key={i}
            cx={36 + Math.cos(a) * 12}
            cy={36 + Math.sin(a) * 12}
            r={r}
            fill={color}
            {...ink(1.8)}
          />
        );
      })}
      <circle cx={36} cy={36} r={7} fill="#fff3d8" {...ink(1.8)} />
    </>
  );
}

/** Spring's sprout, summer's sun, autumn's leaf, winter's snowflake. */
const SEASONS: readonly ReactNode[] = [
  <g key="spring">
    <path d="M36 72 Q35 54 36 42" fill="none" {...ink(4)} />
    <path d="M36 46 Q14 44 13 24 Q34 24 36 46 Z" fill="#6cc04a" {...ink(2.2)} />
    <path d="M36 42 Q36 20 58 20 Q58 40 36 42 Z" fill="#8bd860" {...ink(2.2)} />
  </g>,
  <g key="summer">
    {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
      <path key={a} d="M36 20 V13" transform={`rotate(${a} 36 44)`} {...ink(5)} stroke="#e8743b" />
    ))}
    <circle cx={36} cy={44} r={17} fill="#ffc53d" {...ink(2.2)} />
  </g>,
  <g key="autumn">
    <path d="M36 58 V76" fill="none" {...ink(4)} />
    <path
      d="M36 16 L43 28 L56 26 L51 38 L60 48 L46 51 L36 62 L26 51 L12 48 L21 38 L16 26 L29 28 Z"
      fill="#e8743b"
      {...ink(2.2)}
    />
    <path d="M36 26 V58 M36 46 L47 37 M36 46 L25 37" fill="none" {...ink(1.8)} />
  </g>,
  <g key="winter" fill="none" stroke="#3a8ad8" strokeWidth={4} strokeLinecap="round">
    {[0, 60, 120].map((a) => (
      <path
        key={a}
        d="M36 18 V70 M29 24 L36 31 L43 24 M29 64 L36 57 L43 64"
        transform={`rotate(${a} 36 44)`}
      />
    ))}
  </g>,
];

const Frame = ({ color }: { color: string }) => (
  <rect x={5} y={5} width={62} height={78} rx={8} fill="none" stroke={color} strokeWidth={3} />
);
const Digit = ({ children, color }: { children: ReactNode; color: string }) => (
  <text x={7} y={22} fontSize={19} fontFamily="var(--font-display)" fill={color}>
    {children}
  </text>
);

function Face({ face }: { face: number }) {
  const { suit, n } = faceOf(face);
  switch (suit) {
    case 'dot':
      return (
        <>
          <Digit color={BLUE}>{n}</Digit>
          <Dots n={n} />
        </>
      );
    case 'bamboo':
      return (
        <>
          <Digit color={GREEN}>{n}</Digit>
          <Bamboo n={n} />
        </>
      );
    case 'character':
      return (
        <>
          <Digit color={RED}>{n}</Digit>
          <Pen d={NUMBERS[n - 1]!} color={INKY} x={22} y={8} scale={0.86} />
          <Pen d={WAN} color={RED} x={20} y={46} scale={0.88} />
        </>
      );
    case 'wind':
      return (
        <>
          <Digit color={BLUE}>{'ESWN'[n - 1]}</Digit>
          <Pen d={WINDS[n - 1]!} color={BLUE} x={13} y={26} scale={1.25} width={3.6} />
        </>
      );
    case 'dragon':
      if (n === 1) return <Pen d={CENTER} color={RED} x={8} y={14} scale={1.4} width={4.4} />;
      if (n === 2) return <Pen d={FORTUNE} color={GREEN} x={8} y={15} scale={1.4} width={3.8} />;
      return (
        <g fill="none" stroke={BLUE}>
          <rect x={14} y={16} width={44} height={56} rx={5} strokeWidth={5} />
          <rect x={23} y={25} width={26} height={38} rx={3} strokeWidth={2.5} />
        </g>
      );
    case 'flower':
      return (
        <>
          <Frame color="#f28ab2" />
          <Flower n={n} />
        </>
      );
    case 'season':
      return (
        <>
          <Frame color="#e8a92c" />
          {SEASONS[n - 1]}
        </>
      );
  }
}

/** A tile, `width` wide on its face; its thickness hangs over by `DEPTH` (scaled). */
export const MahjongTile = memo(function MahjongTile({
  face,
  width,
  shut = false,
}: {
  face: number;
  width: number;
  /** Can't be taken yet: drawn in shade. */
  shut?: boolean;
}) {
  const w = TILE_W + DEPTH;
  const h = TILE_H + DEPTH;
  const k = width / TILE_W;
  return (
    <svg width={w * k} height={h * k} viewBox={`0 0 ${w} ${h}`} aria-hidden>
      <rect x={DEPTH} y={DEPTH} width={71} height={87} rx={11} fill="#2c7a5c" {...ink(2)} />
      <rect x={3} y={3} width={71} height={87} rx={11} fill={shade('#fff3d8', 0.2)} />
      <rect x={1} y={1} width={70} height={86} rx={11} fill="#fffaec" {...ink(2.4)} />
      <Face face={face} />
      {shut && <rect x={0} y={0} width={72} height={88} rx={11} fill="#3a2c58" opacity={0.3} />}
    </svg>
  );
});

/** The two sides' crests: the red dragon and the green one. */
export function CrestTile({ piece, size }: { piece: Piece; size: number }) {
  const width = size * 0.74;
  return (
    <span
      style={{
        display: 'inline-flex',
        width: size,
        height: size,
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      <MahjongTile face={31 + piece.side} width={width} />
    </span>
  );
}
