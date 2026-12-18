import { useId, useMemo } from 'react';
import { createRng } from '../../game/rng';
import { mix, shade, tint } from '../style';
import { PAINTED_FAIR } from './fairPalette';
import { Flower, GrassClump, Glint, MossRock } from './paintKit';
import { ridgePath, useGroundBits, useSpots, W, type LayerProps } from './sceneryKit';
import type { FairTheme } from './themes';

/*
 * The Hometown Fair backdrop layers (World 6, M15), painted like the other worlds: a clear
 * fair-day sky with puffy clouds and a balloon; rolling green hills with his own house (the
 * porch from level 40) on the far one; the fairground on the meadow below, candy-striped tents,
 * booths, bunting and a Ferris wheel; and the grassy meadow with the dirt midway, hay bales,
 * pumpkins and flowers. No outlines: only the hero and his props are lined. Each layer is a
 * 1280px tile drawn once as an image; anything at a tile's edge is drawn the same at both ends.
 */

type P = LayerProps<FairTheme>;

const C = PAINTED_FAIR;

/** A puffy white cloud at (0, 0), its flat underside shaded. */
function Cloud({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path
        d="M-90 10 Q-96 -10 -70 -14 Q-64 -40 -32 -36 Q-18 -60 14 -50 Q36 -66 58 -40 Q88 -42 92 -14 Q110 -6 100 10 Z"
        fill={C.cloud}
      />
      <path d="M-90 10 Q0 0 100 10 Q60 20 0 18 Q-60 20 -90 10 Z" fill={C.cloudShade} />
    </g>
  );
}

/** The bright morning sun, clouds drifting, a few birds and a balloon far off. */
export function FairSky({ horizon, k, seed }: P) {
  const id = useId();
  const clouds = useSpots(seed * 601, 5, 160);
  const birds = useSpots(seed * 607, 3, 260);
  const sx = 990;
  const sy = horizon * 0.36;
  return (
    <g>
      <defs>
        <radialGradient id={`${id}sun`}>
          <stop offset="0" stopColor="#ffffff" stopOpacity={0.95} />
          <stop offset="0.18" stopColor={C.sun} stopOpacity={0.7} />
          <stop offset="1" stopColor={C.sun} stopOpacity={0} />
        </radialGradient>
      </defs>
      <ellipse cx={sx} cy={sy} rx={260 * k} ry={220 * k} fill={`url(#${id}sun)`} />
      {/* The page strip draws its own sun as the timer, so it shows only this one's glow. */}
      {k >= 0.8 && (
        <g>
          <circle cx={sx} cy={sy} r={46 * k} fill={C.sun} />
          <circle cx={sx} cy={sy} r={36 * k} fill={C.sunCore} />
        </g>
      )}
      {clouds.map((c, i) => (
        <Cloud key={i} x={c.x} y={horizon * (0.16 + c.r * 0.4)} s={(0.6 + c.r2 * 0.5) * k} />
      ))}
      <g stroke="#4a6a8a" strokeWidth={2.2 * k} strokeLinecap="round" fill="none" opacity={0.55}>
        {birds.map((b, i) => {
          const y = horizon * (0.28 + b.r * 0.3);
          const s = (7 + b.r2 * 4) * k;
          return (
            <path
              key={i}
              d={`M${b.x - s} ${y - s * 0.3} Q${b.x - s * 0.4} ${y - s * 0.7} ${b.x} ${y} Q${b.x + s * 0.4} ${y - s * 0.7} ${b.x + s} ${y - s * 0.3}`}
            />
          );
        })}
      </g>
      {/* The fair's hot-air balloon, tethered for rides (it gets loose at level 48). */}
      <g transform={`translate(${420} ${horizon * 0.3}) scale(${0.75 * k})`} opacity={0.9}>
        <path
          d="M0 -34 Q-26 -34 -26 -6 Q-26 12 -8 22 L8 22 Q26 12 26 -6 Q26 -34 0 -34 Z"
          fill="#3a8ee0"
        />
        <path
          d="M0 -34 Q-10 -30 -10 -6 Q-10 14 -4 22 L4 22 Q10 14 10 -6 Q10 -30 0 -34 Z"
          fill="#ffc94a"
        />
        <path
          d="M0 -34 Q20 -32 24 -10 Q26 6 14 18 Q22 0 18 -14 Q14 -30 0 -34 Z"
          fill="#ffffff"
          opacity={0.3}
        />
        <path d="M-8 22 L-5 32 M8 22 L5 32" stroke="#6a4430" strokeWidth={1.4} />
        <rect x={-6} y={32} width={12} height={8} rx={1.5} fill="#8a5a3a" />
      </g>
    </g>
  );
}

