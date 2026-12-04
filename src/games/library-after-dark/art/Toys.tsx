import { memo, useId, type ReactNode } from 'react';
import { INK, shade, tint } from '../../../art/style';
import { KEY_FILL, TOYS, type Carry, type KeyColor, type Paint, type ToyId } from '../content/toys';

/**
 * The Clockwork Critters: wind-up tin toys in a 160×200 view, feet at (80, 194), facing right.
 * In the dark halls (`dark`) a toy is a shadow with glowing eyes: its key, what it carries and
 * its paint only show in a photo.
 */
export interface ToyLookProps {
  id: ToyId;
  key?: KeyColor;
  carry?: Carry;
  paint?: Paint;
}

const SIL = '#2b2542';
const SIL_LINE = '#5c5384';
const GLOW = '#ffe27a';
const BRASS = '#e6b84a';

interface Props {
  toy: ToyId;
  keyColor?: KeyColor;
  carry?: Carry;
  paint?: Paint;
  dark?: boolean;
  size?: number;
  facing?: 'left' | 'right';
  className?: string;
}

/** Where each toy's body is (for its paint) and where its key and hand are. */
const FRAME: Record<
  ToyId,
  { key: [number, number]; hand: [number, number]; eyes: [number, number][] }
> = {
  tumbler: {
    key: [40, 100],
    hand: [118, 104],
    eyes: [
      [74, 48],
      [92, 48],
    ],
  },
  springer: {
    key: [30, 112],
    hand: [124, 118],
    eyes: [
      [62, 70],
      [100, 70],
    ],
  },
  whirly: {
    key: [38, 118],
    hand: [118, 124],
    eyes: [
      [68, 92],
      [94, 92],
    ],
  },
  wheely: { key: [28, 128], hand: [128, 140], eyes: [[132, 104]] },
  waddles: {
    key: [40, 116],
    hand: [120, 122],
    eyes: [
      [76, 64],
      [94, 64],
    ],
  },
};

function Body({ toy, fill, line }: { toy: ToyId; fill: string; line: string }) {
  const s = { stroke: line, strokeWidth: 4, strokeLinejoin: 'round' as const };
  switch (toy) {
    case 'tumbler':
      return (
        <>
          <ellipse cx={80} cy={102} rx={36} ry={40} fill={fill} {...s} />
          <circle cx={58} cy={30} r={11} fill={fill} {...s} />
          <circle cx={102} cy={30} r={11} fill={fill} {...s} />
          <circle cx={80} cy={52} r={28} fill={fill} {...s} />
        </>
      );
    case 'springer':
      return (
        <>
          <ellipse cx={80} cy={112} rx={50} ry={36} fill={fill} {...s} />
          <circle cx={62} cy={72} r={16} fill={fill} {...s} />
          <circle cx={100} cy={72} r={16} fill={fill} {...s} />
        </>
      );
    case 'whirly':
      return (
        <>
          <path d="M80 44 C126 44 124 160 80 160 C36 160 34 44 80 44Z" fill={fill} {...s} />
          <path d="M48 62 L54 40 L66 54Z M112 62 L106 40 L94 54Z" fill={fill} {...s} />
        </>
      );
    case 'wheely':
      return (
        <>
          <path d="M26 150 C20 110 70 96 110 104 C140 110 152 128 140 150Z" fill={fill} {...s} />
          <circle cx={116} cy={84} r={20} fill={fill} {...s} />
          <circle cx={130} cy={110} r={22} fill={fill} {...s} />
        </>
      );
    case 'waddles':
      return (
        <>
          <path
            d="M80 34 C120 34 124 110 116 150 C110 176 50 176 44 150 C36 110 40 34 80 34Z"
            fill={fill}
            {...s}
          />
        </>
      );
  }
}

