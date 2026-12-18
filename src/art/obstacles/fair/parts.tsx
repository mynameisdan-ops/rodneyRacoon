import { memo } from 'react';
import { ink, PROP_IN as IN, PROP_OUT as OUT, shade, tint } from '../../style';
import { circles, clamp01, noise } from '../sceneKit';
import { BERRY, IRON, P, PIE, WATER, WATER_LIGHT, WOOD, WOOD_DARK } from './kit';

/** Shared drawings for the World 6 (Hometown Fair) obstacles. */

/** A berry pie (lined), 56px across, its middle at (0, 0): crust, lattice and a dish. */
export const Pie = memo(function Pie() {
  return (
    <g>
      <path d="M-30 0 L-24 10 H24 L30 0 Z" fill="#d8dce8" {...ink(IN + 0.5)} />
      <ellipse cx={0} cy={0} rx={30} ry={10} fill={PIE} {...ink(OUT)} />
      <ellipse cx={0} cy={-1} rx={22} ry={6.5} fill={BERRY} />
      <path
        d="M-16 -5 L8 5 M-6 -7 L18 3 M-18 2 L10 -7 M-6 6 L20 -4"
        stroke={tint(PIE, 0.25)}
        strokeWidth={3}
        strokeLinecap="round"
      />
      <ellipse cx={8} cy={-5} rx={8} ry={2.4} fill={tint(PIE, 0.55)} opacity={0.7} />
    </g>
  );
});

/** A wooden wheel (lined) of radius r with six spokes, turned `spin` degrees. */
export function CartWheel({ x, y, r, spin }: { x: number; y: number; r: number; spin: number }) {
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${spin.toFixed(1)})`}>
      <circle r={r} fill={WOOD_DARK} {...ink(OUT)} />
      <circle r={r - 5} fill="none" stroke={WOOD} strokeWidth={3} />
      <path
        d={`M${-r + 5} 0 H${r - 5} M${(-r + 5) / 2} ${(-(r - 5) * 0.866).toFixed(1)} L${(r - 5) / 2} ${((r - 5) * 0.866).toFixed(1)} M${(r - 5) / 2} ${(-(r - 5) * 0.866).toFixed(1)} L${(-r + 5) / 2} ${((r - 5) * 0.866).toFixed(1)}`}
        stroke={WOOD}
        strokeWidth={3}
      />
      <circle r={r * 0.22} fill={IRON} {...ink(IN)} />
    </g>
  );
}

/** A round hay bale (lined) of radius r, its middle at (0, 0), turned `spin` degrees. */
export const HayRoll = memo(function HayRoll({ r }: { r: number }) {
  const swirl = Array.from({ length: 4 }, (_, i) => {
    const s = r * (0.25 + i * 0.2);
    return `M${-s} 0 A${s} ${s} 0 1 1 ${s * 0.7} ${s * 0.7}`;
  }).join(' ');
  return (
    <g>
      <circle r={r} fill={P.hay} {...ink(OUT)} />
      <path d={swirl} fill="none" stroke={P.hayShade} strokeWidth={3} strokeLinecap="round" />
      <path
        d={`M${r * 0.2} ${-r * 0.86} A${r * 0.9} ${r * 0.9} 0 0 1 ${r * 0.88} ${-r * 0.1}`}
        fill="none"
        stroke={P.hayLit}
        strokeWidth={5}
        strokeLinecap="round"
      />
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const a = (i / 6) * Math.PI * 2 + 0.4;
        const x = Math.cos(a) * r;
        const y = Math.sin(a) * r;
        return (
          <path
            key={i}
            d={`M${x.toFixed(1)} ${y.toFixed(1)} l${(Math.cos(a + 0.6) * 10).toFixed(1)} ${(Math.sin(a + 0.6) * 10).toFixed(1)}`}
            stroke={P.hayShade}
            strokeWidth={2.4}
            strokeLinecap="round"
          />
        );
      })}
    </g>
  );
});

/** A painted square hay bale sitting on the ground at x (something to crash into). */
export function HayStack({ x, w = 110, h = 70 }: { x: number; w?: number; h?: number }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <ellipse cx={0} cy={2} rx={w * 0.6} ry={8} fill={P.grassShade} opacity={0.6} />
      <rect x={-w / 2} y={-h} width={w} height={h} rx={8} fill={P.hay} />
      <rect x={-w / 2} y={-h} width={w} height={h * 0.25} rx={7} fill={P.hayLit} />
      <rect x={-w / 2} y={-h * 0.75} width={w * 0.22} height={h * 0.75} rx={6} fill={P.hayShade} />
      <path
        d={`M${-w / 2} ${-h * 0.45} H${w / 2}`}
        stroke={shade(P.hay, 0.4)}
        strokeWidth={3}
        opacity={0.6}
      />
    </g>
  );
}

/** A splash of water (cel) bursting up from (x, y), `dt` ms after it hits; gone after `ms`. */
export function Splash({
  x,
  y,
  dt,
  size = 1,
  ms = 800,
}: {
  x: number;
  y: number;
  dt: number;
  size?: number;
  ms?: number;
}) {
  if (!(dt >= 0 && dt < ms)) return null;
  const k = dt / ms;
  const drops = Array.from({ length: 14 }, (_, i) => {
    const a = Math.PI * (0.1 + 0.8 * noise(i, 3));
    const v = (0.5 + noise(i, 5)) * 0.55 * size;
    return {
      x: x - Math.cos(a) * v * dt,
      y: y - Math.sin(a) * v * dt + 0.0009 * dt * dt,
      r: (8 + 8 * noise(i, 7)) * size * (1 - k * 0.6),
    };
  });
  const sheet = 140 * size * Math.sin(Math.PI * clamp01(k * 1.4));
  return (
    <g>
      <path
        d={`M${x - 90 * size} ${y} Q${x - 70 * size} ${y - sheet} ${x - 20 * size} ${y - sheet * 0.6} Q${x} ${y - sheet * 1.1} ${x + 20 * size} ${y - sheet * 0.6} Q${x + 70 * size} ${y - sheet} ${x + 90 * size} ${y} Z`}
        fill={WATER_LIGHT}
        {...ink(IN + 0.5)}
        opacity={1 - k * 0.6}
      />
      <path d={circles(drops)} fill={WATER} {...ink(IN)} opacity={1 - k * 0.5} />
    </g>
  );
}

/** A painted pond with a reedy shore, from local a to b. */
export const Pond = memo(function Pond({ a, b }: { a: number; b: number }) {
  const w = b - a;
  return (
    <g>
      <ellipse cx={(a + b) / 2} cy={10} rx={w / 2 + 20} ry={30} fill={P.midwayDark} opacity={0.5} />
      <ellipse cx={(a + b) / 2} cy={10} rx={w / 2} ry={24} fill={WATER} />
      <ellipse cx={(a + b) / 2} cy={4} rx={w / 2 - 20} ry={12} fill={WATER_LIGHT} opacity={0.5} />
      {[0.12, 0.3, 0.8, 0.92].map((f) => (
        <path
          key={f}
          d={`M${a + w * f} 4 q-4 -30 -10 -44 M${a + w * f + 6} 4 q2 -24 8 -36`}
          stroke={P.clump}
          strokeWidth={3}
          strokeLinecap="round"
          fill="none"
        />
      ))}
    </g>
  );
});