/** A round painted tree: three blobs of leaves, lit from the upper right, on a short trunk. */
function Tree({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-3} y={-14} width={6} height={14} fill={C.trunk} />
      <ellipse cx={0} cy={-28} rx={20} ry={18} fill={C.treeShade} />
      <ellipse cx={4} cy={-32} rx={15} ry={13} fill={C.tree} />
      <ellipse cx={9} cy={-37} rx={7} ry={5.5} fill={C.treeLit} />
    </g>
  );
}

/** His house on the hill, the one he came home to: cream walls, a red roof, a lit window. */
function House({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-34} y={-38} width={68} height={38} fill={C.house} />
      <rect x={-34} y={-38} width={18} height={38} fill={C.houseShade} />
      <path d="M-42 -36 L0 -66 L42 -36 Z" fill={C.roof} />
      <path d="M-42 -36 L0 -66 L-8 -36 Z" fill={C.roofShade} />
      <rect x={16} y={-62} width={9} height={16} fill={C.roofShade} />
      <rect x={-8} y={-30} width={16} height={14} rx={1.5} fill={C.window} />
      <rect x={18} y={-22} width={10} height={22} fill={C.woodDark} />
      {/* The porch. */}
      <rect x={-38} y={-4} width={76} height={4} fill={C.wood} />
    </g>
  );
}

/** Rolling far hills in haze, a nearer green hill with his house on it, and trees. */
export function FairFar({ horizon, height, k, seed }: P) {
  const id = useId();
  const base = horizon + 4 * k;
  const back = useMemo(
    () => ridgePath(seed * 611, base - 74 * k, 40 * k, 220, height, true),
    [seed, base, k, height],
  );
  const front = useMemo(
    () => ridgePath(seed * 613, base - 26 * k, 20 * k, 260, height, true),
    [seed, base, k, height],
  );
  const trees = useSpots(seed * 617, 9, 50);
  return (
    <g>
      <defs>
        <linearGradient
          id={`${id}hill`}
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1={base - 40 * k}
          x2="0"
          y2={base + 20 * k}
        >
          <stop offset="0" stopColor={C.hillLit} />
          <stop offset="1" stopColor={C.hill} />
        </linearGradient>
        <linearGradient id={`${id}haze`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={C.haze} stopOpacity={0} />
          <stop offset="1" stopColor={C.haze} stopOpacity={0.7} />
        </linearGradient>
      </defs>
      <path d={back} fill={C.hillFar} />
      <path d={back} fill="none" stroke={tint(C.hillFar, 0.35)} strokeWidth={3 * k} opacity={0.8} />
      <rect x={0} y={base - 70 * k} width={W} height={60 * k} fill={`url(#${id}haze)`} />
      <path d={front} fill={`url(#${id}hill)`} />
      {/* His house sits on the hill, the porch from level 40 (away from the tile's edges). */}
      <House x={1010} y={base - 30 * k} s={0.8 * k} />
      {trees.map((t, i) =>
        Math.abs(t.x - 1010) < 70 * k ? null : (
          <Tree key={i} x={t.x} y={base - (16 + t.r * 18) * k} s={(0.6 + t.r2 * 0.4) * k} />
        ),
      )}
      <rect
        x={0}
        y={base - 20 * k}
        width={W}
        height={28 * k}
        fill={`url(#${id}haze)`}
        opacity={0.5}
      />
    </g>
  );
}

/** A candy-striped tent: a canvas body and a peaked roof in two colors, a pennant on top. */
function Tent({ x, y, s, c1, c2 }: { x: number; y: number; s: number; c1: string; c2: string }) {
  const stripes = [-40, -24, -8, 8, 24];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-44} y={-40} width={88} height={40} fill={C.canvas} />
      <rect x={-44} y={-40} width={22} height={40} fill={C.canvasShade} />
      <path d="M-8 0 L-8 -26 Q0 -32 8 -26 L8 0 Z" fill={shade(c1, 0.35)} />
      <path d="M-52 -38 L0 -86 L52 -38 Z" fill={c2} />
      {stripes.map((sx, i) => (
        <path key={i} d={`M${sx} -38 L0 -86 L${sx + 8} -38 Z`} fill={c1} />
      ))}
      <path d="M-52 -38 L0 -86 L-14 -38 Z" fill="#000" opacity={0.12} />
      {/* The scalloped valance under the roof. */}
      <path
        d="M-52 -38 q6.5 10 13 0 q6.5 10 13 0 q6.5 10 13 0 q6.5 10 13 0 q6.5 10 13 0 q6.5 10 13 0 q6.5 10 13 0 q6.5 10 13 0 Z"
        fill={c1}
      />
      <path d="M0 -86 V-100" stroke={C.pole} strokeWidth={2} />
      <path d="M0 -100 L14 -96 L0 -92 Z" fill={c1} />
    </g>
  );
}

