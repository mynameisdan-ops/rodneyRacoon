import { memo, type ReactNode } from 'react';

/*
 * The five night-picnic settings behind the blanket, painted (gradients and soft shapes, no
 * outlines), 1280×800. Most of the middle is covered by the blanket, so the detail sits around
 * the edges and along the top.
 */

interface Paint {
  sky: [string, string, string];
  ground: [string, string];
  far: ReactNode;
  near: ReactNode;
}

const stars = (seed: number) =>
  Array.from({ length: 26 }, (_, i) => {
    const x = (i * 197 + seed * 61) % 1280;
    const y = 20 + ((i * 89 + seed * 37) % 210);
    return (
      <circle key={i} cx={x} cy={y} r={i % 5 === 0 ? 2.6 : 1.5} fill="#fff6d8" opacity={0.75} />
    );
  });

const moon = (x: number, y: number) => (
  <g>
    <circle cx={x} cy={y} r={70} fill="#fff3c4" opacity={0.12} />
    <circle cx={x} cy={y} r={40} fill="#fff1c0" />
    <circle cx={x + 12} cy={y - 8} r={8} fill="#efdca0" />
    <circle cx={x - 14} cy={y + 12} r={5} fill="#efdca0" />
  </g>
);

const pines = (y: number, color: string, n: number, h: number) =>
  Array.from({ length: n }, (_, i) => {
    const x = i * (1280 / (n - 1));
    const hh = h * (0.7 + ((i * 37) % 10) / 22);
    return (
      <path
        key={i}
        d={`M${x - hh * 0.32} ${y} L${x} ${y - hh} L${x + hh * 0.32} ${y}Z`}
        fill={color}
      />
    );
  });

const bulbs = (y: number, colors: string[]) => (
  <g>
    <path
      d={`M0 ${y} Q320 ${y + 50} 640 ${y} Q960 ${y + 50} 1280 ${y}`}
      fill="none"
      stroke="#2a2030"
      strokeWidth={2}
    />
    {Array.from({ length: 21 }, (_, i) => {
      const x = i * 64;
      const t = (x % 640) / 640;
      const yy = y + 50 * 2 * t * (1 - t);
      const c = colors[i % colors.length]!;
      return (
        <g key={i}>
          <circle cx={x} cy={yy + 8} r={14} fill={c} opacity={0.18} />
          <circle cx={x} cy={yy + 8} r={6} fill={c} />
        </g>
      );
    })}
  </g>
);

