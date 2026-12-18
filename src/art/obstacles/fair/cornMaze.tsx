import { memo } from 'react';
import { Dust } from '../../fx';
import { ink, PROP_IN as IN, PROP_OUT as OUT, shade, tint } from '../../style';
import { clamp01, easeIn, easeOut, noise, since } from '../sceneKit';
import { eventTime, type ObstacleProps } from '../types';
import { BLUE, CREAM, P, WOOD, WOOD_DARK, YELLOW } from './kit';
import { CORN } from './layout';

// ---------- Level 43: the corn maze ----------
// crows (they burst up out of the corn, cawing) → close (the rows lean in around him) → grab (he
// takes the long pole from the scarecrow) → vault (he plants it and vaults the tall row).

/** The vault's jump time in the script, so the pole lets go at the right moment. */
export const VAULT_MS = 900;
const LEAF = '#5aa040';
const LEAF_LIT = '#8ec85a';
const LEAF_DARK = '#3e7a34';

/** A painted corn stalk of height h, its foot at (0, 0): leaves, an ear and a tassel. */
const Stalk = memo(function Stalk({ h, seed }: { h: number; seed: number }) {
  const lean = (noise(seed, 3) - 0.5) * 16;
  const leaves = [0.3, 0.5, 0.68].map((f, i) => {
    const y = -h * f;
    const dir = i % 2 ? 1 : -1;
    return `M${(lean * f).toFixed(1)} ${y.toFixed(1)} q${dir * 26} -14 ${dir * 44} 10 q${-dir * 22} -4 ${-dir * 44} -6 Z`;
  });
  return (
    <g>
      <path
        d={`M0 0 Q${lean * 0.4} ${-h * 0.5} ${lean} ${-h}`}
        stroke={LEAF_DARK}
        strokeWidth={6}
        fill="none"
      />
      <path d={leaves.join(' ')} fill={LEAF} />
      <path d={leaves[1]} fill={LEAF_LIT} opacity={0.7} />
      <ellipse
        cx={lean * 0.55 + 6}
        cy={-h * 0.55}
        rx={6}
        ry={16}
        fill={YELLOW}
        transform={`rotate(20 ${lean * 0.55 + 6} ${-h * 0.55})`}
      />
      <path
        d={`M${lean} ${-h} l-8 -16 M${lean} ${-h} l2 -20 M${lean} ${-h} l10 -14`}
        stroke="#d8b45a"
        strokeWidth={3}
        strokeLinecap="round"
      />
    </g>
  );
});

/** A row of stalks from a to b, each leaning `lean` degrees about its foot. */
function Row({
  a,
  b,
  h,
  lean,
  seed,
  t,
}: {
  a: number;
  b: number;
  h: number;
  lean: number;
  seed: number;
  t: number;
}) {
  const n = Math.round((b - a) / 34);
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const x = a + (i + 0.5) * ((b - a) / n);
        const sway = 2 * Math.sin(t / 400 + i);
        const hh = h * (0.85 + 0.25 * noise(i, seed));
        return (
          <g key={i} transform={`translate(${x.toFixed(1)} 0) rotate(${(lean + sway).toFixed(1)})`}>
            <Stalk h={hh} seed={seed * 50 + i} />
          </g>
        );
      })}
    </g>
  );
}