/** A little booth: a counter, posts, and a striped awning. */
function Booth({ x, y, s, c }: { x: number; y: number; s: number; c: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-26} y={-44} width={4} height={44} fill={C.pole} />
      <rect x={22} y={-44} width={4} height={44} fill={C.pole} />
      <rect x={-28} y={-20} width={56} height={20} fill={C.wood} />
      <rect x={-28} y={-20} width={56} height={4} fill={tint(C.wood, 0.3)} />
      <path d="M-32 -42 L32 -42 L28 -54 L-28 -54 Z" fill={C.canvas} />
      {[-28, -12, 4, 20].map((ax) => (
        <path key={ax} d={`M${ax} -54 L${ax + 8} -54 L${ax + 8.6} -42 L${ax - 1} -42 Z`} fill={c} />
      ))}
      <path
        d="M-32 -42 q4 6 8 0 q4 6 8 0 q4 6 8 0 q4 6 8 0 q4 6 8 0 q4 6 8 0 q4 6 8 0 q4 6 8 0 Z"
        fill={c}
      />
    </g>
  );
}

/** The Ferris wheel, painted (he rides the real one in level 45's scene). */
function FerrisWheel({ x, y, r }: { x: number; y: number; r: number }) {
  const spokes = 12;
  const cars = Array.from({ length: spokes }, (_, i) => {
    const a = (i / spokes) * Math.PI * 2;
    return { x: x + Math.cos(a) * r, y: y + Math.sin(a) * r, c: C.cars[i % C.cars.length]! };
  });
  return (
    <g>
      <path
        d={`M${x - r * 0.55} ${y + r + r * 0.25} L${x} ${y} L${x + r * 0.55} ${y + r + r * 0.25}`}
        stroke={shade(C.wheel, 0.2)}
        strokeWidth={r * 0.06}
        fill="none"
      />
      <circle cx={x} cy={y} r={r} stroke={C.wheel} strokeWidth={r * 0.045} fill="none" />
      <circle cx={x} cy={y} r={r * 0.82} stroke={C.wheelLit} strokeWidth={r * 0.02} fill="none" />
      <g stroke={C.wheel} strokeWidth={r * 0.018}>
        {cars.map((c, i) => (
          <path key={i} d={`M${x} ${y} L${c.x} ${c.y}`} />
        ))}
      </g>
      <circle cx={x} cy={y} r={r * 0.08} fill={C.wheelLit} />
      {cars.map((c, i) => (
        <g key={i}>
          <rect
            x={c.x - r * 0.08}
            y={c.y + r * 0.02}
            width={r * 0.16}
            height={r * 0.12}
            rx={r * 0.03}
            fill={c.c}
          />
          <rect
            x={c.x - r * 0.08}
            y={c.y + r * 0.02}
            width={r * 0.05}
            height={r * 0.12}
            fill="#000"
            opacity={0.15}
          />
        </g>
      ))}
    </g>
  );
}

/**
 * Strings of bunting across the tile: each string sags between poles, with little flags. A
 * string starts and ends at the same height so the tiles join.
 */
const BUNTING_POLES = [0, 320, 640, 960, W];

