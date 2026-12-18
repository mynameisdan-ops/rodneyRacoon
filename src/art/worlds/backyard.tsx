import { useId, useMemo } from 'react';
import { createRng } from '../../game/rng';
import { circles } from '../obstacles/sceneKit';
import { mix, shade, tint } from '../style';
import { PAINTED_BACKYARD as C } from './backyardPalette';
import { Flower, GrassClump } from './paintKit';
import { ridgePath, W, type LayerProps } from './sceneryKit';
import type { BackyardTheme } from './themes';

/*
 * The story opening's backdrops, painted (M7b): the hero's backyard at home (the back of the
 * house, a big shady tree with a tire swing, the picket fence and the lawn) and, for the flight,
 * the green hills rolling away under the sky. One kind, two variants (`theme.variant`). No
 * outlines: only the hero and his props are lined. Each layer is a 1280px tile drawn once as an
 * image and twice side by side: nothing crosses a tile's edge (the house starts at x = 1, so its
 * copy can't peek in at the right).
 */

type P = LayerProps<BackyardTheme>;

/** Puffy painted clouds, lit on top and blue underneath, and the sun's glow. */
export function BackyardClouds({ horizon, k, seed }: P) {
  const id = useId();
  const puffs = useMemo(() => {
    const rng = createRng(seed * 17);
    return Array.from({ length: 5 }, (_, i) => {
      const x = 230 + i * 220 + rng.int(-30, 30);
      const y = horizon - (150 + rng.int(0, 120)) * k;
      const s = (0.8 + rng.next() * 0.6) * k;
      return { x, y, s };
    });
  }, [horizon, k, seed]);
  return (
    <g>
      <defs>
        <radialGradient id={`${id}sun`}>
          <stop offset="0" stopColor="#ffffff" stopOpacity={0.95} />
          <stop offset="0.2" stopColor={C.sun} stopOpacity={0.7} />
          <stop offset="1" stopColor={C.sun} stopOpacity={0} />
        </radialGradient>
      </defs>
      <circle cx={1040} cy={90} r={200} fill={`url(#${id}sun)`} />
      <circle cx={1040} cy={90} r={46} fill="#fffbe6" />
      {puffs.map((c, i) => (
        <g key={i} transform={`translate(${c.x} ${c.y}) scale(${c.s})`}>
          <path
            d={circles([
              { x: -60, y: 8, r: 34 },
              { x: -20, y: -10, r: 46 },
              { x: 30, y: -4, r: 40 },
              { x: 68, y: 10, r: 28 },
            ])}
            fill={C.cloudShade}
          />
          <path
            d={circles([
              { x: -58, y: 2, r: 30 },
              { x: -20, y: -16, r: 42 },
              { x: 28, y: -10, r: 36 },
              { x: 64, y: 4, r: 24 },
            ])}
            fill={C.cloud}
          />
        </g>
      ))}
    </g>
  );
}

/** Rows of hills fading into the haze, dotted with little round trees. */
export function BackyardFar({ horizon, height, k, seed }: P) {
  const id = useId();
  const rows = useMemo(
    () =>
      [
        { y: horizon - 30 * k, amp: 26 * k, step: 170 },
        { y: horizon + 10 * k, amp: 20 * k, step: 150 },
        { y: horizon + 50 * k, amp: 16 * k, step: 130 },
      ].map((r, i) => {
        const rng = createRng(seed * 151 + i);
        const trees: { x: number; y: number; r: number }[] = [];
        for (let x = 40 + rng.next() * 60; x < W - 40; x += (60 + rng.next() * 110) * k) {
          trees.push({
            x,
            y: r.y + rng.next() * r.amp * 0.6,
            r: (7 + rng.next() * 6) * k * (1 + i * 0.4),
          });
        }
        return { ...r, d: ridgePath(seed * 7 + i * 4, r.y, r.amp, r.step, height, true), trees };
      }),
    [horizon, height, k, seed],
  );
  return (
    <g>
      <defs>
        {rows.map((r, i) => (
          <linearGradient
            key={i}
            id={`${id}row${i}`}
            gradientUnits="userSpaceOnUse"
            x1="0"
            y1={r.y - r.amp}
            x2="0"
            y2={r.y + 80 * k}
          >
            <stop offset="0" stopColor={C.rows[i]} />
            <stop offset="1" stopColor={mix(C.rows[i]!, C.haze, 0.45)} />
          </linearGradient>
        ))}
      </defs>
      {rows.map((r, i) => (
        <g key={i}>
          <path d={r.d} fill={`url(#${id}row${i})`} />
          <path
            d={circles(r.trees.map((t) => ({ x: t.x, y: t.y - t.r * 0.8, r: t.r })))}
            fill={shade(C.rows[i]!, 0.25)}
          />
          <path
            d={circles(r.trees.map((t) => ({ x: t.x + t.r * 0.25, y: t.y - t.r, r: t.r * 0.6 })))}
            fill={tint(C.rows[i]!, 0.15)}
          />
        </g>
      ))}
    </g>
  );
}

