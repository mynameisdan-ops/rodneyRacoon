import { memo } from 'react';
import { INK, shade, tint } from '../../../art/style';

/*
 * The covered wagon and its oxen, side view facing right, in the suite's cartoon style: bold ink
 * on the silhouette, thin lines inside, one flat shadow shape per part. 640×260 view, wheels on
 * the ground line y = 250. Wheels turn and oxen plod by CSS (`.ww-rolling` on a parent).
 *
 * Details follow the farm wagons families really took west: a wooden box about 10 feet long,
 * hickory hoops under a doubled canvas cover, a water barrel and tool box strapped to the side,
 * a grease bucket hanging under the back axle, and oxen yoked in pairs with wooden bows.
 */

const WOOD = '#9a5f34';
const CANVAS = '#f4ead2';
const IRON = '#3a3440';
const OUT = 3.2;
const IN = 1.6;

function Wheel({ x, r }: { x: number; r: number }) {
  const spokes = Array.from({ length: 12 }, (_, i) => (i * Math.PI) / 6);
  const fellies = Array.from({ length: 6 }, (_, i) => (i * Math.PI) / 3 + 0.26);
  return (
    <g transform={`translate(${x} ${250 - r})`}>
      <g className="ww-wheel">
        <circle r={r} fill="none" stroke={INK} strokeWidth={OUT + 7} />
        <circle r={r} fill="none" stroke={IRON} strokeWidth={7} />
        <circle r={r - 2} fill="none" stroke="#5a5260" strokeWidth={1.5} />
        <circle r={r - 7} fill="none" stroke={WOOD} strokeWidth={7} />
        <circle r={r - 11} fill="none" stroke={shade(WOOD, 0.3)} strokeWidth={1.4} />
        {fellies.map((a) => (
          <line
            key={`f${a}`}
            x1={Math.cos(a) * (r - 11)}
            y1={Math.sin(a) * (r - 11)}
            x2={Math.cos(a) * (r - 3)}
            y2={Math.sin(a) * (r - 3)}
            stroke={shade(WOOD, 0.4)}
            strokeWidth={1.4}
          />
        ))}
        {/* the tire's bolts */}
        {fellies.map((a) => (
          <circle
            key={`b${a}`}
            cx={Math.cos(a + 0.5) * r}
            cy={Math.sin(a + 0.5) * r}
            r={1.6}
            fill="#8a8494"
          />
        ))}
        {spokes.map((a) => (
          <g key={a}>
            <line
              x1={Math.cos(a) * 10}
              y1={Math.sin(a) * 10}
              x2={Math.cos(a) * (r - 10)}
              y2={Math.sin(a) * (r - 10)}
              stroke={shade(WOOD, 0.15)}
              strokeWidth={5}
            />
            <line
              x1={Math.cos(a) * 10 - 1}
              y1={Math.sin(a) * 10 - 1}
              x2={Math.cos(a) * (r - 10) - 1}
              y2={Math.sin(a) * (r - 10) - 1}
              stroke={tint(WOOD, 0.3)}
              strokeWidth={1.4}
            />
          </g>
        ))}
        <circle r={13} fill={shade(WOOD, 0.25)} stroke={INK} strokeWidth={IN} />
        <circle r={7} fill={IRON} stroke={INK} strokeWidth={1} />
        <circle cx={-2} cy={-2} r={2.4} fill="#8a8494" />
      </g>
    </g>
  );
}

/** Coat colors for the oxen, pair by pair: red, a dun with a white face, brindle. */
const COATS = ['#b07a4a', '#c9a070', '#8a5a3a'];

