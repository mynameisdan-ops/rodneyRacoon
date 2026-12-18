import { memo, useId } from 'react';
import { Dust, SparkBurst } from '../../fx';
import { ink, PROP_IN as IN, PROP_OUT as OUT, shade, tint } from '../../style';
import { since } from '../sceneKit';
import { eventTime, type ObstacleProps } from '../types';
import { CREAM, IRON, P, RED, YELLOW } from './kit';
import { COASTER } from './layout';

// ---------- Level 47: the coaster loop ----------
// loose (at sunset the empty car breaks free, whips round the loop and comes rattling down to
// him) → ride (he has jumped in; it climbs to where the track is broken, flies the gap and lands
// on the far side) → stop (it runs into the station; he hops out).

const { loop, seat, high } = COASTER;
const [U0, U1] = COASTER.rampUp;
const [G0, G1] = COASTER.gap;
const [D0, D1] = COASTER.rampDown;
/** Where the empty car comes from, off to the left. */
const ENTRY = -520;
const LOOP_LEN = 2 * Math.PI * loop.r;
const RAIL = '#e8484a';

/** The track's height (px up) at local x, or null over the gap. */
function trackAt(x: number): number | null {
  if (x < U0) return 0;
  if (x < U1) return (high * (x - U0)) / (U1 - U0);
  if (x < G1) return null;
  if (x < D1) return high * (1 - (x - D0) / (D1 - D0));
  return 0;
}

