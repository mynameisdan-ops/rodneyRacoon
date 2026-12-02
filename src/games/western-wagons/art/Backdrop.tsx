import { memo, type ReactNode } from 'react';
import type { Region } from '../content/stops';

/*
 * The land along the trail, painted (gradients and soft shapes, no outlines), 1280×800, one look
 * per region. The far layer stands still; the hills and the ground are drawn to repeat every
 * 1280 units and scroll left while the wagon rolls (`.ww-rolling` on a parent, `ww.css`).
 */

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
}

const hills = (y: number, amp: number, n: number, color: string, dx: number, phase = 0) => {
  let d = `M${dx} 800 L${dx} ${y}`;
  const step = 1280 / n;
  for (let i = 0; i < n; i++) {
    const x0 = dx + i * step;
    const h = amp * (0.6 + 0.4 * Math.sin(i * 2.3 + phase));
    d += ` C${x0 + step * 0.3} ${y - h} ${x0 + step * 0.7} ${y - h} ${x0 + step} ${y}`;
  }
  d += ` L${dx + 1280} 800Z`;
  return <path d={d} fill={color} />;
};

const range = (y: number, peaks: [number, number][], color: string, snow?: string) => (
  <g>
    <path
      d={`M0 ${y} ${peaks.map(([x, h]) => `L${x - 90} ${y - h * 0.35} L${x} ${y - h} L${x + 110} ${y - h * 0.3}`).join(' ')} L1280 ${y} L1280 800 L0 800Z`}
      fill={color}
    />
    {snow &&
      peaks.map(([x, h]) => (
        <path
          key={x}
          d={`M${x - 30} ${y - h + 34} L${x} ${y - h} L${x + 34} ${y - h + 38} L${x + 12} ${y - h + 30} L${x - 4} ${y - h + 42}Z`}
          fill={snow}
        />
      ))}
  </g>
);

const grass = (y: number, color: string, dx: number, n = 18, seed = 1) =>
  Array.from({ length: n }, (_, i) => {
    const x = dx + ((i * 137 + seed * 53) % 1280);
    const yy = y + ((i * 41 + seed * 17) % 110);
    return (
      <path
        key={i}
        d={`M${x} ${yy} l-6 -14 M${x} ${yy} l0 -18 M${x} ${yy} l7 -13`}
        stroke={color}
        strokeWidth={3}
        strokeLinecap="round"
      />
    );
  });

const sage = (y: number, color: string, dx: number, n = 10, seed = 3) =>
  Array.from({ length: n }, (_, i) => {
    const x = dx + ((i * 211 + seed * 71) % 1280);
    const yy = y + ((i * 59 + seed * 13) % 100);
    const r = 14 + ((i * 7) % 12);
    return <ellipse key={i} cx={x} cy={yy} rx={r * 1.4} ry={r * 0.8} fill={color} />;
  });

const pines = (y: number, color: string, dx: number, n: number, h: number, seed = 0) =>
  Array.from({ length: n }, (_, i) => {
    const x = dx + ((i * (1280 / n) + seed * 37) % 1280);
    const hh = h * (0.7 + ((i * 37 + seed) % 10) / 22);
    return (
      <path
        key={i}
        d={`M${x - hh * 0.3} ${y} L${x} ${y - hh} L${x + hh * 0.3} ${y}Z`}
        fill={color}
      />
    );
  });

const cottonwoods = (y: number, color: string, dx: number) =>
  [180, 640, 1010].map((x, i) => (
    <g key={i}>
      <rect x={dx + x - 4} y={y - 40} width={8} height={40} fill="#5a4630" />
      <ellipse cx={dx + x} cy={y - 60} rx={46} ry={34} fill={color} />
      <ellipse cx={dx + x + 20} cy={y - 72} rx={26} ry={20} fill="#ffffff" opacity={0.08} />
    </g>
  ));

const clouds = (
  <g opacity={0.9}>
    {[
      [180, 120, 1],
      [620, 80, 0.8],
      [1040, 150, 1.1],
    ].map(([x, y, s], i) => (
      <g key={i} transform={`translate(${x} ${y}) scale(${s})`} fill="#fffaf0">
        <ellipse cx={0} cy={0} rx={70} ry={22} />
        <ellipse cx={-30} cy={-14} rx={36} ry={24} />
        <ellipse cx={22} cy={-20} rx={40} ry={30} />
      </g>
    ))}
  </g>
);

