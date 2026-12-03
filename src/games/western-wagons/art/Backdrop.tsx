import { memo, type ReactNode } from 'react';
import { mix, shade, tint } from '../../../art/style';
import type { Region, StopId } from '../content/stops';
import { landmarkArt } from './Landmarks';

/*
 * The land along the trail, painted (gradients and soft shapes, no outlines), 1280×800, one look
 * per region, in three lights (`light`: midday, a warm afternoon, a cool morning) so each stretch
 * of the trail looks a little different. The far layer stands still and can show the next
 * landmark rising on the horizon (`ahead`); the hills and the ground are drawn to repeat every
 * 1280 units and scroll left while the wagon rolls (`.ww-rolling` on a parent, `ww.css`).
 * No filters: haze is a sky-colored veil, glow a radial gradient.
 */

export type Light = 'day' | 'gold' | 'morning';

interface Paint {
  sky: [string, string];
  /** The horizon line (top of the ground). */
  horizon: number;
  far: ReactNode;
  /** Drawn twice, at x and x + 1280. */
  mid: (dx: number) => ReactNode;
  ground: [string, string];
  /** Small things along the ground, drawn twice. */
  near: (dx: number) => ReactNode;
  /** How many clouds, and the sun's place. */
  clouds: number;
  sun: [number, number];
}