/** The track (lined rails on painted trestles): the loop, the ramps, the gap and the station. */
const Track = memo(function Track() {
  const id = useId();
  const pts = (a: number, b: number) => {
    let d = '';
    for (let x = a; x <= b; x += 20) d += `${d ? 'L' : 'M'}${x} ${-(trackAt(x) ?? 0)}`;
    return d;
  };
  const rail = [pts(ENTRY - 400, G0), pts(G1, 2400)].join(' ');
  const loopPath = `M${loop.x} 0 A${loop.r} ${loop.r} 0 1 0 ${loop.x} ${-2 * loop.r} A${loop.r} ${loop.r} 0 1 0 ${loop.x} 0`;
  return (
    <g>
      <defs>
        <linearGradient id={`${id}wood`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c8a070" />
          <stop offset="1" stopColor="#8a6440" />
        </linearGradient>
      </defs>
      {/* The trestles under the raised track, and the loop's frame. */}
      <g stroke={`url(#${id}wood)`} strokeWidth={8}>
        {Array.from({ length: 30 }, (_, i) => {
          const x = U0 + 20 + i * 40;
          const h = trackAt(x);
          if (h === null || h < 12 || x > D1) return null;
          return <path key={i} d={`M${x} 0 V${-h} M${x - 16} 0 L${x} ${-h}`} />;
        })}
        <path d={`M${loop.x - 120} 0 L${loop.x} ${-loop.r} L${loop.x + 120} 0`} fill="none" />
      </g>
      {/* The broken ends hanging over the gap. */}
      <path
        d={`M${G0} ${-high} l18 40 M${G0 - 10} ${-high + 4} l2 50`}
        stroke="#8a6440"
        strokeWidth={6}
        strokeLinecap="round"
      />
      <path d={`M${G1} ${-high} l-16 46`} stroke="#8a6440" strokeWidth={6} strokeLinecap="round" />
      {/* Sleepers along the ground track. */}
      <g stroke="#8a6440" strokeWidth={6}>
        {Array.from({ length: 70 }, (_, i) => {
          const x = ENTRY - 380 + i * 50;
          const h = trackAt(x);
          if (h === null || h > 2) return null;
          return <path key={i} d={`M${x - 10} -2 H${x + 10}`} />;
        })}
      </g>
      <g fill="none">
        <path d={loopPath} stroke="#1a1220" strokeWidth={10 + 2 * OUT} />
        <path d={loopPath} stroke={RAIL} strokeWidth={10} />
        <path d={rail} stroke="#1a1220" strokeWidth={10 + 2 * OUT} strokeLinejoin="round" />
        <path d={rail} stroke={RAIL} strokeWidth={10} strokeLinejoin="round" />
        <path d={rail} stroke={tint(RAIL, 0.4)} strokeWidth={3} transform="translate(0 -3)" />
      </g>
      {/* The station: a platform and a striped roof. */}
      <g transform={`translate(${COASTER.station[0]} 0)`}>
        <rect x={60} y={-36} width={170} height={36} fill="#b88a5a" />
        <path d="M60 -36 V-210 M230 -36 V-210" stroke="#8a6440" strokeWidth={10} />
        <path d="M30 -200 H260 L230 -240 H60 Z" fill={CREAM} />
        {[60, 116, 172].map((x) => (
          <path key={x} d={`M${x} -240 h30 l4 40 h-34 Z`} fill={RED} />
        ))}
      </g>
    </g>
  );
});

/** The coaster car (lined): red, a yellow stripe, a lap bar, and wheels on the rail. */
const Car = memo(function Car() {
  return (
    <g>
      <circle cx={-36} cy={-6} r={9} fill={IRON} {...ink(IN)} />
      <circle cx={36} cy={-6} r={9} fill={IRON} {...ink(IN)} />
      <path
        d="M-66 -12 L-60 -64 Q-58 -72 -48 -72 H40 Q64 -70 72 -40 L70 -12 Z"
        fill={RED}
        {...ink(OUT)}
      />
      <path d="M-62 -34 H70" stroke={YELLOW} strokeWidth={8} />
      <path d="M-58 -62 H40" stroke={tint(RED, 0.45)} strokeWidth={5} strokeLinecap="round" />
      <path d="M-66 -12 H70 L70 -22 H-65 Z" fill={shade(RED, 0.3)} />
      <circle cx={58} cy={-50} r={6} fill="#fff3a0" {...ink(1.2)} />
    </g>
  );
});

/** Where the car is: running the loop before he boards, under him while he rides, then parked. */
function carAt(p: ObstacleProps): { x: number; y: number; rot: number } {
  const loose = eventTime(p.events, 'loose');
  const ride = eventTime(p.events, 'ride');
  const stop = eventTime(p.events, 'stop');
  if (p.t < loose) return { x: ENTRY - 200, y: 0, rot: 0 };
  if (p.t < ride) {
    const board = p.heroAt(ride).x;
    const before = loop.x - ENTRY;
    const len = before + LOOP_LEN + (board - loop.x);
    const s = (len * (p.t - loose)) / (ride - loose);
    if (s < before) return { x: ENTRY + s, y: 0, rot: 0 };
    if (s < before + LOOP_LEN) {
      const th = (s - before) / loop.r;
      return {
        x: loop.x + loop.r * Math.sin(th),
        y: -loop.r + loop.r * Math.cos(th),
        rot: (-th * 180) / Math.PI,
      };
    }
    return { x: loop.x + (s - before - LOOP_LEN), y: 0, rot: 0 };
  }
  const t = Math.min(p.t, stop);
  const h = p.heroAt(t);
  // Parked in the station: level on the track.
  if (p.t >= stop) return { x: h.x, y: 0, rot: 0 };
  const a = p.heroAt(t - 40);
  const b = p.heroAt(t + 40);
  const slope = (Math.atan2(-(b.lift - a.lift), b.x - a.x || 1) * 180) / Math.PI;
  return { x: h.x, y: -(h.lift - seat), rot: Math.max(-35, Math.min(35, slope)) };
}

export function CoasterBack() {
  const id = useId();
  return (
    <g>
      {/* Sunset glow over the fair. */}
      <defs>
        <linearGradient
          id={`${id}dusk`}
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1={-900}
          x2="0"
          y2={40}
        >
          <stop offset="0" stopColor="#ff7a4a" stopOpacity={0.4} />
          <stop offset="0.7" stopColor="#ffb060" stopOpacity={0.25} />
          <stop offset="1" stopColor="#ffb060" stopOpacity={0} />
        </linearGradient>
      </defs>
      <rect x={-1200} y={-1000} width={4200} height={1040} fill={`url(#${id}dusk)`} />
      <Track />
    </g>
  );
}

export function CoasterFront(p: ObstacleProps) {
  const c = carAt(p);
  const loose = since(p, 'loose');
  const ride = eventTime(p.events, 'ride');
  const airborne = p.t > ride && trackAt(p.heroX) === null;
  const fast = p.state === 'loose' || (p.state === 'ride' && !airborne);
  return (
    <g>
      {loose > 0 && fast && <SparkBurst x={c.x - 40} y={c.y} dt={p.t % 220} ms={220} count={5} />}
      <g transform={`translate(${c.x.toFixed(1)} ${c.y.toFixed(1)}) rotate(${c.rot.toFixed(1)})`}>
        <Car />
      </g>
      <Dust
        x={COASTER.station[0] + 80}
        y={-10}
        dt={since(p, 'stop')}
        ms={600}
        size={0.7}
        color={tint(P.midway, 0.2)}
      />
    </g>
  );
}