export function BackyardMid(p: P) {
  return p.theme.variant === 'yard' ? <YardMid {...p} /> : <HillsMid {...p} />;
}

export function BackyardNear(p: P) {
  return p.theme.variant === 'yard' ? <YardNear {...p} /> : <HillsNear {...p} />;
}

/** The back of the house, the big tree with its tire swing, the picket fence and a flower bed. */
function YardMid({ groundTop }: P) {
  const g = groundTop + 6;
  const pickets = useMemo(() => {
    const list: number[] = [];
    for (let x = 372; x < W - 8; x += 30) list.push(x);
    return list;
  }, []);
  return (
    <g>
      {/* The picket fence along the back of the lawn. */}
      <rect x={360} y={g - 64} width={W - 360} height={10} fill={C.fenceShade} />
      <rect x={360} y={g - 34} width={W - 360} height={10} fill={C.fenceShade} />
      {pickets.map((x) => (
        <g key={x}>
          <path
            d={`M${x} ${g} V${g - 80} L${x + 9} ${g - 92} L${x + 18} ${g - 80} V${g} Z`}
            fill={C.fence}
          />
          <path d={`M${x + 12} ${g - 80} V${g}`} stroke={C.fenceShade} strokeWidth={5} />
        </g>
      ))}
      {/* Sunflowers peeking over the fence. */}
      {[540, 590, 640].map((x, i) => (
        <g key={x} transform={`translate(${x} ${g - 110 - i * 14})`}>
          <path d={`M0 0 V${110 + i * 14}`} stroke={C.grass} strokeWidth={5} />
          <path d="M0 50 Q-22 40 -26 54 Q-12 60 0 54 Z" fill={C.grass} />
          <g fill="#ffc531">
            {Array.from({ length: 12 }, (_, j) => (
              <ellipse key={j} cx={0} cy={-15} rx={6} ry={12} transform={`rotate(${j * 30})`} />
            ))}
          </g>
          <circle r={11} fill="#7a4a24" />
          <circle cx={-3} cy={-3} r={4} fill="#9a6434" />
        </g>
      ))}
      {/* The back of the house: walls of boards, a window with a flower box, the back door. */}
      <rect x={1} y={g - 330} width={359} height={330} fill={C.wall} />
      <rect x={300} y={g - 330} width={60} height={330} fill={C.wallShade} />
      <g stroke={C.wallShade} strokeWidth={2} opacity={0.6}>
        {Array.from({ length: 14 }, (_, i) => (
          <path key={i} d={`M1 ${g - 316 + i * 23} H360`} />
        ))}
      </g>
      <path d={`M1 ${g - 326} L380 ${g - 326} L330 ${g - 400} L1 ${g - 400} Z`} fill={C.roof} />
      <path d={`M1 ${g - 326} H380`} stroke={shade(C.roof, 0.35)} strokeWidth={10} />
      <rect x={40} y={g - 250} width={110} height={90} rx={4} fill={C.trim} />
      <rect x={48} y={g - 242} width={94} height={74} rx={2} fill="#bfe2f6" />
      <path d={`M48 ${g - 242} L100 ${g - 242} L48 ${g - 200} Z`} fill="#e6f6ff" opacity={0.7} />
      <path d={`M95 ${g - 242} V${g - 168} M48 ${g - 205} H142`} stroke={C.trim} strokeWidth={5} />
      <rect x={34} y={g - 164} width={122} height={18} rx={4} fill="#a8683a" />
      {[50, 80, 110, 140].map((x, i) => (
        <circle key={x} cx={x} cy={g - 168} r={9} fill={C.flowers[i % 4]} />
      ))}
      <rect x={200} y={g - 200} width={84} height={190} rx={6} fill={C.trim} />
      <rect x={208} y={g - 192} width={68} height={182} rx={4} fill={C.door} />
      <rect x={216} y={g - 180} width={52} height={40} rx={3} fill="#bfe2f6" />
      <circle cx={264} cy={g - 96} r={5} fill="#f2c14a" />
      <rect x={180} y={g - 12} width={124} height={14} fill="#a8683a" />
      {/* The big shady tree, its trunk and branches, and the tire swing hanging from a bough. */}
      <path
        d={`M1000 ${g} Q980 ${g - 120} 1004 ${g - 230} L1052 ${g - 230} Q1070 ${g - 120} 1060 ${g} Z`}
        fill={C.trunk}
      />
      <path
        d={`M1000 ${g} Q982 ${g - 120} 1004 ${g - 230} L1018 ${g - 230} Q1004 ${g - 120} 1018 ${g} Z`}
        fill={C.trunkDark}
      />
      <path
        d={`M1020 ${g - 210} Q940 ${g - 250} 880 ${g - 262}`}
        stroke={C.trunk}
        strokeWidth={16}
        fill="none"
        strokeLinecap="round"
      />
      <path
        d={circles([
          { x: 900, y: g - 300, r: 80 },
          { x: 1000, y: g - 340, r: 110 },
          { x: 1110, y: g - 300, r: 90 },
          { x: 960, y: g - 250, r: 70 },
          { x: 1080, y: g - 240, r: 70 },
        ])}
        fill={C.leaves[0]}
      />
      <path
        d={circles([
          { x: 912, y: g - 318, r: 64 },
          { x: 1010, y: g - 360, r: 90 },
          { x: 1110, y: g - 320, r: 70 },
        ])}
        fill={C.leaves[1]}
      />
      <path
        d={circles([
          { x: 1030, y: g - 390, r: 52 },
          { x: 1120, y: g - 340, r: 40 },
          { x: 940, y: g - 344, r: 38 },
        ])}
        fill={C.leaves[2]}
      />
      <path
        d={circles([
          { x: 1048, y: g - 410, r: 22 },
          { x: 1134, y: g - 356, r: 16 },
        ])}
        fill={C.leaves[3]}
      />
      <path d={`M884 ${g - 258} V${g - 100}`} stroke="#c8b48a" strokeWidth={4} />
      <ellipse cx={884} cy={g - 78} rx={34} ry={26} fill="#3a3a44" />
      <ellipse cx={884} cy={g - 78} rx={16} ry={11} fill={C.lawn} />
      <path
        d={`M858 ${g - 92} Q884 ${g - 104} 910 ${g - 92}`}
        stroke="#6a6a78"
        strokeWidth={4}
        fill="none"
      />
    </g>
  );
}

