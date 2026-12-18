import { memo, useId } from 'react';
import { Dust, SparkBurst } from '../../fx';
import { ink, PROP_IN as IN, PROP_OUT as OUT, shade, tint } from '../../style';
import { Dog, Firework, Person } from '../canyon/home';
import { bump, clamp01, easeOut, noise, since } from '../sceneKit';
import { eventTime, type ObstacleProps } from '../types';
import { BLUE, CREAM, P, RED, WOOD_DARK, YELLOW } from './kit';
import { BALLOON } from './layout';

// ---------- Level 48 (boss): the balloon over the fair ----------
// board (he has climbed into the basket) → gust (the wind snaps the tether and away it goes with
// him; dusk falls) → fireworks (the fair's fireworks burst all round as he steers between them)
// → land (it bumps down in his own backyard; his family comes out) → out (he hops out) → ribbon
// (they pin a blue ribbon on him).

const STRIPES = [RED, YELLOW, BLUE, CREAM];
const BASKET = '#c8965a';

/** The envelope (lined): striped gores down to a narrow neck, its top at (0, 0) of its middle. */
const Envelope = memo(function Envelope() {
  const r = BALLOON.r;
  const neck = BALLOON.rise - 200;
  const outline = `M0 ${-r} C${r * 1.25} ${-r} ${r * 1.2} ${r * 0.5} ${r * 0.28} ${neck} L${-r * 0.28} ${neck} C${-r * 1.2} ${r * 0.5} ${-r * 1.25} ${-r} 0 ${-r} Z`;
  const gores = [-0.75, -0.25, 0.25, 0.75];
  return (
    <g>
      <path d={outline} fill={STRIPES[0]} />
      {gores.map((g, i) => (
        <path
          key={g}
          d={`M0 ${-r} C${r * 1.25 * g} ${-r} ${r * 1.2 * g} ${r * 0.5} ${r * 0.28 * g} ${neck} L${r * 0.28 * (g + 0.25)} ${neck} C${r * 1.2 * (g + 0.25)} ${r * 0.5} ${r * 1.25 * (g + 0.25)} ${-r} 0 ${-r} Z`}
          fill={STRIPES[(i + 1) % STRIPES.length]}
        />
      ))}
      <path
        d={`M${r * 0.15} ${-r * 0.85} Q${r * 0.85} ${-r * 0.7} ${r * 0.82} ${r * 0.05}`}
        fill="none"
        stroke="#ffffff"
        strokeWidth={8}
        strokeLinecap="round"
        opacity={0.45}
      />
      <path
        d={`M${-r * 0.9} ${-r * 0.1} Q${-r * 0.8} ${r * 0.5} ${-r * 0.35} ${neck - 20}`}
        fill="none"
        stroke="#000"
        strokeWidth={14}
        opacity={0.12}
        strokeLinecap="round"
      />
      <path d={outline} fill="none" {...ink(OUT)} />
    </g>
  );
});

/** The wicker basket (lined), its floor at (0, 0); `front` draws only the front wall. */
function Basket({ front }: { front: boolean }) {
  if (!front) {
    return (
      <rect
        x={-50}
        y={-62}
        width={100}
        height={66}
        rx={6}
        fill={shade(BASKET, 0.35)}
        {...ink(OUT)}
      />
    );
  }
  return (
    <g>
      <rect x={-54} y={-60} width={108} height={66} rx={8} fill={BASKET} {...ink(OUT)} />
      <rect
        x={-58}
        y={-66}
        width={116}
        height={12}
        rx={6}
        fill={tint(BASKET, 0.3)}
        {...ink(IN + 0.5)}
      />
      <path
        d="M-40 -48 V2 M-20 -48 V2 M0 -48 V2 M20 -48 V2 M40 -48 V2"
        stroke={shade(BASKET, 0.25)}
        strokeWidth={2.4}
      />
      <path d="M-54 -30 H54 M-54 -12 H54" stroke={shade(BASKET, 0.2)} strokeWidth={2} />
    </g>
  );
}