const PAINT: Paint[] = [
  // 1 Campsite: pines, a tent and a campfire glow.
  {
    sky: ['#0e1838', '#23305e', '#4a4a7a'],
    ground: ['#2a4a34', '#1c3426'],
    far: (
      <g>
        {stars(1)}
        {moon(1100, 110)}
        {pines(300, '#16243a', 14, 170)}
        {pines(330, '#1b2f36', 11, 120)}
      </g>
    ),
    near: (
      <g>
        <path d="M20 330 L90 210 L160 330Z" fill="#c9823c" />
        <path d="M90 210 L160 330 L110 330Z" fill="#9a5e2c" />
        <path d="M78 330 L90 280 L102 330Z" fill="#3a2618" />
        <circle cx={1190} cy={318} r={70} fill="#ffb347" opacity={0.18} />
        <path d="M1170 330 q20 -60 20 -40 q10 -30 18 0 q14 20 0 40z" fill="#ffb347" />
        <path d="M1180 330 q10 -30 12 -20 q6 -14 10 6 q4 10 -4 14z" fill="#fff0a0" />
      </g>
    ),
  },
  // 2 Backyard barbecue: a fence, string lights and a grill.
  {
    sky: ['#13163a', '#2c2b5c', '#5a4678'],
    ground: ['#35583a', '#26402a'],
    far: (
      <g>
        {stars(2)}
        {moon(160, 100)}
        <path d="M0 230 L1280 230 L1280 330 L0 330Z" fill="#5c4434" />
        {Array.from({ length: 33 }, (_, i) => (
          <path
            key={i}
            d={`M${i * 40} 330 L${i * 40} 222 L${i * 40 + 18} 210 L${i * 40 + 36} 222 L${i * 40 + 36} 330Z`}
            fill={i % 2 ? '#7a5c44' : '#6e523c'}
          />
        ))}
        {bulbs(120, ['#ffd166', '#ef476f', '#06d6a0', '#ffd166'])}
      </g>
    ),
    near: (
      <g>
        <ellipse cx={1180} cy={290} rx={60} ry={22} fill="#2a2a32" />
        <path d="M1150 300 L1140 340 M1210 300 L1220 340" stroke="#2a2a32" strokeWidth={8} />
        <path
          d="M1160 250 q8 -20 0 -40 M1190 248 q8 -20 0 -40"
          fill="none"
          stroke="#c0c0d0"
          strokeWidth={5}
          opacity={0.35}
          strokeLinecap="round"
        />
      </g>
    ),
  },
  // 3 Farmers' market: striped awnings and crates.
  {
    sky: ['#101a3a', '#2a3a6a', '#6a5a8a'],
    ground: ['#6a5040', '#4a3828'],
    far: (
      <g>
        {stars(3)}
        {moon(640, 80)}
        {[0, 330, 660, 990].map((x, i) => (
          <g key={x}>
            <path
              d={`M${x + 10} 330 L${x + 10} 200 M${x + 280} 330 L${x + 280} 200`}
              stroke="#4a3426"
              strokeWidth={10}
            />
            {Array.from({ length: 7 }, (_, j) => (
              <path
                key={j}
                d={`M${x + j * 42} 170 L${x + j * 42 + 42} 170 L${x + j * 42 + 42} 210 Q${x + j * 42 + 21} 228 ${x + j * 42} 210Z`}
                fill={j % 2 ? '#f4ead8' : ['#d84a4a', '#3a7ad8', '#e0a030', '#4aa05a'][i]}
              />
            ))}
          </g>
        ))}
      </g>
    ),
    near: (
      <g>
        {[30, 1140].map((x) => (
          <g key={x}>
            <rect x={x} y={262} width={110} height={70} fill="#8a6040" />
            <circle cx={x + 25} cy={258} r={16} fill="#e04040" />
            <circle cx={x + 55} cy={254} r={16} fill="#f0a020" />
            <circle cx={x + 85} cy={258} r={16} fill="#70c040" />
          </g>
        ))}
      </g>
    ),
  },
  // 4 Boardwalk: the sea, a big wheel and planks.
  {
    sky: ['#0c1a40', '#203a70', '#3a6090'],
    ground: ['#8a6a4a', '#6a4e36'],
    far: (
      <g>
        {stars(4)}
        {moon(980, 90)}
        <rect x={0} y={250} width={1280} height={90} fill="#1a3a6a" />
        <path
          d="M0 270 q40 -6 80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0"
          fill="none"
          stroke="#3a6aa0"
          strokeWidth={3}
        />
        <g transform="translate(200 170)">
          <circle r={120} fill="none" stroke="#e0c080" strokeWidth={6} opacity={0.8} />
          {Array.from({ length: 12 }, (_, i) => {
            const a = (i / 12) * Math.PI * 2;
            return (
              <g key={i}>
                <line
                  x1={0}
                  y1={0}
                  x2={Math.cos(a) * 120}
                  y2={Math.sin(a) * 120}
                  stroke="#e0c080"
                  strokeWidth={2}
                  opacity={0.6}
                />
                <circle
                  cx={Math.cos(a) * 120}
                  cy={Math.sin(a) * 120}
                  r={9}
                  fill={['#ef476f', '#ffd166', '#06d6a0'][i % 3]}
                />
              </g>
            );
          })}
        </g>
      </g>
    ),
    near: (
      <g>
        {Array.from({ length: 16 }, (_, i) => (
          <rect
            key={i}
            x={i * 80}
            y={300}
            width={78}
            height={40}
            fill={i % 2 ? '#9a7652' : '#8e6c4a'}
          />
        ))}
      </g>
    ),
  },
  // 5 Rooftop pizza party: a city skyline with lit windows.
  {
    sky: ['#120c30', '#30205a', '#7a4a7a'],
    ground: ['#4a4a5a', '#36363f'],
    far: (
      <g>
        {stars(5)}
        {moon(300, 90)}
        {[
          [0, 140, 110],
          [120, 200, 90],
          [220, 120, 130],
          [370, 180, 100],
          [480, 100, 120],
          [620, 170, 90],
          [720, 130, 140],
          [880, 190, 100],
          [990, 110, 120],
          [1120, 160, 160],
        ].map(([x, top, w]) => (
          <g key={x}>
            <rect x={x} y={top} width={w} height={340 - top!} fill="#1e1a36" />
            {Array.from({ length: 12 }, (_, j) => (
              <rect
                key={j}
                x={x! + 14 + (j % 3) * ((w! - 28) / 3)}
                y={top! + 16 + Math.floor(j / 3) * 34}
                width={14}
                height={18}
                fill={(j * 7 + x!) % 5 < 2 ? '#ffd98a' : '#2c2848'}
              />
            ))}
          </g>
        ))}
      </g>
    ),
    near: (
      <g>
        <rect x={0} y={310} width={1280} height={30} fill="#5a5a6a" />
        {bulbs(60, ['#ffd166', '#ffffff', '#ffb347'])}
      </g>
    ),
  },
];

function BackdropArt({ scene }: { scene: number }) {
  const p = PAINT[(scene - 1) % PAINT.length]!;
  const id = `cn-bg-${scene}`;
  return (
    <svg className="cn-backdrop" viewBox="0 0 1280 800" width={1280} height={800} aria-hidden>
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.sky[0]} />
          <stop offset="0.6" stopColor={p.sky[1]} />
          <stop offset="1" stopColor={p.sky[2]} />
        </linearGradient>
        <linearGradient id={`${id}-ground`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.ground[0]} />
          <stop offset="1" stopColor={p.ground[1]} />
        </linearGradient>
      </defs>
      <rect width={1280} height={340} fill={`url(#${id}-sky)`} />
      {p.far}
      <rect y={330} width={1280} height={470} fill={`url(#${id}-ground)`} />
      {p.near}
    </svg>
  );
}

export const Backdrop = memo(BackdropArt);