/** The lawn: green and sunny, with clumps of grass, flowers, and stepping stones to the door. */
function YardNear({ groundTop, height, pathY = 640, seed }: P) {
  const id = useId();
  const bits = useMemo(() => {
    const rng = createRng(seed * 31);
    return Array.from({ length: 30 }, (_, i) => ({
      x: 30 + rng.next() * (W - 60),
      y: groundTop + 20 + rng.next() * (height - groundTop - 30),
      kind: rng.next(),
      i,
    })).filter((b) => Math.abs(b.y - pathY) > 30);
  }, [groundTop, height, pathY, seed]);
  return (
    <g>
      <defs>
        <linearGradient
          id={`${id}lawn`}
          x1="0"
          y1={groundTop}
          x2="0"
          y2={height}
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor={C.lawnTop} />
          <stop offset="0.5" stopColor={C.lawn} />
          <stop offset="1" stopColor={C.lawnDark} />
        </linearGradient>
      </defs>
      <rect x={0} y={groundTop} width={W} height={height - groundTop} fill={`url(#${id}lawn)`} />
      {/* Mown stripes. */}
      {[0, 1, 2].map((i) => (
        <rect
          key={i}
          x={0}
          y={groundTop + 40 + i * 100}
          width={W}
          height={46}
          fill={C.grassLight}
          opacity={0.18}
        />
      ))}
      {/* Stepping stones from the back door across the lawn. */}
      {[
        [242, groundTop + 30],
        [300, groundTop + 80],
        [380, groundTop + 120],
      ].map(([x, y]) => (
        <g key={x}>
          <ellipse cx={x} cy={y! + 4} rx={34} ry={13} fill={C.stoneShade} />
          <ellipse cx={x} cy={y} rx={32} ry={11} fill={C.stone} />
        </g>
      ))}
      {bits.map((b) =>
        b.kind < 0.6 ? (
          <GrassClump
            key={b.i}
            x={b.x}
            y={b.y}
            s={1.1}
            dark={C.grass}
            light={C.grassLight}
            seed={b.i * 7 + 3}
          />
        ) : (
          <Flower key={b.i} x={b.x} y={b.y} s={1.4} color={C.flowers[b.i % 4]!} />
        ),
      )}
    </g>
  );
}