function Bunting({ y, k, seed }: { y: number; k: number; seed: number }) {
  const flags = useMemo(() => {
    const rng = createRng(seed);
    const out: { x: number; y: number; c: string }[] = [];
    for (let p = 0; p < BUNTING_POLES.length - 1; p++) {
      const x0 = BUNTING_POLES[p]!;
      const x1 = BUNTING_POLES[p + 1]!;
      for (let i = 1; i < 12; i++) {
        const t = i / 12;
        const sag = 4 * t * (1 - t) * 28 * k;
        out.push({
          x: x0 + (x1 - x0) * t,
          y: y + sag,
          c: C.bunting[Math.floor(rng.next() * C.bunting.length)]!,
        });
      }
    }
    return out;
  }, [y, k, seed]);
  return (
    <g>
      <path
        d={BUNTING_POLES.slice(0, -1)
          .map(
            (x0, i) =>
              `M${x0} ${y} Q${(x0 + BUNTING_POLES[i + 1]!) / 2} ${y + 56 * k} ${BUNTING_POLES[i + 1]} ${y}`,
          )
          .join(' ')}
        stroke={C.woodDark}
        strokeWidth={1.4 * k}
        fill="none"
        opacity={0.7}
      />
      {flags.map((f, i) => (
        <path
          key={i}
          d={`M${f.x - 6 * k} ${f.y} L${f.x + 6 * k} ${f.y} L${f.x} ${f.y + 13 * k} Z`}
          fill={f.c}
        />
      ))}
    </g>
  );
}

/** The fairground on the meadow: the Ferris wheel, striped tents, booths and bunting. */
export function FairMid({ horizon, groundTop, height, k, seed }: P) {
  const id = useId();
  const base = horizon + (groundTop - horizon) * 0.62;
  const meadow = useMemo(
    () => ridgePath(seed * 621, base, 6 * k, 160, height, true),
    [seed, base, k, height],
  );
  const tents = useSpots(seed * 623, 4, 120);
  const booths = useSpots(seed * 627, 5, 60);
  const wheelX = 250;
  return (
    <g>
      <defs>
        <linearGradient
          id={`${id}meadow`}
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1={base - 6 * k}
          x2="0"
          y2={groundTop}
        >
          <stop offset="0" stopColor={mix(C.grass, C.haze, 0.35)} />
          <stop offset="1" stopColor={C.grass} />
        </linearGradient>
      </defs>
      <FerrisWheel x={wheelX} y={base - 120 * k} r={95 * k} />
      <Bunting y={base - 74 * k} k={k} seed={seed * 629} />
      {tents.map((t, i) =>
        Math.abs(t.x - wheelX) < 110 * k ? null : (
          <Tent
            key={i}
            x={t.x}
            y={base + 4 * k}
            s={(0.75 + t.r * 0.3) * k}
            c1={C.tentStripes[i % 4]!}
            c2={i % 4 === 1 ? C.tentStripes[0]! : C.canvas}
          />
        ),
      )}
      <path d={meadow} fill={`url(#${id}meadow)`} />
      {booths.map((b, i) => (
        <Booth
          key={i}
          x={b.x}
          y={base + (16 + b.r * 10) * k}
          s={(0.55 + b.r2 * 0.2) * k}
          c={
            C.tentStripes[(i + 2) % 4] === '#ffffff'
              ? C.tentStripes[0]!
              : C.tentStripes[(i + 2) % 4]!
          }
        />
      ))}
    </g>
  );
}

/** A round hay bale, painted: a lit top, straw lines and a shadowed side. */
export function HayBale({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={2} cy={0} rx={30} ry={5} fill={C.grassShade} opacity={0.7} />
      <rect x={-26} y={-34} width={52} height={34} rx={8} fill={C.hay} />
      <rect x={-26} y={-34} width={52} height={10} rx={6} fill={C.hayLit} />
      <rect x={-26} y={-24} width={14} height={24} rx={5} fill={C.hayShade} />
      <g stroke={C.hayShade} strokeWidth={1.4} strokeLinecap="round" opacity={0.8}>
        <path d="M-14 -20 l6 2 M2 -14 l7 -2 M12 -24 l6 3 M-6 -8 l7 1" />
      </g>
      <path d="M-26 -18 H26" stroke={C.woodDark} strokeWidth={2} opacity={0.5} />
    </g>
  );
}

/** A small painted pumpkin with its stem. */
export function Pumpkin({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={-12} rx={18} ry={13} fill={C.pumpkinShade} />
      <ellipse cx={3} cy={-13} rx={12} ry={12} fill={C.pumpkin} />
      <ellipse cx={7} cy={-18} rx={5} ry={4} fill={C.pumpkinLit} />
      <path
        d="M1 -25 q1 -6 5 -8"
        stroke={C.stem}
        strokeWidth={3}
        fill="none"
        strokeLinecap="round"
      />
    </g>
  );
}