const PAINT: Record<Region, Paint> = {
  prairie: {
    sky: ['#8ec8ef', '#e8f4f4'],
    horizon: 430,
    far: hills(440, 40, 5, '#a8c98a', 0),
    mid: (dx) => (
      <>
        {hills(470, 36, 4, '#8fbb6a', dx, 1)}
        {cottonwoods(470, '#5f8f4a', dx)}
      </>
    ),
    ground: ['#86b45e', '#6d9a48'],
    near: (dx) => grass(560, '#4f7a34', dx, 22),
  },
  platte: {
    sky: ['#9ccdea', '#f2efe0'],
    horizon: 440,
    far: (
      <>
        {hills(450, 26, 6, '#d6c39a', 0)}
        <path
          d="M0 452 C300 446 700 458 1280 450 L1280 470 C800 476 300 466 0 472Z"
          fill="#9cc2d4"
        />
      </>
    ),
    mid: (dx) => hills(480, 22, 5, '#c9b27a', dx, 2),
    ground: ['#c8b67a', '#b09c5e'],
    near: (dx) => grass(560, '#8a7a44', dx, 16, 2),
  },
  plains: {
    sky: ['#a7d2ee', '#f4ecdc'],
    horizon: 450,
    far: range(
      450,
      [
        [200, 70],
        [520, 50],
        [860, 80],
        [1150, 60],
      ],
      '#a9a9c4',
    ),
    mid: (dx) => hills(480, 30, 4, '#c4b48c', dx, 3),
    ground: ['#cdbb8e', '#b5a274'],
    near: (dx) => sage(560, '#8f9e78', dx, 12),
  },
  mountains: {
    sky: ['#86c0ea', '#eaf2f4'],
    horizon: 460,
    far: range(
      460,
      [
        [160, 210],
        [470, 260],
        [800, 190],
        [1110, 240],
      ],
      '#8a8fb2',
      '#f6f6fa',
    ),
    mid: (dx) => (
      <>
        {hills(490, 40, 4, '#9aa883', dx, 4)}
        {pines(500, '#4f6a4a', dx, 9, 90, 2)}
      </>
    ),
    ground: ['#b9b08a', '#a09670'],
    near: (dx) => sage(570, '#8a9a76', dx, 10, 5),
  },
  snake: {
    sky: ['#9fd0ee', '#f6ecd8'],
    horizon: 440,
    far: (
      <>
        <path d="M0 400 L1280 410 L1280 470 L0 470Z" fill="#b59a76" />
        <path d="M0 400 L1280 410 L1280 420 L0 412Z" fill="#8a6a52" />
      </>
    ),
    mid: (dx) => (
      <>
        <path
          d={`M${dx} 800 L${dx} 470 L${dx + 160} 460 L${dx + 200} 480 L${dx + 420} 470 L${dx + 470} 452 L${dx + 700} 462 L${dx + 760} 482 L${dx + 980} 470 L${dx + 1040} 458 L${dx + 1280} 470 L${dx + 1280} 800Z`}
          fill="#7a5a48"
        />
        <path
          d={`M${dx} 480 C${dx + 300} 492 ${dx + 700} 486 ${dx + 1280} 494 L${dx + 1280} 504 C${dx + 700} 498 ${dx + 300} 504 ${dx} 494Z`}
          fill="#6aa8c4"
        />
      </>
    ),
    ground: ['#cdb88e', '#b49e72'],
    near: (dx) => sage(560, '#9aa07a', dx, 12, 7),
  },
  blue: {
    sky: ['#8cc0e6', '#e6f0f0'],
    horizon: 450,
    far: range(
      450,
      [
        [220, 150],
        [560, 190],
        [900, 160],
        [1200, 180],
      ],
      '#6a7aa8',
    ),
    mid: (dx) => (
      <>
        {hills(480, 60, 3, '#4e7a5a', dx, 5)}
        {pines(500, '#2f5a42', dx, 16, 150, 1)}
      </>
    ),
    ground: ['#7a8a5a', '#66744a'],
    near: (dx) => pines(800, '#24483a', dx, 5, 260, 3),
  },
  columbia: {
    sky: ['#9ec8e4', '#eef2ee'],
    horizon: 450,
    far: (
      <>
        <path d="M980 450 L1080 250 L1180 450Z" fill="#9aa4c4" />
        <path d="M1050 310 L1080 250 L1112 316 L1094 306 L1080 322 L1066 306Z" fill="#fafafe" />
        <path d="M0 420 L360 380 L560 440 L0 460Z" fill="#6a6a7a" />
      </>
    ),
    mid: (dx) => (
      <>
        <path
          d={`M${dx} 470 C${dx + 400} 462 ${dx + 900} 478 ${dx + 1280} 470 L${dx + 1280} 510 C${dx + 900} 516 ${dx + 400} 504 ${dx} 512Z`}
          fill="#5b9ab8"
        />
        {pines(470, '#3f6a52', dx, 12, 80, 4)}
      </>
    ),
    ground: ['#7ea05e', '#688a4c'],
    near: (dx) => grass(570, '#4a6a3a', dx, 16, 4),
  },
};

function BackdropArt({ region }: { region: Region }) {
  const p = PAINT[region];
  const gid = `ww-sky-${region}`;
  const groundId = `ww-ground-${region}`;
  return (
    <div className="ww-backdrop" aria-hidden>
      <svg className="ww-layer" viewBox="0 0 1280 800" preserveAspectRatio="none">
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={p.sky[0]} />
            <stop offset="1" stopColor={p.sky[1]} />
          </linearGradient>
          <linearGradient id={groundId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={p.ground[0]} />
            <stop offset="1" stopColor={p.ground[1]} />
          </linearGradient>
        </defs>
        <rect width={1280} height={800} fill={`url(#${gid})`} />
        {clouds}
        {p.far}
      </svg>
      <div className="ww-scroll ww-scroll--mid">
        <svg viewBox="0 0 2560 800" width={2560} height={800}>
          {p.mid(0)}
          {p.mid(1280)}
        </svg>
      </div>
      <div className="ww-scroll ww-scroll--near">
        <svg viewBox="0 0 2560 800" width={2560} height={800}>
          <rect x={0} y={p.horizon + 90} width={2560} height={800} fill={`url(#${groundId})`} />
          {/* the wheel ruts of earlier wagons */}
          <path
            d="M0 668 L2560 668 M0 690 L2560 690"
            stroke="#000"
            strokeOpacity={0.12}
            strokeWidth={6}
          />
          {p.near(0)}
          {p.near(1280)}
        </svg>
      </div>
    </div>
  );
}

export const Backdrop = memo(BackdropArt);