/** Nearer hills of patchwork fields edged with hedges, a red barn, and a winding lane. */
function HillsMid({ horizon, groundTop, height, seed }: P) {
  const hills = useMemo(
    () =>
      [
        { y: horizon + 70, amp: 30, step: 260 },
        { y: groundTop - 10, amp: 24, step: 220 },
      ].map((r, i) => ({ ...r, d: ridgePath(seed * 23 + i, r.y, r.amp, r.step, height, true) })),
    [horizon, groundTop, height, seed],
  );
  const hedges = useMemo(() => {
    const rng = createRng(seed * 41);
    return Array.from({ length: 9 }, (_, i) => ({
      x: 180 + i * 120 + rng.int(-20, 20),
      y: horizon + 90 + rng.int(0, 60),
      w: 60 + rng.int(0, 50),
      c: C.fields[i % 4]!,
    }));
  }, [horizon, seed]);
  return (
    <g>
      <path d={hills[0]!.d} fill={C.fields[0]} />
      {hedges.map((h, i) => (
        <g key={i}>
          <path
            d={`M${h.x - h.w} ${h.y + 8} Q${h.x} ${h.y - 12} ${h.x + h.w} ${h.y + 8} L${h.x + h.w * 0.8} ${h.y + 40} L${h.x - h.w * 0.8} ${h.y + 40} Z`}
            fill={h.c}
          />
          <path
            d={`M${h.x - h.w} ${h.y + 8} Q${h.x} ${h.y - 12} ${h.x + h.w} ${h.y + 8}`}
            stroke={C.hedge}
            strokeWidth={7}
            fill="none"
            strokeLinecap="round"
          />
        </g>
      ))}
      {/* A red barn and a silo on the hill. */}
      <g transform={`translate(700 ${horizon + 96})`}>
        <rect x={-30} y={-40} width={60} height={40} fill="#c84a3a" />
        <path d="M-36 -40 L0 -66 L36 -40 Z" fill="#8a2e26" />
        <rect x={-10} y={-24} width={20} height={24} fill="#f6efe2" />
        <rect x={36} y={-60} width={20} height={60} fill="#d8d2c4" />
        <ellipse cx={46} cy={-60} rx={10} ry={6} fill="#aea692" />
      </g>
      <path d={hills[1]!.d} fill={C.fields[2]} />
      <path
        d={circles(
          Array.from({ length: 12 }, (_, i) => ({
            x: 50 + i * 108,
            y: groundTop - 4 + 10 * Math.sin(i * 1.7),
            r: 20 + 6 * Math.sin(i * 2.3),
          })),
        )}
        fill={C.hedge}
      />
      <path
        d={circles(
          Array.from({ length: 12 }, (_, i) => ({
            x: 56 + i * 108,
            y: groundTop - 10 + 10 * Math.sin(i * 1.7),
            r: 11 + 4 * Math.sin(i * 2.3),
          })),
        )}
        fill={C.hedgeLight}
      />
    </g>
  );
}

/** The hilltop meadow under the flight: long grass and wildflowers. */
function HillsNear({ groundTop, height, seed }: P) {
  const id = useId();
  const bits = useMemo(() => {
    const rng = createRng(seed * 53);
    return Array.from({ length: 34 }, (_, i) => ({
      x: 30 + rng.next() * (W - 60),
      y: groundTop + 30 + rng.next() * (height - groundTop - 40),
      kind: rng.next(),
      i,
    }));
  }, [groundTop, height, seed]);
  return (
    <g>
      <defs>
        <linearGradient
          id={`${id}meadow`}
          x1="0"
          y1={groundTop}
          x2="0"
          y2={height}
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor={C.lawnTop} />
          <stop offset="1" stopColor={C.lawnDark} />
        </linearGradient>
      </defs>
      <path
        d={ridgePath(seed * 61, groundTop + 10, 14, 200, height, true)}
        fill={`url(#${id}meadow)`}
      />
      {bits.map((b) =>
        b.kind < 0.7 ? (
          <GrassClump
            key={b.i}
            x={b.x}
            y={b.y}
            s={1.3}
            dark={C.grass}
            light={C.grassLight}
            seed={b.i * 5 + 1}
          />
        ) : (
          <Flower key={b.i} x={b.x} y={b.y} s={1.3} color={C.flowers[b.i % 4]!} />
        ),
      )}
    </g>
  );
}
