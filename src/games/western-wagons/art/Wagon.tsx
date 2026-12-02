import { memo } from 'react';
import { INK, shade, tint } from '../../../art/style';

/*
 * The covered wagon and its oxen, side view facing right, in the suite's cartoon style: bold ink
 * on the silhouette, thin lines inside, one flat shadow shape per part. 640×260 view, wheels on
 * the ground line y = 250. Wheels turn and oxen plod by CSS (`.ww-rolling` on a parent).
 */

const WOOD = '#9a5f34';
const CANVAS = '#f4ead2';
const IRON = '#3a3440';
const OUT = 3.2;
const IN = 1.6;

function Wheel({ x, r }: { x: number; r: number }) {
  const spokes = Array.from({ length: 12 }, (_, i) => (i * Math.PI) / 6);
  return (
    <g transform={`translate(${x} ${250 - r})`}>
      <g className="ww-wheel">
        <circle r={r} fill="none" stroke={INK} strokeWidth={OUT + 7} />
        <circle r={r} fill="none" stroke={IRON} strokeWidth={7} />
        <circle r={r - 6} fill="none" stroke={WOOD} strokeWidth={6} />
        {spokes.map((a) => (
          <line
            key={a}
            x1={0}
            y1={0}
            x2={Math.cos(a) * (r - 8)}
            y2={Math.sin(a) * (r - 8)}
            stroke={shade(WOOD, 0.15)}
            strokeWidth={4}
          />
        ))}
        <circle r={9} fill={shade(WOOD, 0.3)} stroke={INK} strokeWidth={IN} />
      </g>
    </g>
  );
}

/** One ox, facing right, feet on y = 250, centered at x. `far` draws the one behind, darker. */
export function Ox({
  x,
  far = false,
  color = '#b07a4a',
}: {
  x: number;
  far?: boolean;
  color?: string;
}) {
  const c = far ? shade(color, 0.3) : color;
  const dark = shade(c, 0.35);
  return (
    <g transform={`translate(${x} 0)`} className={far ? 'ww-ox ww-ox--far' : 'ww-ox'}>
      {/* legs */}
      <g className="ww-ox__legs-b">
        <rect
          x={-44}
          y={196}
          width={13}
          height={54}
          rx={5}
          fill={dark}
          stroke={INK}
          strokeWidth={IN}
        />
        <rect
          x={26}
          y={196}
          width={13}
          height={54}
          rx={5}
          fill={dark}
          stroke={INK}
          strokeWidth={IN}
        />
      </g>
      <g className="ww-ox__legs-a">
        <rect
          x={-30}
          y={196}
          width={14}
          height={54}
          rx={5}
          fill={c}
          stroke={INK}
          strokeWidth={IN}
        />
        <rect x={40} y={196} width={14} height={54} rx={5} fill={c} stroke={INK} strokeWidth={IN} />
      </g>
      {/* body */}
      <path
        d="M-58 168 C-62 140 -40 128 -6 130 L40 132 C62 134 72 150 70 176 C68 200 52 210 30 210 L-36 210 C-54 208 -58 192 -58 168Z"
        fill={c}
        stroke={INK}
        strokeWidth={OUT}
      />
      <path d="M-56 182 C-40 206 30 212 66 188 L66 196 C40 214 -40 214 -56 196Z" fill={dark} />
      {/* a pale patch */}
      <path
        d="M-20 140 C-4 136 10 146 6 160 C0 172 -22 168 -26 156 C-28 148 -26 142 -20 140Z"
        fill={tint(c, 0.55)}
      />
      {/* tail */}
      <path
        d="M-58 150 C-72 160 -70 186 -66 196"
        fill="none"
        stroke={INK}
        strokeWidth={OUT}
        strokeLinecap="round"
      />
      {/* head */}
      <g className="ww-ox__head">
        <path
          d="M62 140 C70 124 92 120 104 132 C114 142 112 162 104 172 C96 182 80 180 74 170 C66 160 58 152 62 140Z"
          fill={c}
          stroke={INK}
          strokeWidth={OUT}
        />
        <ellipse
          cx={100}
          cy={166}
          rx={13}
          ry={10}
          fill={tint(c, 0.45)}
          stroke={INK}
          strokeWidth={IN}
        />
        <circle cx={104} cy={164} r={2.2} fill={INK} />
        <circle cx={88} cy={142} r={3.4} fill={INK} />
        <circle cx={89} cy={141} r={1.1} fill="#fff" />
        {/* horns */}
        <path
          d="M76 128 C70 112 76 102 86 100 C80 110 82 120 86 126Z"
          fill="#f2e6c8"
          stroke={INK}
          strokeWidth={IN}
        />
        <path
          d="M94 126 C100 112 110 108 118 110 C110 114 104 120 102 130Z"
          fill="#f2e6c8"
          stroke={INK}
          strokeWidth={IN}
        />
        <path
          d="M66 136 C58 132 54 138 58 144 C62 146 66 144 66 140Z"
          fill={dark}
          stroke={INK}
          strokeWidth={IN}
        />
      </g>
      {/* the yoke */}
      {!far && (
        <path d="M54 126 L80 124 L82 134 L56 138Z" fill={WOOD} stroke={INK} strokeWidth={IN} />
      )}
    </g>
  );
}

