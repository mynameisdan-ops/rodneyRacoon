import { memo } from 'react';
import { Dust } from '../../fx';
import { ink, PROP_IN as IN, PROP_OUT as OUT, shade, tint } from '../../style';
import { circles, clamp01, easeOut, noise, rollAngle, since } from '../sceneKit';
import { eventTime, type ObstacleProps } from '../types';
import { MUD, P, WOOD, WOOD_DARK } from './kit';
import { HAY } from './layout';
import { HayRoll } from './parts';

// ---------- Level 44: the piglet stampede ----------
// escape (the prize piglets burst out of their pen and stampede down the midway) → roll (a big
// hay bale they knocked loose comes rolling up behind him) → ride (he has landed on top and runs
// on it as it rolls) → off (he jumps clear; it rolls to a stop by the mud, where the piglets wallow).

const PINK = '#ffaab8';
const PIGLETS = 5;
/** How fast the bale rolls up to him, px/ms. */
const ROLL = 0.65;

/** A piglet (lined), facing right, trotting (`step` swings its legs). */
const Piglet = memo(function Piglet({ step }: { step: number }) {
  const l = 6 * step;
  return (
    <g>
      <path
        d={`M-14 -10 l${-l} 14 M14 -10 l${l} 14 M-6 -10 l${l} 14 M6 -10 l${-l} 14`}
        {...ink(7)}
        strokeLinecap="round"
      />
      <path
        d={`M-14 -10 l${-l} 14 M14 -10 l${l} 14 M-6 -10 l${l} 14 M6 -10 l${-l} 14`}
        stroke={shade(PINK, 0.15)}
        strokeWidth={7 - 2 * IN}
        strokeLinecap="round"
      />
      <path d="M-24 -24 q-10 -4 -8 -12 q6 2 2 8" fill="none" {...ink(2.2)} />
      <ellipse cx={0} cy={-22} rx={26} ry={17} fill={PINK} {...ink(OUT)} />
      <path d="M-20 -14 Q0 -4 20 -14 Q10 -8 0 -8 Q-10 -8 -20 -14 Z" fill={shade(PINK, 0.2)} />
      <path d="M14 -38 l4 -12 l8 10 Z" fill={shade(PINK, 0.15)} {...ink(IN)} />
      <ellipse cx={26} cy={-22} rx={7} ry={8} fill={tint(PINK, 0.3)} {...ink(IN + 0.3)} />
      <circle cx={25} cy={-24} r={1.5} fill="#7a3a4a" />
      <circle cx={28} cy={-20} r={1.5} fill="#7a3a4a" />
      <circle cx={16} cy={-30} r={2.6} fill="#2a1a22" />
      <ellipse cx={-4} cy={-30} rx={8} ry={3.4} fill={tint(PINK, 0.5)} opacity={0.7} />
    </g>
  );
});

/** Where the bale is (local x) at the moment. */
function baleAt(p: ObstacleProps) {
  const ride = eventTime(p.events, 'ride');
  const off = eventTime(p.events, 'off');
  if (p.t < ride) return p.heroAt(ride).x - ROLL * (ride - p.t);
  if (p.t < off) return p.heroX;
  const from = p.heroAt(off).x;
  return from + (HAY.stop - from) * easeOut(clamp01((p.t - off) / 700));
}

export function HayRideBack(p: ObstacleProps) {
  const escape = since(p, 'escape');
  const burst = easeOut(clamp01(escape / 250));
  const [m0, m1] = HAY.mud;
  return (
    <g>
      {/* The mud wallow at the end. */}
      <ellipse cx={(m0 + m1) / 2} cy={8} rx={(m1 - m0) / 2 + 10} ry={26} fill={shade(MUD, 0.2)} />
      <ellipse cx={(m0 + m1) / 2} cy={6} rx={(m1 - m0) / 2} ry={20} fill={MUD} />
      <ellipse cx={(m0 + m1) / 2 - 30} cy={2} rx={50} ry={6} fill={tint(MUD, 0.35)} opacity={0.6} />
      {/* The prize pen, its gate flung open, and the blue-ribbon sign. */}
      <g transform={`translate(${HAY.pen} 0)`}>
        {[-150, -110, -70, -30].map((x) => (
          <rect key={x} x={x} y={-70} width={10} height={70} fill={WOOD_DARK} />
        ))}
        <rect x={-156} y={-60} width={130} height={8} fill={WOOD} />
        <rect x={-156} y={-30} width={130} height={8} fill={WOOD} />
        <g transform={`translate(-26 0) rotate(${-80 * burst} 0 -35)`}>
          <rect x={0} y={-60} width={70} height={8} fill={WOOD} />
          <rect x={0} y={-30} width={70} height={8} fill={WOOD} />
          <rect x={62} y={-66} width={8} height={66} fill={WOOD_DARK} />
        </g>
        <circle cx={-90} cy={-90} r={14} fill="#3a7ee0" />
        <circle cx={-90} cy={-90} r={6} fill="#ffc94a" />
      </g>
    </g>
  );
}

export function HayRideFront(p: ObstacleProps) {
  const escape = since(p, 'escape');
  const off = since(p, 'off');
  const x = baleAt(p);
  const settle = eventTime(p.events, 'off') + 700;
  const [m0, m1] = HAY.mud;
  // Mud flying when the bale stops at the wallow.
  const dt = p.t - settle;
  const blobs =
    dt > 0 && dt < 700
      ? Array.from({ length: 10 }, (_, i) => ({
          x: m0 + 20 + (noise(i, 3) - 0.3) * 0.4 * dt,
          y: -0.5 * dt * (0.4 + noise(i, 5)) + 0.0012 * dt * dt,
          r: 6 + 6 * noise(i, 7),
        }))
      : [];
  return (
    <g>
      {escape > 0 &&
        Array.from({ length: PIGLETS }, (_, i) => {
          const run = escape - i * 140;
          if (run < 0) return null;
          const home = m0 + 30 + i * ((m1 - m0 - 60) / (PIGLETS - 1));
          const px = Math.min(HAY.pen + 0.5 * run, home);
          const there = px >= home;
          const hop = there
            ? 3 * Math.abs(Math.sin(p.t / 200 + i))
            : 10 * Math.abs(Math.sin(p.t / 70 + i));
          return (
            <g
              key={i}
              transform={`translate(${px.toFixed(1)} ${(-hop + (there ? 8 : 0)).toFixed(1)}) scale(${0.9 + 0.2 * noise(i, 2)})`}
            >
              <Piglet step={there ? 0 : Math.sin(p.t / 60 + i * 2)} />
            </g>
          );
        })}
      {escape > 0 && escape < 900 && (
        <Dust x={HAY.pen + 40} y={0} dt={escape} ms={900} size={0.9} color={tint(P.midway, 0.2)} />
      )}
      <ellipse cx={x} cy={2} rx={HAY.r} ry={8} fill={P.grassShade} opacity={0.6} />
      <g
        transform={`translate(${x.toFixed(1)} ${-HAY.r}) rotate(${rollAngle(x, HAY.r).toFixed(1)})`}
      >
        <HayRoll r={HAY.r} />
      </g>
      {off > 0 && off < 700 && (
        <Dust x={x - 40} y={0} dt={off % 300} ms={300} size={0.4} color="#f0d890" />
      )}
      {blobs.length > 0 && <path d={circles(blobs)} fill={MUD} {...ink(IN)} />}
    </g>
  );
}