/** What each toy moves on, under its body. */
function Base({ toy, dark }: { toy: ToyId; dark: boolean }) {
  const line = dark ? SIL_LINE : INK;
  const c = (x: string) => (dark ? SIL : x);
  switch (toy) {
    case 'tumbler':
      return (
        <g>
          <circle cx={80} cy={162} r={32} fill={c('#e04a4a')} stroke={line} strokeWidth={4} />
          {!dark && (
            <path
              d="M50 152 Q80 140 110 152 M50 172 Q80 184 110 172"
              stroke="#fff6e0"
              strokeWidth={7}
              fill="none"
            />
          )}
        </g>
      );
    case 'springer':
      return (
        <path
          d="M80 146 L58 154 L102 162 L58 170 L102 178 L58 186 L80 194"
          fill="none"
          stroke={dark ? SIL_LINE : '#a8a8b8'}
          strokeWidth={6}
          strokeLinejoin="round"
        />
      );
    case 'whirly':
      return (
        <g stroke={line} strokeWidth={3}>
          <path d="M68 160 L64 176 M92 160 L96 176" />
          <path d="M80 44 L80 24" strokeWidth={4} />
          <path
            className="lad-prop"
            d="M80 24 C60 14 36 18 34 24 C36 30 60 34 80 24 C100 14 124 18 126 24 C124 30 100 34 80 24Z"
            fill={c(BRASS)}
          />
        </g>
      );
    case 'wheely':
      return (
        <g>
          {[52, 116].map((x) => (
            <g key={x}>
              <circle cx={x} cy={172} r={20} fill={c('#3a3a48')} stroke={line} strokeWidth={4} />
              <circle cx={x} cy={172} r={7} fill={c(BRASS)} stroke={line} strokeWidth={2} />
            </g>
          ))}
          <path
            d="M26 144 C8 140 6 120 18 116"
            fill="none"
            stroke={line}
            strokeWidth={4}
            strokeLinecap="round"
          />
        </g>
      );
    case 'waddles':
      return (
        <path
          d="M56 170 L44 186 L74 186Z M104 170 L116 186 L86 186Z"
          fill={c('#f09a30')}
          stroke={line}
          strokeWidth={3}
          strokeLinejoin="round"
        />
      );
  }
}

function PaintOn({ paint, clip, color }: { paint: Paint; clip: string; color: string }) {
  let marks: ReactNode;
  if (paint === 'stripes')
    marks = [40, 64, 88, 112, 136, 160].map((y) => (
      <rect key={y} x={0} y={y} width={160} height={10} fill={color} />
    ));
  else if (paint === 'spots')
    marks = [
      [56, 96],
      [92, 84],
      [76, 124],
      [110, 120],
      [48, 136],
      [96, 150],
      [70, 60],
      [120, 96],
    ].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={8} fill={color} />);
  else
    marks = [
      [58, 98],
      [98, 90],
      [80, 128],
      [112, 132],
      [50, 140],
      [76, 64],
    ].map(([x, y]) => <Star key={`${x}-${y}`} x={x!} y={y!} r={10} fill={color} />);
  return <g clipPath={`url(#${clip})`}>{marks}</g>;
}

export function Star({
  x,
  y,
  r,
  fill,
  stroke,
}: {
  x: number;
  y: number;
  r: number;
  fill: string;
  stroke?: string;
}) {
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = (Math.PI / 5) * i - Math.PI / 2;
    const rr = i % 2 ? r * 0.45 : r;
    return `${(x + Math.cos(a) * rr).toFixed(1)},${(y + Math.sin(a) * rr).toFixed(1)}`;
  }).join(' ');
  return (
    <polygon
      points={pts}
      fill={fill}
      stroke={stroke}
      strokeWidth={stroke ? 2 : 0}
      strokeLinejoin="round"
    />
  );
}