/** Where the basket floor is (local x, px up) and whether it's flying. */
function basketAt(p: ObstacleProps) {
  const board = eventTime(p.events, 'board');
  const out = eventTime(p.events, 'out');
  if (p.t < board) return { x: BALLOON.start, lift: 0, sway: 0 };
  const t = Math.min(p.t, out);
  const h = p.heroAt(t);
  const v = p.heroAt(t + 60).x - p.heroAt(t - 60).x;
  return { x: h.x, lift: h.lift - BALLOON.floor, sway: Math.max(-8, Math.min(8, -v * 0.08)) };
}

/** Where the fireworks burst, from where he is at 'fireworks' (dx), how high, and when. */
const BURSTS = [
  { dx: 260, y: -520, at: 100, color: '#ffd35a' },
  { dx: -120, y: -560, at: 500, color: '#ff70a6' },
  { dx: 520, y: -470, at: 800, color: '#43e0cf' },
  { dx: 760, y: -580, at: 1250, color: '#a07bff' },
  { dx: 1000, y: -500, at: 1700, color: '#ff8a3c' },
  { dx: 1300, y: -560, at: 2300, color: '#ffd35a' },
  { dx: 1120, y: -600, at: 2900, color: '#ff70a6' },
  { dx: 1460, y: -500, at: 3400, color: '#43e0cf' },
  { dx: 1250, y: -560, at: 3900, color: '#a07bff' },
];

/** His house's back porch (painted), with its light on. */
const Backyard = memo(function Backyard() {
  const [a, b] = BALLOON.house;
  return (
    <g>
      <rect x={a} y={-260} width={b - a} height={260} fill={P.house} />
      <rect x={a} y={-260} width={50} height={260} fill={P.houseShade} />
      <path d={`M${a - 40} -256 L${(a + b) / 2} -390 L${b + 40} -256 Z`} fill={P.roof} />
      <path
        d={`M${a - 40} -256 L${(a + b) / 2} -390 L${(a + b) / 2 - 10} -256 Z`}
        fill={P.roofShade}
      />
      <rect x={a + 70} y={-200} width={70} height={60} rx={3} fill={P.window} />
      <rect x={b - 130} y={-200} width={70} height={60} rx={3} fill={P.window} />
      <rect x={a + 160} y={-120} width={70} height={110} rx={3} fill={WOOD_DARK} />
      <rect x={a - 30} y={-14} width={b - a + 60} height={14} fill={P.wood} />
      {/* The picket fence along the yard. */}
      <g fill={CREAM}>
        {Array.from({ length: 12 }, (_, i) => (
          <path key={i} d={`M${a - 420 + i * 30} 0 v-70 l9 -10 l9 10 v70 Z`} />
        ))}
        <rect x={a - 424} y={-52} width={360} height={8} />
      </g>
    </g>
  );
});

