import { memo } from 'react';
import { Dust, SparkBurst } from '../../fx';
import { ink, PROP_OUT as OUT, shade, tint } from '../../style';
import { clamp01, easeIn, easeOut, rollAngle, since } from '../sceneKit';
import { eventTime, type ObstacleProps } from '../types';
import { IRON, P, YELLOW } from './kit';
import { FERRIS } from './layout';
import { Pond, Splash } from './parts';

// ---------- Level 45: the runaway Ferris wheel ----------
// pop (it pops off its stand, drops and comes rolling at him) → inside (it has scooped him up:
// he runs inside it like a hamster wheel, rolling it along) → splash (he steers it into the pond)
// → out (he leaps out over the rim; it settles in the water).

const R = FERRIS.r;
const RIM = '#5a6ab8';
const PANELS = ['#e8584a', '#ffc94a', '#3aa86a', '#3a8ee0', '#e07ac0', '#ff8a3c'];
const STAND_H = 60;

/** The wheel's spokes, colored panels and light bulbs, at the origin (turned by the caller). */
const Spokes = memo(function Spokes() {
  const n = 12;
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const a0 = (i / n) * Math.PI * 2;
        const a1 = ((i + 1) / n) * Math.PI * 2;
        const r = R - 14;
        return (
          <path
            key={i}
            d={`M0 0 L${(Math.cos(a0) * r).toFixed(1)} ${(Math.sin(a0) * r).toFixed(1)} L${(Math.cos(a1) * r).toFixed(1)} ${(Math.sin(a1) * r).toFixed(1)} Z`}
            fill={PANELS[i % PANELS.length]}
            opacity={i % 2 ? 0.35 : 0.22}
          />
        );
      })}
      <g {...ink(4)}>
        {Array.from({ length: n }, (_, i) => {
          const a = (i / n) * Math.PI * 2;
          return (
            <path
              key={i}
              d={`M0 0 L${(Math.cos(a) * R).toFixed(1)} ${(Math.sin(a) * R).toFixed(1)}`}
            />
          );
        })}
      </g>
      <g stroke={tint(RIM, 0.4)} strokeWidth={2}>
        {Array.from({ length: n }, (_, i) => {
          const a = (i / n) * Math.PI * 2;
          return (
            <path
              key={i}
              d={`M0 0 L${(Math.cos(a) * R).toFixed(1)} ${(Math.sin(a) * R).toFixed(1)}`}
            />
          );
        })}
      </g>
      <circle r={R * 0.62} fill="none" stroke={RIM} strokeWidth={5} />
      <circle r={R * 0.62} fill="none" stroke={tint(RIM, 0.3)} strokeWidth={3} />
      <circle r={22} fill={YELLOW} {...ink(OUT)} />
      <circle r={8} fill={IRON} />
    </g>
  );
});

/** The rim (lined, with bulbs), or only its lower half (`lower`) to draw in front of him. */
const Rim = memo(function Rim({ lower }: { lower: boolean }) {
  const d = lower
    ? `M${-R} 0 A${R} ${R} 0 0 0 ${R} 0`
    : `M${-R} 0 A${R} ${R} 0 1 1 ${R} 0 A${R} ${R} 0 1 1 ${-R} 0`;
  return (
    <g fill="none">
      <path d={d} stroke="#1a1220" strokeWidth={16 + 2 * OUT} />
      <path d={d} stroke={RIM} strokeWidth={16} />
      <path d={d} stroke={tint(RIM, 0.35)} strokeWidth={4} transform="translate(0 -3)" />
    </g>
  );
});

/** Bulbs round the rim, turned with it (drawn front and back alike). */
function Bulbs({ t, lower }: { t: number; lower: boolean }) {
  const n = 24;
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2;
        const y = Math.sin(a) * R;
        if (lower !== y > 0) return null;
        const on = (Math.floor(t / 160) + i) % 3 !== 0;
        return (
          <circle
            key={i}
            cx={(Math.cos(a) * R).toFixed(1)}
            cy={y.toFixed(1)}
            r={4.5}
            fill={on ? '#fff3a0' : '#c8b060'}
          />
        );
      })}
    </g>
  );
}

/** Where the wheel's middle is (local x, y) at the moment. */
function wheelAt(p: ObstacleProps) {
  const pop = eventTime(p.events, 'pop');
  const inside = eventTime(p.events, 'inside');
  const out = eventTime(p.events, 'out');
  const ground = -R - 8;
  if (p.t < pop) return { x: FERRIS.stand, y: ground - STAND_H };
  if (p.t < pop + 300) {
    return { x: FERRIS.stand, y: ground - STAND_H * (1 - easeIn((p.t - pop) / 300)) };
  }
  if (p.t < inside) {
    const to = p.heroAt(inside).x;
    const k = (p.t - pop - 300) / (inside - pop - 300);
    return { x: FERRIS.stand + (to - FERRIS.stand) * k, y: ground };
  }
  if (p.t < out) return { x: p.heroX, y: ground };
  const at = p.heroAt(out).x;
  return { x: at, y: ground + 46 * easeOut(clamp01((p.t - out) / 900)) };
}

export function FerrisWheelBack(p: ObstacleProps) {
  const w = wheelAt(p);
  const spin = rollAngle(w.x - FERRIS.stand, R);
  const pop = since(p, 'pop');
  return (
    <g>
      <Pond a={FERRIS.pond[0]} b={FERRIS.pond[1]} />
      {/* The stand it popped off: an A-frame and a ticket booth. */}
      <g transform={`translate(${FERRIS.stand} 0)`}>
        <path
          d={`M-90 0 L0 ${-R - 8 - STAND_H} L90 0 M-50 -60 H50`}
          stroke={shade(RIM, 0.25)}
          strokeWidth={12}
          fill="none"
        />
        <rect x={110} y={-80} width={70} height={80} fill={P.canvas} />
        <path d="M104 -80 H186 L176 -100 H114 Z" fill="#e8584a" />
      </g>
      <SparkBurst x={FERRIS.stand} y={-R - 8 - STAND_H} dt={pop} count={12} />
      <g transform={`translate(${w.x.toFixed(1)} ${w.y.toFixed(1)}) rotate(${spin.toFixed(1)})`}>
        <Spokes />
        <Rim lower={false} />
        <Bulbs t={p.t} lower={false} />
        <Bulbs t={p.t} lower />
      </g>
    </g>
  );
}

export function FerrisWheelFront(p: ObstacleProps) {
  const w = wheelAt(p);
  const spin = rollAngle(w.x - FERRIS.stand, R);
  const pop = since(p, 'pop');
  const splash = since(p, 'splash');
  const rolling = pop > 300 && splash < 0;
  return (
    <g>
      {/* Its lower rim passes in front of him (it turns, but the front half stays the front). */}
      <g transform={`translate(${w.x.toFixed(1)} ${w.y.toFixed(1)})`}>
        <g transform={`rotate(${spin.toFixed(1)})`}>
          <Bulbs t={p.t} lower />
        </g>
        <Rim lower />
      </g>
      <Dust x={FERRIS.stand} y={0} dt={pop - 300} ms={600} size={1.2} color={tint(P.midway, 0.2)} />
      {rolling && (
        <Dust
          x={w.x + (p.state === 'pop' ? 120 : -120)}
          y={0}
          dt={p.t % 280}
          ms={280}
          size={0.45}
          color="#d8c890"
        />
      )}
      <Splash x={w.x} y={0} dt={splash} size={1.4} ms={900} />
      <Splash x={w.x + 40} y={0} dt={since(p, 'out') - 200} size={0.7} ms={700} />
    </g>
  );
}