/** A tall painted sunflower: a stem with two leaves and a big golden head facing the sun. */
export function Sunflower({
  x,
  y,
  h,
  flip = false,
}: {
  x: number;
  y: number;
  h: number;
  flip?: boolean;
}) {
  const s = h / 120;
  const petals = Array.from({ length: 12 }, (_, i) => (i / 12) * 360);
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <path d="M0 0 Q-4 -60 4 -112" stroke={C.treeShade} strokeWidth={6} fill="none" />
      <path d="M0 0 Q-4 -60 4 -112" stroke={C.tree} strokeWidth={3} fill="none" />
      <path d="M-1 -40 Q-26 -54 -34 -36 Q-16 -30 -1 -40 Z" fill={C.tree} />
      <path d="M1 -66 Q26 -82 34 -62 Q16 -56 1 -66 Z" fill={C.treeLit} />
      <g transform="translate(6 -118)">
        {petals.map((a) => (
          <ellipse key={a} cx={0} cy={-17} rx={6} ry={12} fill={C.hay} transform={`rotate(${a})`} />
        ))}
        {petals.map((a) => (
          <ellipse
            key={`l${a}`}
            cx={2}
            cy={-16}
            rx={3}
            ry={8}
            fill={C.hayLit}
            transform={`rotate(${a + 15})`}
          />
        ))}
        <circle cx={0} cy={0} r={13} fill="#7a4a24" />
        <circle cx={3} cy={-3} r={6} fill="#9a6232" />
      </g>
    </g>
  );
}