/** One ox, facing right, feet on y = 250, centered at x. `far` draws the one behind, darker. */
export function Ox({
  x,
  far = false,
  color = '#b07a4a',
  blaze = false,
}: {
  x: number;
  far?: boolean;
  color?: string;
  /** A white face. */
  blaze?: boolean;
}) {
  const c = far ? shade(color, 0.3) : color;
  const dark = shade(c, 0.35);
  const pale = tint(c, 0.55);
  const hoof = '#2e2630';
  const leg = (lx: number, fill: string) => (
    <g>
      <path
        d={`M${lx} 196 L${lx + 14} 196 L${lx + 13} 226 C${lx + 13} 232 ${lx + 14} 238 ${lx + 14} 242 L${lx} 242 C${lx + 1} 236 ${lx + 2} 230 ${lx + 1} 224Z`}
        fill={fill}
        stroke={INK}
        strokeWidth={IN}
      />
      <path
        d={`M${lx - 1} 242 L${lx + 15} 242 L${lx + 16} 250 L${lx - 2} 250Z`}
        fill={hoof}
        stroke={INK}
        strokeWidth={IN}
      />
      <path d={`M${lx + 7} 243 L${lx + 7} 250`} stroke="#5a5060" strokeWidth={1.2} />
      <path d={`M${lx + 2} 224 L${lx + 12} 224`} stroke={shade(fill, 0.25)} strokeWidth={1.2} />
    </g>
  );
  return (
    <g transform={`translate(${x} 0)`} className={far ? 'ww-ox ww-ox--far' : 'ww-ox'}>
      {/* legs */}
      <g className="ww-ox__legs-b">
        {leg(-44, dark)}
        {leg(26, dark)}
      </g>
      <g className="ww-ox__legs-a">
        {leg(-30, c)}
        {leg(40, c)}
      </g>
      {/* body: a deep chest, a straight back and hip bones */}
      <path
        d="M-58 166 C-62 140 -46 128 -20 128 C-6 124 8 130 20 128 C36 126 52 128 62 136 C72 146 74 162 72 178 C70 200 56 212 34 212 L-36 212 C-54 210 -58 192 -58 166Z"
        fill={c}
        stroke={INK}
        strokeWidth={OUT}
      />
      <path d="M-56 182 C-40 206 30 214 68 186 L68 196 C40 216 -40 216 -56 196Z" fill={dark} />
      {/* the dewlap under the neck */}
      <path
        d="M56 180 C62 196 70 200 76 196 C74 186 72 178 70 172Z"
        fill={dark}
        stroke={INK}
        strokeWidth={IN}
      />
      {/* light along the back, the hip bone, ribs */}
      <path
        d="M-44 136 C-20 130 20 132 50 134"
        stroke={tint(c, 0.4)}
        strokeWidth={4}
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M-40 140 C-34 134 -26 134 -22 140"
        stroke={shade(c, 0.3)}
        strokeWidth={IN}
        fill="none"
      />
      <path
        d="M6 162 C10 172 10 182 6 190 M18 160 C22 170 22 180 18 188"
        stroke={shade(c, 0.22)}
        strokeWidth={IN}
        fill="none"
      />
      {/* a pale patch */}
      <path
        d="M-24 144 C-8 140 6 150 2 164 C-4 176 -26 172 -30 160 C-32 152 -30 146 -24 144Z"
        fill={pale}
        opacity={0.9}
      />
      {/* tail with a tuft */}
      <path
        d="M-58 148 C-70 160 -70 186 -68 200"
        fill="none"
        stroke={INK}
        strokeWidth={OUT}
        strokeLinecap="round"
      />
      <path
        d="M-68 196 C-74 204 -72 214 -66 218 C-62 212 -60 204 -64 196Z"
        fill={shade(c, 0.45)}
        stroke={INK}
        strokeWidth={IN}
      />
      {/* head */}
      <g className="ww-ox__head">
        <path
          d="M62 140 C70 124 92 120 104 132 C114 142 114 160 106 172 C98 184 80 182 74 172 C66 162 58 152 62 140Z"
          fill={c}
          stroke={INK}
          strokeWidth={OUT}
        />
        {blaze && (
          <path d="M86 126 C96 128 104 140 104 154 C98 150 92 142 86 126Z" fill="#f6efe2" />
        )}
        {/* forelock curls */}
        <path d="M82 124 q4 -6 8 0 q4 -6 8 0" stroke={shade(c, 0.4)} strokeWidth={IN} fill="none" />
        <ellipse
          cx={100}
          cy={166}
          rx={14}
          ry={11}
          fill={tint(c, 0.45)}
          stroke={INK}
          strokeWidth={IN}
        />
        <path d="M102 162 q3 2 5 0" stroke={INK} strokeWidth={1.6} fill="none" />
        <path d="M92 172 q6 4 12 0" stroke={shade(c, 0.4)} strokeWidth={1.2} fill="none" />
        <ellipse cx={88} cy={142} rx={4} ry={4.4} fill={INK} />
        <circle cx={89} cy={140.5} r={1.3} fill="#fff" />
        <path
          d="M82 136 q6 -4 12 0"
          stroke={INK}
          strokeWidth={1.4}
          fill="none"
          strokeLinecap="round"
        />
        {/* horns */}
        <path
          d="M76 128 C70 112 76 100 88 96 C82 108 82 118 86 126Z"
          fill="#f2e6c8"
          stroke={INK}
          strokeWidth={IN}
        />
        <path d="M86 98 C84 100 82 104 82 108" stroke="#c8b48e" strokeWidth={1.4} fill="none" />
        <path
          d="M94 126 C100 112 110 106 120 108 C112 112 106 120 102 130Z"
          fill="#f2e6c8"
          stroke={INK}
          strokeWidth={IN}
        />
        {/* ear */}
        <path
          d="M66 136 C56 130 50 138 56 146 C62 148 66 146 66 140Z"
          fill={dark}
          stroke={INK}
          strokeWidth={IN}
        />
        <path d="M60 138 C58 140 58 142 60 144" stroke={pale} strokeWidth={1.4} fill="none" />
      </g>
      {/* the yoke beam over the neck and the wooden bow under it */}
      {!far && (
        <g>
          <path
            d="M56 166 C54 186 72 196 84 182 L84 176 C74 188 62 182 62 166Z"
            fill={tint(WOOD, 0.15)}
            stroke={INK}
            strokeWidth={IN}
          />
          <path d="M48 124 L86 120 L88 134 L50 138Z" fill={WOOD} stroke={INK} strokeWidth={IN} />
          <path d="M50 128 L86 124" stroke={tint(WOOD, 0.35)} strokeWidth={1.6} />
          <circle cx={68} cy={130} r={3} fill={IRON} stroke={INK} strokeWidth={1} />
        </g>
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
      <path
        d={`M262 202 L${firstOx + (pairs - 1) * OX_STEP + 60} 154`}
        stroke="#4a4450"
        strokeWidth={2}
        strokeDasharray="5 3"
      />
      {Array.from({ length: pairs }, (_, i) => (
        <Ox key={`f${i}`} x={firstOx + i * OX_STEP + 14} far color={COATS[(i + 1) % 3]} />
      ))}
      {/* the running gear under the box */}
      <path d="M40 212 L250 212" stroke={INK} strokeWidth={OUT + 4} />
      <path d="M40 212 L250 212" stroke={shade(WOOD, 0.2)} strokeWidth={4} />
      {/* the grease bucket hanging from the back axle */}
      <path d="M90 214 L92 222" stroke={INK} strokeWidth={1.4} />
      <path d="M82 222 L84 240 L100 240 L102 222Z" fill="#4a3a30" stroke={INK} strokeWidth={IN} />
      <path d="M82 222 L102 222" stroke="#2a2028" strokeWidth={3} />
      {/* the wagon box: planks, iron straps, a tool box */}
      <path d="M20 150 L262 150 L254 214 L28 214Z" fill={WOOD} stroke={INK} strokeWidth={OUT} />
      <path d="M28 196 L256 196 L254 214 L28 214Z" fill={shade(WOOD, 0.3)} />
      {[162, 174, 186].map((y) => (
        <path
          key={y}
          d={`M${24 - (y - 150) * 0.05} ${y} L${261 - (y - 150) * 0.12} ${y}`}
          stroke={shade(WOOD, 0.35)}
          strokeWidth={IN}
        />
      ))}
      {/* wood grain */}
      <path
        d="M50 156 q20 -3 40 0 M140 168 q24 -3 48 0 M70 180 q18 3 36 0 M180 156 q16 -3 34 0 M200 190 q14 -2 28 0"
        stroke={tint(WOOD, 0.25)}
        strokeWidth={1.4}
        fill="none"
      />
      {[36, 104, 176, 244].map((x) => (
        <g key={x}>
          <path d={`M${x} 151 L${x - 1} 212`} stroke={IRON} strokeWidth={5} />
          <circle cx={x} cy={160} r={1.6} fill="#8a8494" />
          <circle cx={x - 0.5} cy={200} r={1.6} fill="#8a8494" />
        </g>
      ))}
      {/* the bonnet: doubled canvas over hickory hoops */}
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
      {/* folds between the hoops */}
      {[46, 109, 171].map((x) => (
        <path
          key={`fold${x}`}
          d={`M${x + 6} 38 C${x} 80 ${x + 2} 120 ${x + 8} 152 L${x + 26} 152 C${x + 22} 120 ${x + 20} 80 ${x + 24} 38Z`}
          fill={shade(CANVAS, 0.07)}
        />
      ))}
      <path
        d="M22 60 C40 44 60 40 80 40"
        fill="none"
        stroke={tint(CANVAS, 0.6)}
        strokeWidth={5}
        strokeLinecap="round"
      />
      <path
        d="M30 90 C34 70 44 56 56 50"
        fill="none"
        stroke={tint(CANVAS, 0.5)}
        strokeWidth={3}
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
      {/* tie ropes along the bottom edge, and a patch */}
      {[30, 70, 110, 150, 190, 230].map((x) => (
        <path
          key={`t${x}`}
          d={`M${x} 152 l2 10`}
          stroke="#8a6a44"
          strokeWidth={2.4}
          strokeLinecap="round"
        />
      ))}
      <path
        d="M150 70 L176 68 L178 92 L152 94Z"
        fill="#e6d4ae"
        stroke={shade(CANVAS, 0.4)}
        strokeWidth={1.2}
      />
      <path
        d="M152 70 L176 70 M152 92 L176 90"
        stroke={shade(CANVAS, 0.45)}
        strokeWidth={1}
        strokeDasharray="2 2"
      />
      {/* the puckered back opening */}
      <path
        d="M14 120 C10 100 12 80 20 64"
        fill="none"
        stroke={shade(CANVAS, 0.35)}
        strokeWidth={IN}
      />
      <path
        d="M8 130 q6 -3 10 0 q6 -3 10 0"
        fill="none"
        stroke={shade(CANVAS, 0.35)}
        strokeWidth={1.2}
      />
      {/* the front opening */}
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
      {/* a water barrel and a tool box strapped to the side */}
      <g>
        <path
          d="M120 178 C118 170 120 162 124 160 L156 160 C160 162 162 170 160 178 C162 186 160 194 156 196 L124 196 C120 194 118 186 120 178Z"
          fill="#a4723e"
          stroke={INK}
          strokeWidth={IN}
        />
        <path
          d="M138 160 C140 172 140 186 138 196 L156 196 C160 194 162 186 160 178 C162 170 160 162 156 160Z"
          fill={shade('#a4723e', 0.22)}
        />
        <path d="M121 168 L159 168 M121 188 L159 188" stroke={IRON} strokeWidth={3} />
        <path d="M128 162 L128 194" stroke={tint('#a4723e', 0.3)} strokeWidth={1.6} />
      </g>
      <g>
        <rect
          x={186}
          y={168}
          width={44}
          height={24}
          rx={2}
          fill={shade(WOOD, 0.1)}
          stroke={INK}
          strokeWidth={IN}
        />
        <path d="M186 174 L230 174" stroke={shade(WOOD, 0.4)} strokeWidth={IN} />
        <rect x={204} y={176} width={8} height={6} fill={IRON} />
      </g>
      {/* a lantern and a tin cup hanging by the seat */}
      <g>
        <path d="M244 150 L244 160" stroke={INK} strokeWidth={1.2} />
        <rect
          x={238}
          y={160}
          width={12}
          height={16}
          rx={2}
          fill="#f4d86a"
          stroke={INK}
          strokeWidth={1.4}
        />
        <path
          d="M238 164 L250 164 M238 172 L250 172 M244 160 L244 176"
          stroke={IRON}
          strokeWidth={1.2}
        />
        <path d="M236 160 L252 160 L248 156 L240 156Z" fill={IRON} />
      </g>
      {/* a bucket on the back */}
      <path d="M40 214 L44 236 L62 236 L66 214Z" fill="#8a8a96" stroke={INK} strokeWidth={IN} />
      <path d="M42 222 L64 222" stroke="#6a6a76" strokeWidth={1.4} />
      <Wheel x={62} r={46} />
      <Wheel x={214} r={38} />
      {Array.from({ length: pairs }, (_, i) => (
        <Ox key={`n${i}`} x={firstOx + i * OX_STEP} color={COATS[i % 3]} blaze={i === 1} />
      ))}
    </svg>
  );
}

export const Wagon = memo(WagonArt);
