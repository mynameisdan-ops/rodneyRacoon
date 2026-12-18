import { INK, ink, PROP_IN as IN, PROP_OUT as OUT, shade, tint } from '../../style';
import { SAND } from '../canyon/kit';
import { clamp01, lerp } from '../sceneKit';
import { Twister } from '../twister';

/** His ball (lined): a beach ball in red, white, yellow and blue, turned by `spin` degrees. */
export function Ball({
  x,
  y,
  spin = 0,
  r = 26,
}: {
  x: number;
  y: number;
  spin?: number;
  r?: number;
}) {
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}>
      <ellipse
        cx={0}
        cy={r + 2}
        rx={r * 0.9}
        ry={5}
        fill="#1a2a10"
        opacity={y > -r - 4 ? 0.2 : 0}
      />
      <g transform={`rotate(${spin.toFixed(1)})`}>
        <circle r={r} fill="#ffffff" />
        <path d={`M0 0 L0 ${-r} A${r} ${r} 0 0 1 ${r * 0.87} ${-r * 0.5} Z`} fill="#e8402e" />
        <path d={`M0 0 L${r * 0.87} ${r * 0.5} A${r} ${r} 0 0 1 0 ${r} Z`} fill="#3a86ff" />
        <path
          d={`M0 0 L${-r * 0.87} ${r * 0.5} A${r} ${r} 0 0 1 ${-r * 0.87} ${-r * 0.5} Z`}
          fill="#ffd23f"
        />
        <circle r={r * 0.2} fill="#ffffff" {...ink(IN)} />
      </g>
      <path
        d={`M${r * 0.2} ${r * 0.95} A${r} ${r} 0 0 0 ${r * 0.95} ${r * 0.1} L${r * 0.6} ${r * 0.1} A${r * 0.65} ${r * 0.65} 0 0 1 ${r * 0.1} ${r * 0.62} Z`}
        fill={shade('#ffffff', 0.4)}
        opacity={0.35}
      />
      <circle r={r} fill="none" {...ink(OUT)} />
      <ellipse
        cx={-r * 0.4}
        cy={-r * 0.45}
        rx={r * 0.22}
        ry={r * 0.13}
        fill="#ffffff"
        opacity={0.85}
        transform={`rotate(-35 ${-r * 0.4} ${-r * 0.45})`}
      />
    </g>
  );
}

/**
 * The twister carrying him (the level-40 funnel with a silly face), its foot at (x, -foot), and
 * swirls of dust whirling round it; `s` sizes it.
 */
export function CarryTwister({
  x,
  foot,
  s,
  t,
  rider,
}: {
  x: number;
  foot: number;
  s: number;
  t: number;
  /** How high his feet are inside it (px above its foot), or undefined when he isn't in it. */
  rider?: number;
}) {
  // Its face stays clear of him: high up while he's low in it, below him once he rides the top.
  const face = rider === undefined ? 0.72 : lerp(0.82, 0.4, clamp01((rider - 110) / 110));
  return (
    <g transform={`translate(${x.toFixed(1)} ${(-foot).toFixed(1)})`}>
      <Twister t={t} s={s} face={face} />
    </g>
  );
}

/**
 * Streaks of dust whirling past him in front (drawn over the hero, so he reads as caught up in
 * the wind, not standing in front of it): short light arcs sweeping round his middle and legs.
 */
export function Swirl({ x, lift, t, k = 1 }: { x: number; lift: number; t: number; k?: number }) {
  if (k <= 0.01) return null;
  const y = -lift - 80;
  return (
    <g opacity={0.85 * clamp01(k)} strokeLinecap="round" fill="none">
      {[0, 1, 2].map((i) => {
        // Each streak sweeps across the front, left to right, and starts again.
        const u = (((t / 420 + i / 3) % 1) + 1) % 1;
        const w = 100;
        const cx = x - w + 2 * w * u;
        const dy = [-40, 10, 56][i]!;
        const len = 46 * Math.sin(Math.PI * u);
        return (
          <path
            key={i}
            d={`M${(cx - len).toFixed(1)} ${(y + dy - 6).toFixed(1)} Q${cx.toFixed(1)} ${(y + dy + 8).toFixed(1)} ${(cx + len).toFixed(1)} ${(y + dy - 2).toFixed(1)}`}
            stroke={i === 1 ? SAND : tint(SAND, 0.5)}
            strokeWidth={7}
          />
        );
      })}
    </g>
  );
}

/** His ball whirling round the twister at the height of his head (behind it half the time). */
export function OrbitBall({
  x,
  lift,
  t,
  front,
}: {
  x: number;
  lift: number;
  t: number;
  front: boolean;
}) {
  const a = t / 240;
  if (Math.sin(a) > 0 !== front) return null;
  return (
    <Ball
      x={x + 120 * Math.cos(a)}
      y={-lift - 200 + 26 * Math.sin(a)}
      spin={(t * 0.6) % 360}
      r={22}
    />
  );
}

/** Leaves blown along on the wind (right to left), `k` 0..1 how many. */
export function BlownLeaves({ t, k, width = 1280 }: { t: number; k: number; width?: number }) {
  if (k <= 0) return null;
  const n = Math.round(12 * clamp01(k));
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const speed = 0.9 + (0.5 * ((i * 37) % 10)) / 10;
        const x = width + 100 - ((t * speed + i * 173) % (width + 200));
        const y = -120 - ((i * 61) % 380) + 24 * Math.sin(t / 160 + i);
        return (
          <path
            key={i}
            d="M0 0 Q5 -5 12 0 Q5 5 0 0 Z"
            fill={i % 3 === 0 ? '#e8a040' : i % 3 === 1 ? '#6aa85a' : '#a4dc78'}
            stroke={INK}
            strokeWidth={1.4}
            transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${((t / 4 + i * 50) % 360).toFixed(0)}) scale(1.6)`}
          />
        );
      })}
    </g>
  );
}