/** A crow (lined), flapping, facing `dir`. */
function Crow({ x, y, flap, dir }: { x: number; y: number; flap: number; dir: number }) {
  const w = 18 * flap;
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${dir} 1)`}>
      <path
        d={`M-4 -4 Q-20 ${-10 - w} -34 ${-4 - w * 1.4} Q-18 2 -4 4 Z`}
        fill="#2a2a3a"
        {...ink(IN)}
      />
      <ellipse cx={0} cy={0} rx={18} ry={11} fill="#2a2a3a" {...ink(OUT - 0.6)} />
      <circle cx={16} cy={-8} r={9} fill="#2a2a3a" {...ink(OUT - 0.6)} />
      <path d="M24 -10 L34 -6 L24 -4 Z" fill={YELLOW} {...ink(1)} />
      <circle cx={19} cy={-10} r={2.4} fill="#ffffff" />
      <path d={`M-16 2 L-30 8 L-28 -2 Z`} fill="#2a2a3a" />
      <path
        d={`M4 -2 Q-6 ${-14 - w} -18 ${-8 - w * 1.2} Q-6 0 4 4 Z`}
        fill="#3a3a4e"
        {...ink(IN)}
      />
    </g>
  );
}

/** Where the crows sit, and which way they fly off. */
const CROWS = [
  { x: CORN.scarecrow - 60, y: -186, vx: -0.35, vy: -0.3 },
  { x: CORN.scarecrow + 62, y: -186, vx: 0.3, vy: -0.34 },
  { x: CORN.row[0] + 60, y: -CORN.height - 30, vx: 0.2, vy: -0.4 },
  { x: CORN.row[1] - 40, y: -CORN.height - 20, vx: 0.38, vy: -0.26 },
];

/** The pole: leaning on the scarecrow, carried, planted for the vault, then fallen. */
function Pole(p: ObstacleProps) {
  const grab = eventTime(p.events, 'grab');
  const vault = eventTime(p.events, 'vault');
  const letGo = vault + VAULT_MS * 0.55;
  let a: [number, number];
  let b: [number, number];
  if (p.t < grab) {
    a = [CORN.scarecrow + 40, 0];
    b = [CORN.scarecrow + 110, -270];
  } else if (p.t < vault) {
    const y = -(p.heroLift + 100);
    a = [p.heroX - 60, y + 10];
    b = [p.heroX + 150, y - 14];
  } else if (p.t < letGo) {
    a = [CORN.plant, 0];
    b = [p.heroX + 6, -(p.heroLift + 150)];
  } else {
    // It tips back over and drops in the grass.
    const top = p.heroAt(letGo);
    const k = easeIn(clamp01((p.t - letGo) / 600));
    const ang0 = Math.atan2(-(top.lift + 150), top.x + 6 - CORN.plant);
    const ang = ang0 + (-Math.PI + 0.08 - ang0) * k;
    const len = Math.hypot(top.x + 6 - CORN.plant, top.lift + 150);
    a = [CORN.plant, 0];
    b = [CORN.plant + Math.cos(ang) * len, Math.min(-4, Math.sin(ang) * len)];
  }
  const d = `M${a[0].toFixed(1)} ${a[1].toFixed(1)} L${b[0].toFixed(1)} ${b[1].toFixed(1)}`;
  return (
    <g strokeLinecap="round">
      <path d={d} {...ink(10)} />
      <path d={d} stroke={WOOD} strokeWidth={10 - 2 * IN} />
    </g>
  );
}

export function CornMazeBack(p: ObstacleProps) {
  const close = easeOut(clamp01(since(p, 'close') / 700));
  const crows = since(p, 'crows');
  return (
    <g>
      {/* The maze's far rows, leaning in toward him once they start closing. */}
      <g opacity={0.9}>
        <Row a={-500} b={CORN.row[0] - 40} h={200} lean={6 * close} seed={2} t={p.t} />
        <Row a={CORN.row[1] + 280} b={1400} h={200} lean={-6 * close} seed={4} t={p.t} />
      </g>
      {/* The scarecrow: a post, a crossbar in a blue shirt, a straw hat. */}
      <g transform={`translate(${CORN.scarecrow} 0)`}>
        <path d="M0 0 V-200 M-64 -150 H64" {...ink(10)} />
        <path d="M0 0 V-200 M-64 -150 H64" stroke={WOOD_DARK} strokeWidth={10 - 2 * IN} />
        <path d="M-40 -160 H40 L30 -86 H-30 Z" fill={BLUE} {...ink(OUT)} />
        <path d="M-6 -160 H6 V-86 H-6 Z" fill={shade(BLUE, 0.25)} />
        <path
          d="M-40 -156 L-62 -140 M40 -156 L62 -140"
          stroke={YELLOW}
          strokeWidth={5}
          strokeLinecap="round"
        />
        <circle cx={0} cy={-188} r={24} fill={CREAM} {...ink(OUT)} />
        <path
          d="M-9 -192 l6 6 M-3 -192 l-6 6 M5 -192 l6 6 M11 -192 l-6 6"
          stroke="#2a2a3a"
          strokeWidth={2.4}
        />
        <path d="M-8 -176 Q0 -170 8 -176" stroke="#2a2a3a" strokeWidth={2.4} fill="none" />
        <path d="M-44 -206 H44 L24 -214 Q0 -244 -24 -214 Z" fill={P.hay} {...ink(OUT)} />
      </g>
      <Pole {...p} />
      {CROWS.map((c, i) => {
        const dt = crows - i * 90;
        const flying = dt > 0;
        const x = c.x + (flying ? c.vx * dt : 0);
        const y = c.y + (flying ? c.vy * dt - 0.00005 * dt * dt * -1 : 0);
        if (y < -900) return null;
        const flap = flying ? Math.sin(p.t / 55 + i) : 0.1;
        return <Crow key={i} x={x} y={y} flap={flap} dir={c.vx < 0 ? -1 : 1} />;
      })}
      {crows > 0 &&
        [0, 1, 2, 3, 4, 5].map((i) => {
          const dt = crows - i * 60;
          if (!(dt > 0 && dt < 1400)) return null;
          return (
            <path
              key={i}
              d="M0 0 q6 -6 12 0 q-6 4 -12 0 Z"
              fill="#2a2a3a"
              transform={`translate(${(CORN.scarecrow + noise(i, 4) * 500 - 100).toFixed(1)} ${(-160 - dt * 0.12 + 0.0001 * dt * dt).toFixed(1)}) rotate(${(dt * 0.4).toFixed(0)})`}
            />
          );
        })}
    </g>
  );
}

export function CornMazeFront(p: ObstacleProps) {
  const close = easeOut(clamp01(since(p, 'close') / 700));
  const vault = since(p, 'vault');
  return (
    <g>
      {/* The tall row he vaults, leaning toward him, and the near rows' tips at the edges. */}
      <Row a={CORN.row[0]} b={CORN.row[1]} h={CORN.height} lean={-5 * close} seed={7} t={p.t} />
      <Dust x={CORN.plant} y={0} dt={vault} ms={500} size={0.5} color={tint(P.midway, 0.2)} />
    </g>
  );
}