/** The wind-up key on the toy's back. */
export function WindKey({
  x,
  y,
  color,
  line = INK,
  size = 1,
}: {
  x: number;
  y: number;
  color: string;
  line?: string;
  size?: number;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`} className="lad-key">
      <path d="M0 0 L-14 0" stroke={line} strokeWidth={6} strokeLinecap="round" />
      <path
        d="M-14 0 C-22 -22 -40 -20 -36 -4 C-34 4 -22 4 -14 0 C-22 -4 -34 -4 -36 4 C-40 20 -22 22 -14 0Z"
        fill={color}
        stroke={line}
        strokeWidth={3}
        strokeLinejoin="round"
      />
    </g>
  );
}

/** What a toy carries: a drum, a flag or a horn, held at (0, 0). */
export function CarryItem({
  carry,
  dark = false,
  size = 1,
}: {
  carry: Carry;
  dark?: boolean;
  size?: number;
}) {
  const line = dark ? SIL_LINE : INK;
  const c = (x: string) => (dark ? SIL : x);
  if (carry === 'drum')
    return (
      <g transform={`scale(${size})`}>
        <rect
          x={-6}
          y={-8}
          width={40}
          height={30}
          rx={4}
          fill={c('#d8443c')}
          stroke={line}
          strokeWidth={3}
        />
        <ellipse cx={14} cy={-8} rx={20} ry={6} fill={c('#f4ecd8')} stroke={line} strokeWidth={3} />
        {!dark && <path d="M-4 0 L14 20 L32 0" stroke="#f2c23a" strokeWidth={3} fill="none" />}
        <path d="M20 -14 L36 -34" stroke={line} strokeWidth={4} strokeLinecap="round" />
      </g>
    );
  if (carry === 'flag')
    return (
      <g transform={`scale(${size})`}>
        <path d="M4 30 L4 -62" stroke={line} strokeWidth={4} strokeLinecap="round" />
        <path
          className="lad-flag"
          d="M4 -62 L44 -50 L4 -36Z"
          fill={c('#3cb46a')}
          stroke={line}
          strokeWidth={3}
          strokeLinejoin="round"
        />
      </g>
    );
  return (
    <g transform={`scale(${size})`}>
      <path
        d="M-4 -2 L22 -6 L44 -22 L44 18 L22 2 L-4 4Z"
        fill={c(BRASS)}
        stroke={line}
        strokeWidth={3}
        strokeLinejoin="round"
      />
      {!dark && <path d="M24 -2 L40 -12" stroke={tint(BRASS, 0.6)} strokeWidth={3} />}
    </g>
  );
}

function ToyArt({
  toy,
  keyColor = 'gold',
  carry,
  paint,
  dark = false,
  size = 160,
  facing = 'right',
  className,
}: Props) {
  const id = useId().replace(/:/g, '');
  const info = TOYS[toy];
  const f = FRAME[toy];
  const fill = dark ? SIL : info.tin;
  const line = dark ? SIL_LINE : INK;
  const clip = `lad-toy-${id}`;
  return (
    <svg
      viewBox="0 0 160 200"
      width={size * 0.8}
      height={size}
      className={['lad-toy', `lad-toy--${toy}`, className].filter(Boolean).join(' ')}
      aria-hidden
      style={{ overflow: 'visible' }}
    >
      <g transform={facing === 'left' ? 'translate(160 0) scale(-1 1)' : undefined}>
        <defs>
          <clipPath id={clip}>
            <Body toy={toy} fill="#000" line="none" />
          </clipPath>
        </defs>
        <ellipse cx={80} cy={196} rx={46} ry={6} fill="#000" opacity={0.25} />
        <WindKey x={f.key[0]} y={f.key[1]} color={dark ? SIL : KEY_FILL[keyColor]} line={line} />
        <Base toy={toy} dark={dark} />
        <Body toy={toy} fill={fill} line={line} />
        {!dark && paint && <PaintOn paint={paint} clip={clip} color={shade(info.tin, 0.45)} />}
        {!dark && (
          <g clipPath={`url(#${clip})`} opacity={0.35}>
            <rect x={110} y={0} width={60} height={200} fill={tint(info.tin, 0.8)} />
          </g>
        )}
        {/* Rivets and the tin seam. */}
        {!dark && (
          <g fill={tint(info.tin, 0.7)} stroke={INK} strokeWidth={1.2}>
            {toy !== 'wheely' && (
              <path d="M80 70 L80 150" stroke={shade(info.tin, 0.5)} strokeWidth={2} fill="none" />
            )}
            <circle cx={f.hand[0] - 30} cy={f.hand[1] + 14} r={3} />
            <circle cx={f.key[0] + 18} cy={f.key[1] + 18} r={3} />
          </g>
        )}
        {/* Faces: dots and a smile, or glowing eyes in the dark. */}
        {f.eyes.map(([x, y]) =>
          dark ? (
            <ellipse key={x} cx={x} cy={y} rx={7} ry={8} fill={GLOW} />
          ) : (
            <g key={x}>
              <circle cx={x} cy={y} r={8} fill="#fffdf4" stroke={INK} strokeWidth={2} />
              <circle cx={x + 2} cy={y} r={4} fill={INK} />
            </g>
          ),
        )}
        {!dark && toy === 'tumbler' && (
          <ellipse
            cx={86}
            cy={62}
            rx={9}
            ry={6}
            fill={tint(info.tin, 0.5)}
            stroke={INK}
            strokeWidth={2}
          />
        )}
        {!dark && toy === 'whirly' && (
          <path d="M76 102 L86 102 L81 112Z" fill="#f09a30" stroke={INK} strokeWidth={2} />
        )}
        {!dark && toy === 'waddles' && (
          <>
            <path
              d="M80 80 C104 80 106 150 80 160 C56 150 58 80 80 80Z"
              fill="#fffdf4"
              stroke={INK}
              strokeWidth={2}
            />
            <path d="M94 72 L110 76 L94 82Z" fill="#f09a30" stroke={INK} strokeWidth={2} />
          </>
        )}
        {!dark && toy === 'springer' && (
          <path d="M60 100 Q80 114 100 100" stroke={INK} strokeWidth={3} fill="none" />
        )}
        {!dark && toy === 'wheely' && (
          <path d="M148 112 L156 108 M148 116 L158 116" stroke={INK} strokeWidth={2} />
        )}
        {carry && !dark && (
          <g transform={`translate(${f.hand[0]} ${f.hand[1]})`}>
            <CarryItem carry={carry} dark={dark} />
          </g>
        )}
      </g>
    </svg>
  );
}

export const Toy = memo(ToyArt);