/** A repeatable pseudo-random number in 0..1 for (i, seed). */
const rnd = (i: number, seed = 0) => {
  const v = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

/* ---- the sky ---- */

const LIGHTS: Record<
  Light,
  { top: (c: string) => string; low: (c: string) => string; sun: string }
> = {
  day: { top: (c) => c, low: (c) => c, sun: '#fff8dc' },
  gold: {
    top: (c) => mix(c, '#7aa6d8', 0.25),
    low: (c) => mix(c, '#ffd79a', 0.55),
    sun: '#ffe2a0',
  },
  morning: {
    top: (c) => mix(c, '#a9c4e8', 0.3),
    low: (c) => mix(c, '#f6d6d8', 0.45),
    sun: '#fff4e8',
  },
};

function Cloud({ x, y, s, tone }: { x: number; y: number; s: number; tone: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={8} rx={92} ry={20} fill={shade(tone, 0.12)} />
      <ellipse cx={-44} cy={-6} rx={40} ry={26} fill={tone} />
      <ellipse cx={4} cy={-22} rx={50} ry={38} fill={tone} />
      <ellipse cx={52} cy={-4} rx={38} ry={26} fill={tone} />
      <ellipse cx={-6} cy={-36} rx={26} ry={16} fill="#ffffff" opacity={0.55} />
      <path d="M-86 12 C-40 24 40 24 88 10 L88 16 C40 30 -40 30 -86 18Z" fill={shade(tone, 0.2)} />
    </g>
  );
}

const sky = (p: Paint, light: Light, id: string) => {
  const L = LIGHTS[light];
  const n = p.clouds;
  return (
    <>
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={L.top(p.sky[0])} />
          <stop offset="0.75" stopColor={L.low(p.sky[1])} />
        </linearGradient>
        <radialGradient id={`${id}-sun`}>
          <stop offset="0" stopColor={L.sun} stopOpacity={0.95} />
          <stop offset="0.25" stopColor={L.sun} stopOpacity={0.5} />
          <stop offset="1" stopColor={L.sun} stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect width={1280} height={800} fill={`url(#${id}-sky)`} />
      <circle cx={p.sun[0]} cy={p.sun[1]} r={190} fill={`url(#${id}-sun)`} />
      <circle cx={p.sun[0]} cy={p.sun[1]} r={34} fill={L.sun} />
      {/* high, thin streaks */}
      <path
        d="M120 210 C300 200 420 206 560 198 M700 70 C820 64 900 70 1010 62"
        stroke="#ffffff"
        strokeWidth={6}
        strokeLinecap="round"
        opacity={0.35}
      />
      {Array.from({ length: n }, (_, i) => (
        <Cloud
          key={i}
          x={80 + (((i * 1280) / n + rnd(i, 4) * 160) % 1180)}
          y={90 + rnd(i, 7) * 150}
          s={0.6 + rnd(i, 9) * 0.6}
          tone={light === 'gold' ? '#fff1d8' : light === 'morning' ? '#fbf0f2' : '#fffdf6'}
        />
      ))}
      {/* a few birds far off */}
      {[0, 1, 2].map((i) => (
        <path
          key={i}
          d={`M${760 + i * 26} ${250 + rnd(i, 2) * 30} q7 -7 14 0 q7 -7 14 0`}
          stroke="#4a4a5a"
          strokeWidth={2.4}
          fill="none"
          strokeLinecap="round"
          opacity={0.6}
        />
      ))}
    </>
  );
};

/* ---- land shapes ---- */

/** A rolling ridge line across one 1280 tile, with a lighter top band. */
const ridge = (y: number, amp: number, seed: number, color: string, dx = 0, light = 0.12) => {
  const pts: string[] = [];
  for (let i = 0; i <= 32; i++) {
    const x = dx + i * 40;
    const h =
      amp *
      (0.55 * Math.sin((i / 32) * Math.PI * 2 * 2 + seed) +
        0.3 * Math.sin((i / 32) * Math.PI * 2 * 5 + seed * 2));
    pts.push(`${x} ${(y - h).toFixed(1)}`);
  }
  const top = `M${pts.join(' L')}`;
  return (
    <g>
      <path d={`${top} L${dx + 1280} 800 L${dx} 800Z`} fill={color} />
      <path
        d={`${top}`}
        stroke={tint(color, 0.45)}
        strokeWidth={5}
        fill="none"
        opacity={light * 4}
      />
    </g>
  );
};

/** A mountain range: each peak lit on the left, in shadow on the right, snow on top if given. */
const range = (y: number, peaks: [number, number][], color: string, snow?: string) => (
  <g>
    <path
      d={`M0 ${y} ${peaks.map(([x, h]) => `L${x - 120} ${y - h * 0.32} L${x - 40} ${y - h * 0.8} L${x} ${y - h} L${x + 60} ${y - h * 0.7} L${x + 140} ${y - h * 0.28}`).join(' ')} L1280 ${y} L1280 800 L0 800Z`}
      fill={color}
    />
    {peaks.map(([x, h]) => (
      <path
        key={`s${x}`}
        d={`M${x} ${y - h} L${x + 60} ${y - h * 0.7} L${x + 140} ${y - h * 0.28} L${x + 150} ${y} L${x + 20} ${y} L${x + 10} ${y - h * 0.5}Z`}
        fill={shade(color, 0.22)}
      />
    ))}
    {peaks.map(([x, h]) => (
      <path
        key={`g${x}`}
        d={`M${x - 40} ${y - h * 0.8} L${x - 70} ${y - h * 0.45} M${x + 30} ${y - h * 0.85} L${x + 50} ${y - h * 0.4}`}
        stroke={shade(color, 0.3)}
        strokeWidth={4}
        strokeLinecap="round"
      />
    ))}
    {snow &&
      peaks.map(([x, h]) => (
        <g key={`w${x}`}>
          <path
            d={`M${x - 40} ${y - h * 0.8} L${x} ${y - h} L${x + 60} ${y - h * 0.7} L${x + 36} ${y - h * 0.76} L${x + 22} ${y - h * 0.7} L${x + 4} ${y - h * 0.8} L${x - 14} ${y - h * 0.74}Z`}
            fill={snow}
          />
          <path
            d={`M${x} ${y - h} L${x + 60} ${y - h * 0.7} L${x + 36} ${y - h * 0.76} L${x + 22} ${y - h * 0.7} L${x + 8} ${y - h * 0.86}Z`}
            fill={shade(snow, 0.15)}
          />
        </g>
      ))}
  </g>
);

/** Flat-topped bluffs in bands of clay and sandstone, lit from the left. */
const bluffs = (y: number, list: [number, number, number][], color: string) => (
  <g>
    {list.map(([x, w, h], i) => (
      <g key={i}>
        <path
          d={`M${x} ${y} L${x + w * 0.12} ${y - h * 0.6} L${x + w * 0.2} ${y - h} L${x + w * 0.8} ${y - h} L${x + w * 0.88} ${y - h * 0.6} L${x + w} ${y}Z`}
          fill={color}
        />
        <path
          d={`M${x + w * 0.62} ${y - h} L${x + w * 0.8} ${y - h} L${x + w * 0.88} ${y - h * 0.6} L${x + w} ${y} L${x + w * 0.7} ${y}Z`}
          fill={shade(color, 0.2)}
        />
        <path
          d={`M${x + w * 0.12} ${y - h * 0.6} L${x + w * 0.88} ${y - h * 0.6} M${x + w * 0.17} ${y - h * 0.82} L${x + w * 0.83} ${y - h * 0.82}`}
          stroke={tint(color, 0.35)}
          strokeWidth={4}
        />
        <path
          d={`M${x + w * 0.2} ${y - h} L${x + w * 0.8} ${y - h}`}
          stroke={shade(color, 0.3)}
          strokeWidth={5}
        />
      </g>
    ))}
  </g>
);

const cottonwood = (x: number, y: number, s: number, color: string, key: string | number) => (
  <g key={key} transform={`translate(${x} ${y}) scale(${s})`}>
    <path
      d="M-5 0 L-3 -46 L-14 -66 M-3 -46 L8 -70 M2 -40 L3 0Z"
      stroke="#5a4630"
      strokeWidth={8}
      strokeLinecap="round"
      fill="none"
    />
    <ellipse cx={-22} cy={-72} rx={34} ry={26} fill={shade(color, 0.12)} />
    <ellipse cx={18} cy={-76} rx={36} ry={28} fill={color} />
    <ellipse cx={-2} cy={-98} rx={34} ry={26} fill={color} />
    <ellipse cx={-10} cy={-106} rx={18} ry={12} fill={tint(color, 0.3)} />
    <ellipse cx={-30} cy={-80} rx={12} ry={9} fill={tint(color, 0.25)} />
    <ellipse cx={26} cy={-62} rx={20} ry={10} fill={shade(color, 0.2)} />
  </g>
);

const pine = (x: number, y: number, h: number, color: string, key: string | number) => {
  const w = h * 0.34;
  const tiers = [0, 0.28, 0.52];
  return (
    <g key={key}>
      <rect x={x - h * 0.03} y={y - h * 0.12} width={h * 0.06} height={h * 0.12} fill="#4a3428" />
      {tiers.map((t, i) => {
        const base = y - h * 0.1 - h * t;
        const tw = w * (1 - t * 0.9);
        const top = base - h * 0.5;
        return (
          <g key={i}>
            <path
              d={`M${x - tw} ${base} L${x} ${top} L${x + tw} ${base} Q${x} ${base - h * 0.06} ${x - tw} ${base}Z`}
              fill={color}
            />
            <path
              d={`M${x} ${top} L${x + tw} ${base} Q${x + tw * 0.5} ${base - h * 0.04} ${x} ${base - h * 0.05}Z`}
              fill={shade(color, 0.25)}
            />
          </g>
        );
      })}
    </g>
  );
};

const pines = (y: number, color: string, dx: number, n: number, h: number, seed = 0) =>
  Array.from({ length: n }, (_, i) =>
    pine(
      dx + ((i + rnd(i, seed) * 0.8) * 1280) / n,
      y + rnd(i, seed + 1) * 18,
      h * (0.7 + rnd(i, seed + 2) * 0.5),
      color,
      i,
    ),
  );

/** Sagebrush: a gray-green clump with pale tips and a dark base. */
const sage = (y: number, color: string, dx: number, n = 10, seed = 3) =>
  Array.from({ length: n }, (_, i) => {
    const x = dx + rnd(i, seed) * 1280;
    const yy = y + rnd(i, seed + 1) * 100;
    const r = 12 + rnd(i, seed + 2) * 14;
    return (
      <g key={i}>
        <ellipse cx={x} cy={yy + r * 0.4} rx={r * 1.5} ry={r * 0.35} fill="#000" opacity={0.12} />
        <ellipse cx={x - r * 0.6} cy={yy} rx={r * 0.8} ry={r * 0.6} fill={shade(color, 0.15)} />
        <ellipse cx={x + r * 0.5} cy={yy - r * 0.05} rx={r * 0.85} ry={r * 0.62} fill={color} />
        <ellipse cx={x} cy={yy - r * 0.35} rx={r * 0.8} ry={r * 0.55} fill={color} />
        <ellipse
          cx={x - r * 0.2}
          cy={yy - r * 0.6}
          rx={r * 0.4}
          ry={r * 0.22}
          fill={tint(color, 0.4)}
        />
        <path
          d={`M${x - r * 0.3} ${yy + r * 0.3} l-3 6 M${x + r * 0.3} ${yy + r * 0.3} l3 6`}
          stroke="#6a5a44"
          strokeWidth={3}
        />
      </g>
    );
  });

const grass = (y: number, color: string, dx: number, n = 18, seed = 1) =>
  Array.from({ length: n }, (_, i) => {
    const x = dx + rnd(i, seed) * 1280;
    const yy = y + rnd(i, seed + 1) * 110;
    const s = 0.8 + rnd(i, seed + 2) * 0.7;
    return (
      <path
        key={i}
        d={`M${x} ${yy} q-4 -10 -10 -${16 * s} M${x} ${yy} q1 -12 -1 -${22 * s} M${x} ${yy} q4 -9 10 -${15 * s} M${x + 4} ${yy} q3 -8 9 -${11 * s}`}
        stroke={color}
        strokeWidth={3}
        strokeLinecap="round"
        fill="none"
      />
    );
  });

/** Little wildflowers in clusters. */
const flowers = (y: number, colors: string[], dx: number, n = 14, seed = 5) =>
  Array.from({ length: n }, (_, i) => {
    const x = dx + rnd(i, seed) * 1280;
    const yy = y + rnd(i, seed + 1) * 100;
    const c = colors[i % colors.length]!;
    return (
      <g key={i}>
        <path
          d={`M${x} ${yy} l0 -12 M${x + 9} ${yy + 2} l0 -10`}
          stroke="#4f7a34"
          strokeWidth={2}
        />
        <circle cx={x} cy={yy - 13} r={4.5} fill={c} />
        <circle cx={x + 9} cy={yy - 9} r={3.5} fill={c} />
        <circle cx={x - 7} cy={yy - 6} r={3} fill={tint(c, 0.3)} />
      </g>
    );
  });

/** Rocks with a lit top and a shadow. */
const rocks = (y: number, color: string, dx: number, n = 6, seed = 9) =>
  Array.from({ length: n }, (_, i) => {
    const x = dx + rnd(i, seed) * 1280;
    const yy = y + rnd(i, seed + 1) * 90;
    const r = 10 + rnd(i, seed + 2) * 18;
    return (
      <g key={i}>
        <ellipse cx={x + 4} cy={yy + 2} rx={r * 1.2} ry={r * 0.3} fill="#000" opacity={0.15} />
        <path
          d={`M${x - r} ${yy} L${x - r * 0.7} ${yy - r * 0.7} L${x + r * 0.2} ${yy - r * 0.9} L${x + r} ${yy - r * 0.3} L${x + r * 0.9} ${yy}Z`}
          fill={color}
        />
        <path
          d={`M${x - r * 0.7} ${yy - r * 0.7} L${x + r * 0.2} ${yy - r * 0.9} L${x + r * 0.3} ${yy - r * 0.5} L${x - r * 0.5} ${yy - r * 0.4}Z`}
          fill={tint(color, 0.35)}
        />
        <path
          d={`M${x + r * 0.3} ${yy - r * 0.5} L${x + r} ${yy - r * 0.3} L${x + r * 0.9} ${yy} L${x + r * 0.2} ${yy}Z`}
          fill={shade(color, 0.2)}
        />
      </g>
    );
  });

/** A river band with banks and light on the water. */
const river = (y: number, h: number, color: string, dx: number, bank: string) => (
  <g>
    <path
      d={`M${dx} ${y - 4} C${dx + 320} ${y - 10} ${dx + 900} ${y + 4} ${dx + 1280} ${y - 4} L${dx + 1280} ${y + h + 6} L${dx} ${y + h + 6}Z`}
      fill={bank}
    />
    <path
      d={`M${dx} ${y} C${dx + 320} ${y - 6} ${dx + 900} ${y + 8} ${dx + 1280} ${y} L${dx + 1280} ${y + h} C${dx + 900} ${y + h + 6} ${dx + 320} ${y + h - 6} ${dx} ${y + h}Z`}
      fill={color}
    />
    {[90, 330, 560, 820, 1060].map((x, i) => (
      <path
        key={x}
        d={`M${dx + x} ${y + h * (0.3 + (i % 2) * 0.3)} l${40 + i * 6} 0`}
        stroke="#ffffff"
        strokeWidth={3}
        strokeLinecap="round"
        opacity={0.55}
      />
    ))}
  </g>
);

/** A far-off wagon train: tiny white bonnets, one after another. */
const farTrain = (x: number, y: number, n: number, key: string | number) => (
  <g key={key} opacity={0.85}>
    <path
      d={`M${x - 10} ${y + 2} L${x + n * 30} ${y + 2}`}
      stroke="#000"
      strokeOpacity={0.12}
      strokeWidth={4}
    />
    {Array.from({ length: n }, (_, i) => (
      <g key={i}>
        <path
          d={`M${x + i * 30} ${y} C${x + i * 30} ${y - 12} ${x + i * 30 + 18} ${y - 12} ${x + i * 30 + 18} ${y}Z`}
          fill="#f6efdc"
        />
        <rect x={x + i * 30 + 1} y={y} width={16} height={3} fill="#6a4a30" />
        <rect x={x + i * 30 + 20} y={y - 3} width={7} height={4} rx={2} fill="#6a4a30" />
      </g>
    ))}
  </g>
);

/** Buffalo grazing far away: dark humped shapes. */
const herd = (x: number, y: number, n: number, seed: number) => (
  <g>
    {Array.from({ length: n }, (_, i) => {
      const bx = x + rnd(i, seed) * 260;
      const by = y + rnd(i, seed + 1) * 22;
      const s = 0.7 + rnd(i, seed + 2) * 0.5;
      const f = rnd(i, seed + 3) > 0.5 ? 1 : -1;
      return (
        <g key={i} transform={`translate(${bx} ${by}) scale(${s * f} ${s})`}>
          <path
            d="M-10 0 L-10 -6 C-10 -10 -4 -12 2 -14 C6 -15 10 -12 11 -8 L13 -4 L12 0 L9 0 L8 -3 L-6 -3 L-7 0Z"
            fill="#4a3426"
          />
          <path d="M2 -14 C6 -15 10 -12 11 -8 L6 -8Z" fill="#6a4a36" />
        </g>
      );
    })}
  </g>
);

/** Basalt cliffs: dark rock in upright columns (the Snake River canyon). */
const basalt = (y: number, h: number, color: string, dx: number) => (
  <g>
    <path
      d={`M${dx} ${y} L${dx + 200} ${y - 10} L${dx + 260} ${y + 8} L${dx + 520} ${y - 6} L${dx + 600} ${y + 10} L${dx + 880} ${y - 12} L${dx + 960} ${y + 6} L${dx + 1280} ${y} L${dx + 1280} ${y + h} L${dx} ${y + h}Z`}
      fill={color}
    />
    <path
      d={`M${dx} ${y} L${dx + 1280} ${y} L${dx + 1280} ${y + 10} L${dx} ${y + 10}Z`}
      fill={tint(color, 0.25)}
      opacity={0.6}
    />
    {Array.from({ length: 40 }, (_, i) => (
      <path
        key={i}
        d={`M${dx + i * 32 + 10} ${y + 12} l${rnd(i, 3) * 4 - 2} ${h - 20}`}
        stroke={shade(color, 0.25)}
        strokeWidth={3}
      />
    ))}
  </g>
);

/* ---- the regions ---- */

const PAINT: Record<Region, Paint> = {
  prairie: {
    sky: ['#7fbfee', '#e8f4f4'],
    horizon: 430,
    clouds: 4,
    sun: [1060, 120],
    far: (
      <>
        {ridge(440, 26, 1, '#b4cf96')}
        {ridge(452, 18, 3, '#a2c584')}
        {[120, 260, 980].map((x, i) => cottonwood(x, 452, 0.4, '#7aa266', i))}
      </>
    ),
    mid: (dx) => (
      <>
        {ridge(474, 30, 2, '#8fbb6a', dx)}
        {[180, 240, 640, 1010, 1080].map((x, i) =>
          cottonwood(dx + x, 476 + (i % 2) * 6, 0.85 + (i % 3) * 0.15, '#5f8f4a', i),
        )}
        {flowers(490, ['#f4d24a', '#9a7ad8'], dx, 10, 2)}
      </>
    ),
    ground: ['#86b45e', '#6d9a48'],
    near: (dx) => (
      <>
        {grass(560, '#4f7a34', dx, 26)}
        {flowers(590, ['#f4d24a', '#e0646a', '#9a7ad8', '#ffffff'], dx, 18, 7)}
        {rocks(700, '#9a9488', dx, 3, 4)}
      </>
    ),
  },
  platte: {
    sky: ['#8ec6ea', '#f2efe0'],
    horizon: 440,
    clouds: 3,
    sun: [220, 120],
    far: (
      <>
        {ridge(446, 16, 4, '#dccaa2')}
        {bluffs(
          452,
          [
            [60, 260, 40],
            [880, 220, 32],
          ],
          '#d4c09a',
        )}
        {herd(420, 440, 14, 3)}
        {river(452, 18, '#9cc2d4', 0, '#e2d8b8')}
      </>
    ),
    mid: (dx) => (
      <>
        {ridge(482, 20, 5, '#cdb67e', dx)}
        {farTrain(dx + 640, 478, 5, 'ft')}
        {[90, 470, 1150].map((x, i) => cottonwood(dx + x, 484, 0.7, '#7f9a52', i))}
      </>
    ),
    ground: ['#c8b67a', '#b09c5e'],
    near: (dx) => (
      <>
        {grass(560, '#8a7a44', dx, 22, 2)}
        {flowers(600, ['#f4d24a', '#f0a03a'], dx, 10, 3)}
        {rocks(690, '#a89a80', dx, 4, 2)}
      </>
    ),
  },
  plains: {
    sky: ['#97cbee', '#f4ecdc'],
    horizon: 450,
    clouds: 3,
    sun: [980, 110],
    far: (
      <>
        {range(
          452,
          [
            [220, 70],
            [560, 110],
            [900, 80],
            [1170, 60],
          ],
          '#a9a9c4',
        )}
        {bluffs(
          458,
          [
            [300, 180, 34],
            [1000, 160, 28],
          ],
          '#c8b08c',
        )}
      </>
    ),
    mid: (dx) => (
      <>
        {ridge(484, 26, 6, '#c4b48c', dx)}
        {herd(dx + 760, 470, 8, 7)}
        {sage(500, '#9aa684', dx, 8, 1)}
      </>
    ),
    ground: ['#cdbb8e', '#b5a274'],
    near: (dx) => (
      <>
        {sage(560, '#8f9e78', dx, 12)}
        {rocks(600, '#a49a8a', dx, 5, 3)}
        {flowers(640, ['#e0646a', '#f4d24a'], dx, 6, 8)}
      </>
    ),
  },
  mountains: {
    sky: ['#76b6ea', '#eaf2f4'],
    horizon: 460,
    clouds: 3,
    sun: [260, 110],
    far: (
      <>
        {range(
          460,
          [
            [140, 230],
            [420, 290],
            [700, 240],
            [1000, 300],
            [1220, 220],
          ],
          '#8a90b6',
          '#f6f6fa',
        )}
        <rect x={0} y={330} width={1280} height={140} fill="#eaf2f4" opacity={0.22} />
        {range(
          468,
          [
            [300, 120],
            [820, 140],
            [1160, 110],
          ],
          '#8f9a9a',
        )}
      </>
    ),
    mid: (dx) => (
      <>
        {ridge(494, 36, 7, '#9aa883', dx)}
        {pines(506, '#4f6a4a', dx, 10, 100, 2)}
      </>
    ),
    ground: ['#b9b08a', '#a09670'],
    near: (dx) => (
      <>
        {sage(570, '#8a9a76', dx, 10, 5)}
        {rocks(610, '#9a948e', dx, 6, 6)}
        {flowers(620, ['#7a6ad8', '#f4d24a'], dx, 8, 2)}
      </>
    ),
  },
  snake: {
    sky: ['#90c8ee', '#f6ecd8'],
    horizon: 440,
    clouds: 2,
    sun: [1100, 120],
    far: (
      <>
        {range(
          420,
          [
            [260, 70],
            [700, 50],
            [1080, 90],
          ],
          '#b8b2c8',
        )}
        {bluffs(
          430,
          [
            [0, 420, 40],
            [520, 300, 26],
            [900, 380, 44],
          ],
          '#b89a78',
        )}
        <path d="M0 428 L1280 426 L1280 470 L0 470Z" fill="#c2a882" />
        {sage(440, '#a4a888', 0, 18, 11)}
      </>
    ),
    mid: (dx) => (
      <>
        {basalt(456, 42, '#6a5048', dx)}
        {river(496, 18, '#5fa2c2', dx, '#5a4a40')}
        {[300, 820].map((x, i) => cottonwood(dx + x, 520, 0.55, '#7a9a56', i))}
      </>
    ),
    ground: ['#cdb88e', '#b49e72'],
    near: (dx) => (
      <>
        {sage(560, '#9aa07a', dx, 12, 7)}
        {rocks(620, '#6a5a52', dx, 7, 1)}
        {flowers(640, ['#f4d24a'], dx, 5, 3)}
      </>
    ),
  },
  blue: {
    sky: ['#7cb6e2', '#e6f0f0'],
    horizon: 450,
    clouds: 5,
    sun: [300, 100],
    far: (
      <>
        {range(
          450,
          [
            [220, 170],
            [560, 210],
            [900, 180],
            [1200, 200],
          ],
          '#6a7aa8',
        )}
        {pines(452, '#526e86', 0, 26, 60, 4)}
        <rect x={0} y={380} width={1280} height={90} fill="#e6f0f0" opacity={0.25} />
      </>
    ),
    mid: (dx) => (
      <>
        {ridge(484, 56, 8, '#4e7a5a', dx)}
        {pines(500, '#2f5a42', dx, 18, 160, 1)}
      </>
    ),
    ground: ['#7a8a5a', '#66744a'],
    near: (dx) => (
      <>
        {grass(580, '#4a5a34', dx, 14, 6)}
        {flowers(620, ['#7a6ad8', '#ffffff'], dx, 8, 4)}
        {pines(800, '#24483a', dx, 4, 280, 3)}
      </>
    ),
  },
  columbia: {
    sky: ['#90c0e2', '#eef2ee'],
    horizon: 450,
    clouds: 4,
    sun: [200, 120],
    far: (
      <>
        {/* Mount Hood */}
        {range(452, [[1080, 220]], '#9aa4c4', '#fafafe')}
        <path d="M0 420 L360 376 L560 440 L560 470 L0 470Z" fill="#6a6a7a" />
        <path d="M360 376 L560 440 L560 470 L420 470Z" fill="#585866" />
      </>
    ),
    mid: (dx) => (
      <>
        {river(470, 38, '#5b9ab8', dx, '#6a7a5a')}
        {pines(470, '#3f6a52', dx, 12, 90, 4)}
      </>
    ),
    ground: ['#7ea05e', '#688a4c'],
    near: (dx) => (
      <>
        {grass(570, '#4a6a3a', dx, 18, 4)}
        {flowers(610, ['#e0646a', '#7a6ad8', '#f4d24a'], dx, 12, 6)}
        {rocks(690, '#7a7a76', dx, 3, 5)}
      </>
    ),
  },
};

interface Props {
  region: Region;
  /** The light: changes with each stretch of the trail. */
  light?: Light;
  /** The next stop, drawn small on the horizon while the wagon rolls toward it. */
  ahead?: StopId;
  /** How close it is, 0 (just seen) to 1 (almost there). */
  near?: number;
}

function BackdropArt({ region, light = 'day', ahead, near = 0 }: Props) {
  const p = PAINT[region];
  const id = `ww-${region}-${light}`;
  const groundId = `ww-ground-${region}`;
  const far = ahead ? landmarkArt(ahead) : null;
  const s = 0.2 + 0.3 * near;
  return (
    <div className="ww-backdrop" aria-hidden>
      <svg className="ww-layer" viewBox="0 0 1280 800" preserveAspectRatio="none">
        {sky(p, light, id)}
        {p.far}
        {far && (
          <g
            transform={`translate(${1060 - 150 * near} ${p.horizon + 6}) scale(${s}) translate(-820 -476)`}
            opacity={0.55 + 0.4 * near}
          >
            {far}
          </g>
        )}
        {light !== 'day' && (
          <rect
            x={0}
            y={p.horizon - 160}
            width={1280}
            height={260}
            fill={light === 'gold' ? '#ffcf8a' : '#f2d8e6'}
            opacity={0.16}
          />
        )}
      </svg>
      <div className="ww-scroll ww-scroll--mid">
        <svg viewBox="0 0 2560 800" width={2560} height={800}>
          {p.mid(0)}
          {p.mid(1280)}
        </svg>
      </div>
      <div className="ww-scroll ww-scroll--near">
        <svg viewBox="0 0 2560 800" width={2560} height={800}>
          <defs>
            <linearGradient id={groundId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={p.ground[0]} />
              <stop offset="1" stopColor={p.ground[1]} />
            </linearGradient>
          </defs>
          <rect x={0} y={p.horizon + 90} width={2560} height={800} fill={`url(#${groundId})`} />
          {/* the worn trail and the wheel ruts of earlier wagons */}
          <path d="M0 650 L2560 650 L2560 712 L0 712Z" fill="#000" opacity={0.06} />
          <path
            d="M0 668 L2560 668 M0 690 L2560 690"
            stroke="#000"
            strokeOpacity={0.14}
            strokeWidth={6}
          />
          <path
            d="M0 664 L2560 664 M0 686 L2560 686"
            stroke="#fff"
            strokeOpacity={0.12}
            strokeWidth={2}
          />
          {p.near(0)}
          {p.near(1280)}
        </svg>
      </div>
    </div>
  );
}

export const Backdrop = memo(BackdropArt);

/** The light for a stretch of the trail (the stop being walked toward). */
export const lightFor = (next: number): Light =>
  (['day', 'gold', 'day', 'morning'] as const)[next % 4]!;