export function BalloonBack(p: ObstacleProps) {
  const id = useId();
  const gust = since(p, 'gust');
  const night = clamp01(gust / 2500) * 0.7;
  const fw = eventTime(p.events, 'fireworks');
  const fx = Number.isFinite(fw) ? p.heroAt(fw).x : 0;
  const b = basketAt(p);
  return (
    <g>
      <defs>
        <linearGradient
          id={`${id}night`}
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1={-900}
          x2="0"
          y2={400}
        >
          <stop offset="0" stopColor="#1a1850" />
          <stop offset="0.75" stopColor="#4a3a7a" />
          <stop offset="1" stopColor="#ff9a6a" />
        </linearGradient>
      </defs>
      {night > 0 && (
        <rect
          x={-1200}
          y={-1000}
          width={4400}
          height={1400}
          fill={`url(#${id}night)`}
          opacity={night}
        />
      )}
      {night > 0.3 &&
        Array.from({ length: 30 }, (_, i) => (
          <circle
            key={i}
            cx={-700 + noise(i, 2) * 3200}
            cy={-640 + noise(i, 4) * 300}
            r={1.5 + noise(i, 6) * 1.5}
            fill="#fff8d0"
            opacity={(night - 0.3) * 2 * (0.6 + 0.4 * Math.sin(p.t / 300 + i))}
          />
        ))}
      {Number.isFinite(fw) &&
        BURSTS.map((f, i) => (
          <Firework key={i} x={fx + f.dx} y={f.y} dt={p.t - fw - f.at} color={f.color} />
        ))}
      <Backyard />
      {/* The stake and its tether, snapped once the gust takes it. */}
      <g transform={`translate(${BALLOON.start - 110} 0)`}>
        <path d="M0 0 V-30" stroke={WOOD_DARK} strokeWidth={8} />
        {gust < 0 ? (
          <path
            d={`M0 -26 Q50 -10 ${b.x - BALLOON.start + 60} ${-30 - b.lift}`}
            stroke="#d8c080"
            strokeWidth={4}
            fill="none"
          />
        ) : (
          <path
            d={`M0 -26 q${20 + 10 * Math.sin(p.t / 80)} -30 ${30} -50`}
            stroke="#d8c080"
            strokeWidth={4}
            fill="none"
          />
        )}
      </g>
      {/* The envelope and its ropes, swaying with the basket. */}
      <g
        transform={`translate(${b.x.toFixed(1)} ${(-b.lift).toFixed(1)}) rotate(${b.sway.toFixed(1)})`}
      >
        <path
          d={`M-50 -62 L${-BALLOON.r * 0.28} -200 M50 -62 L${BALLOON.r * 0.28} -200`}
          stroke={WOOD_DARK}
          strokeWidth={3}
        />
        <g transform={`translate(0 ${-BALLOON.rise})`}>
          <Envelope />
        </g>
        {/* The burner's flame. */}
        {gust > 0 && (
          <path
            d={`M-10 -204 Q0 ${-240 - 12 * Math.abs(Math.sin(p.t / 70))} 10 -204 Z`}
            fill="#ffb03a"
            {...ink(1.4)}
          />
        )}
        <Basket front={false} />
      </g>
      <Dust x={BALLOON.start} y={0} dt={gust} ms={700} size={1} color={tint(P.midway, 0.2)} />
    </g>
  );
}

export function BalloonFront(p: ObstacleProps) {
  const b = basketAt(p);
  const land = since(p, 'land');
  const ribbon = since(p, 'ribbon');
  const squash = bump(land, 300);
  const [a] = BALLOON.house;
  const home = land > 0;
  return (
    <g>
      <g
        transform={`translate(${b.x.toFixed(1)} ${(-b.lift).toFixed(1)}) rotate(${b.sway.toFixed(1)}) scale(${1 + 0.08 * squash} ${1 - 0.1 * squash})`}
      >
        <Basket front />
      </g>
      <Dust x={b.x} y={0} dt={land} ms={700} size={1} color="#c8d890" />
      {/* His family comes out onto the lawn, and the dog bounds over. */}
      {home && (
        <g>
          <Person x={a + 100 - 60 * easeOut(clamp01(land / 800))} wave={0} t={p.t} look={0} />
          <Person x={a + 170 - 50 * easeOut(clamp01(land / 900))} wave={1.4} t={p.t} look={1} />
          <Dog x={a + 60 - 90 * easeOut(clamp01(land / 1000))} t={p.t} run={land < 1000} />
        </g>
      )}
      {/* The blue ribbon pinned on his chest. */}
      {ribbon > 0 && (
        <g
          transform={`translate(${(p.heroX + 4).toFixed(1)} ${(-(p.heroLift + 112)).toFixed(1)}) scale(${easeOut(clamp01(ribbon / 250))})`}
        >
          <path d="M-6 6 L-12 26 L-4 22 L0 30 L4 12 Z" fill={BLUE} {...ink(1.6)} />
          <path d="M6 6 L12 26 L4 22 L0 30 L-4 12 Z" fill={shade(BLUE, 0.2)} {...ink(1.6)} />
          <circle r={11} fill={BLUE} {...ink(2)} />
          <circle r={5} fill={YELLOW} />
        </g>
      )}
      <SparkBurst x={p.heroX} y={-(p.heroLift + 120)} dt={ribbon} count={10} />
    </g>
  );
}