/** The meadow floor: the dirt midway (his path), hay bales, pumpkins, flowers and grass. */
export function FairNear({ groundTop, height, pathY, k, seed }: P) {
  const id = useId();
  const g = groundTop;
  const bits = useGroundBits(seed * 631, g, height, pathY, k);
  const bales = useSpots(seed * 637, 3, 120);
  const sunflowers = useSpots(seed * 647, 4, 80);
  const glints = useSpots(seed * 641, 6, 40);
  const prints = useSpots(seed * 643, 10, 30);
  return (
    <g>
      <defs>
        <linearGradient
          id={`${id}g`}
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1={g}
          x2="0"
          y2={height}
        >
          <stop offset="0" stopColor={C.grassTop} />
          <stop offset={Math.min(1, (60 * k) / Math.max(1, height - g))} stopColor={C.grass} />
          <stop offset="1" stopColor={C.grassDark} />
        </linearGradient>
        <linearGradient id={`${id}road`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={C.midwayLight} />
          <stop offset="0.5" stopColor={C.midway} />
          <stop offset="1" stopColor={shade(C.midway, 0.18)} />
        </linearGradient>
      </defs>
      <path
        d={`M0 ${g} Q 320 ${g - 8 * k} 640 ${g} T ${W} ${g} V ${height} H 0 Z`}
        fill={`url(#${id}g)`}
      />
      <path
        d={`M0 ${g} Q 320 ${g - 8 * k} 640 ${g} T ${W} ${g}`}
        stroke={tint(C.grassTop, 0.35)}
        strokeWidth={3 * k}
        fill="none"
      />
      {pathY !== undefined && (
        <g>
          <path d={`M0 ${pathY - 16 * k} H${W} V${pathY + 16 * k} H0 Z`} fill={`url(#${id}road)`} />
          <path d={`M0 ${pathY - 16 * k} H${W}`} stroke={C.midwayLight} strokeWidth={2 * k} />
          <path
            d={`M0 ${pathY + 15 * k} H${W}`}
            stroke={C.midwayDark}
            strokeWidth={3 * k}
            opacity={0.5}
          />
          {/* Footprints and a dropped ticket or two along the midway. */}
          {prints.map((p, i) => (
            <ellipse
              key={i}
              cx={p.x}
              cy={pathY + (p.r - 0.5) * 16 * k}
              rx={4 * k}
              ry={2 * k}
              fill={C.midwayDark}
              opacity={0.35}
            />
          ))}
          {prints.slice(0, 2).map((p, i) => (
            <rect
              key={`t${i}`}
              x={p.x + 40 * k}
              y={pathY + (i ? 6 : -8) * k}
              width={9 * k}
              height={5 * k}
              fill={i ? '#e8584a' : '#ffc94a'}
              transform={`rotate(${i ? 18 : -12} ${p.x + 44 * k} ${pathY})`}
            />
          ))}
        </g>
      )}
      {bits.map((b, i) =>
        b.kind < 0.4 ? (
          <GrassClump
            key={i}
            x={b.x}
            y={b.y}
            s={b.s * 0.8}
            dark={C.clump}
            light={C.clumpLight}
            seed={seed * 900 + i}
            blades={6}
          />
        ) : b.kind < 0.65 ? (
          <g key={i}>
            <Flower x={b.x} y={b.y} s={b.s} color={C.flowers[i % 5]!} />
            <Flower
              x={b.x + 9 * b.s}
              y={b.y + 3 * b.s}
              s={b.s * 0.8}
              color={C.flowers[(i + 2) % 5]!}
            />
          </g>
        ) : b.kind < 0.78 ? (
          <Pumpkin key={i} x={b.x} y={b.y} s={b.s * 0.7} />
        ) : (
          <MossRock key={i} x={b.x} y={b.y} s={b.s * 0.5} rock={C.stone} seed={seed * 910 + i} />
        ),
      )}
      {bales.map((b, i) => (
        <HayBale
          key={i}
          x={b.x}
          y={pathY !== undefined ? pathY - 24 * k : g + (height - g) * (0.3 + b.r * 0.3)}
          s={(1.1 + b.r2 * 0.35) * k}
        />
      ))}
      {sunflowers.map((f, i) =>
        bales.some((b) => Math.abs(b.x - f.x) < 70 * k) ? null : (
          <Sunflower
            key={i}
            x={f.x}
            y={pathY !== undefined ? pathY - 20 * k : g + (height - g) * (0.25 + f.r * 0.3)}
            h={(90 + f.r2 * 50) * k}
            flip={i % 2 === 1}
          />
        ),
      )}
      {glints.map((s, i) => (
        <Glint
          key={i}
          x={s.x}
          y={g + (height - g) * (0.1 + s.r * 0.8)}
          r={(2 + s.r2 * 2.6) * k}
          color="#fffbe0"
        />
      ))}
    </g>
  );
}

/**
 * Right in front of the camera at the bottom corners: a hay bale with a pumpkin on it, and low
 * pumpkins (nothing tall, since many fair scenes end with him on the right). They slide past
 * faster than the ground.
 */
export function FairFront({ height, k }: P) {
  return (
    <g>
      <g transform={`translate(${80 * k} ${height + 30 * k}) scale(${2.4 * k})`}>
        <rect x={-30} y={-40} width={60} height={40} rx={9} fill={shade(C.hay, 0.22)} />
        <rect x={-30} y={-40} width={60} height={9} rx={6} fill={C.hay} />
        <rect x={-30} y={-30} width={16} height={30} rx={6} fill={shade(C.hayShade, 0.25)} />
        <g stroke={shade(C.hayShade, 0.2)} strokeWidth={1.4} strokeLinecap="round">
          <path d="M-8 -22 l7 2 M8 -14 l7 -2 M-2 -8 l7 1" />
        </g>
        <g transform="translate(8 -38)">
          <ellipse cx={0} cy={-11} rx={17} ry={12} fill={shade(C.pumpkin, 0.18)} />
          <ellipse cx={3} cy={-12} rx={10} ry={10} fill={C.pumpkin} />
          <ellipse cx={7} cy={-16} rx={4.5} ry={3.5} fill={C.pumpkinLit} />
          <path
            d="M1 -22 q1 -5 5 -7"
            stroke={C.stem}
            strokeWidth={3}
            fill="none"
            strokeLinecap="round"
          />
        </g>
      </g>
      {/* Low pumpkins in the other corner (nothing tall: scenes end with him at this side). */}
      <g transform={`translate(${W - 150 * k} ${height + 10 * k}) scale(${2 * k})`}>
        {[
          [-26, 0, 1],
          [22, 4, 0.8],
        ].map(([x, y, s], i) => (
          <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
            <ellipse cx={0} cy={-14} rx={24} ry={16} fill={shade(C.pumpkin, 0.3)} />
            <ellipse cx={4} cy={-16} rx={14} ry={13} fill={shade(C.pumpkin, 0.1)} />
            <ellipse cx={9} cy={-22} rx={6} ry={4} fill={C.pumpkinLit} />
            <path
              d="M2 -30 q1 -6 5 -9"
              stroke={shade(C.stem, 0.2)}
              strokeWidth={3.4}
              fill="none"
              strokeLinecap="round"
            />
          </g>
        ))}
      </g>
    </g>
  );
}