interface Props {
  /** Number of oxen (drawn as pairs: one near, one behind). */
  oxen: number;
  /** Rendered width in px. */
  width?: number;
}

function WagonArt({ oxen, width = 640 }: Props) {
  const pairs = Math.max(1, Math.min(3, Math.ceil(oxen / 2)));
  const OX_STEP = 150;
  const firstOx = 380;
  const viewW = firstOx + (pairs - 1) * OX_STEP + 140;
  return (
    <svg
      className="ww-wagon"
      viewBox={`0 0 ${viewW} 260`}
      width={(width * viewW) / 640}
      height={(width * 260) / 640}
      aria-hidden
    >
      <ellipse cx={viewW / 2} cy={252} rx={viewW / 2 - 10} ry={9} fill="#000" opacity={0.18} />
      {/* the tongue and chain to the oxen */}
      <path
        d={`M250 206 L${firstOx + (pairs - 1) * OX_STEP + 60} 150`}
        stroke={INK}
        strokeWidth={OUT + 4}
        strokeLinecap="round"
      />
      <path
        d={`M250 206 L${firstOx + (pairs - 1) * OX_STEP + 60} 150`}
        stroke={WOOD}
        strokeWidth={4}
        strokeLinecap="round"
      />
      {Array.from({ length: pairs }, (_, i) => (
        <Ox key={`f${i}`} x={firstOx + i * OX_STEP + 14} far />
      ))}
      {/* the wagon box */}
      <path d="M20 150 L262 150 L254 214 L28 214Z" fill={WOOD} stroke={INK} strokeWidth={OUT} />
      <path d="M28 196 L256 196 L254 214 L28 214Z" fill={shade(WOOD, 0.3)} />
      <path d="M24 162 L260 162" stroke={shade(WOOD, 0.35)} strokeWidth={IN} />
      <path d="M30 180 L256 180" stroke={shade(WOOD, 0.35)} strokeWidth={IN} />
      {/* the bonnet: canvas over hoops */}
      <path
        d="M6 156 C0 96 20 40 70 34 L214 34 C258 40 278 96 272 156Z"
        fill={CANVAS}
        stroke={INK}
        strokeWidth={OUT}
      />
      <path
        d="M200 38 C246 46 262 100 258 154 L272 156 C278 96 258 40 214 34Z"
        fill={shade(CANVAS, 0.18)}
      />
      <path
        d="M22 60 C40 44 60 40 80 40"
        fill="none"
        stroke={tint(CANVAS, 0.6)}
        strokeWidth={5}
        strokeLinecap="round"
      />
      {[78, 140, 202].map((x) => (
        <path
          key={x}
          d={`M${x} 36 C${x - 6} 90 ${x - 6} 120 ${x} 154`}
          fill="none"
          stroke={shade(CANVAS, 0.3)}
          strokeWidth={IN}
        />
      ))}
      {/* the front opening and the flour barrel inside */}
      <path
        d="M256 152 C266 110 254 70 228 56 C246 90 250 124 244 152Z"
        fill="#4a3428"
        stroke={INK}
        strokeWidth={IN}
      />
      {/* the seat board (hides the driver's legs) */}
      <path
        d="M232 142 L282 138 L284 152 L234 156Z"
        fill={tint(WOOD, 0.2)}
        stroke={INK}
        strokeWidth={IN}
      />
      <path d="M262 152 L276 196" stroke={INK} strokeWidth={OUT} strokeLinecap="round" />
      {/* a bucket and a spare wheel on the side */}
      <path d="M40 214 L44 236 L62 236 L66 214Z" fill="#8a8a96" stroke={INK} strokeWidth={IN} />
      <Wheel x={62} r={46} />
      <Wheel x={214} r={38} />
      {Array.from({ length: pairs }, (_, i) => (
        <Ox key={`n${i}`} x={firstOx + i * OX_STEP} />
      ))}
    </svg>
  );
}

export const Wagon = memo(WagonArt);
