import { Dust, SparkBurst } from '../../fx';
import { ink, PROP_IN as IN, PROP_OUT as OUT, shade, tint } from '../../style';
import { bump, clamp01, easeOut, since } from '../sceneKit';
import { eventTime, type ObstacleProps } from '../types';
import { BLUE, CREAM, IRON, RED, YELLOW } from './kit';
import { BUMPER } from './layout';
import { HayStack } from './parts';

// ---------- Level 42: the bumper cars ----------
// loose (sparks fly, the rink's gate bursts and the cars come zooming out onto the grass) →
// c1, o1, c2, o2, c3 (he lands on each car as it zooms under him and jumps off it again) → crash
// (the last car bumps into the hay; he flips off).

const COLORS = [RED, BLUE, YELLOW];

/** A bumper car (lined): a fat rubber bumper, a round body, a seat and its pole with a spark. */
function Car({ x, color, tilt, t }: { x: number; color: string; tilt: number; t: number }) {
  const s = BUMPER.seat;
  return (
    <g transform={`translate(${x.toFixed(1)} 0) rotate(${tilt.toFixed(1)} 0 -10)`}>
      <ellipse cx={0} cy={2} rx={84} ry={8} fill="#3a6a2e" opacity={0.3} />
      {/* The pole and its spark at the top. */}
      <path d={`M-44 ${-s} V${-s - 150}`} stroke={IRON} strokeWidth={4} />
      <circle
        cx={-44}
        cy={-s - 152}
        r={6 + 3 * Math.abs(Math.sin(t / 40))}
        fill="#fff6a8"
        opacity={0.9}
      />
      <path
        d={`M-80 ${-s + 22} Q-80 ${-s - 10} -46 ${-s - 10} H40 Q80 ${-s - 10} 84 ${-s + 22} Z`}
        fill={color}
        {...ink(OUT)}
      />
      <path
        d={`M-70 ${-s - 2} H60`}
        stroke={tint(color, 0.45)}
        strokeWidth={5}
        strokeLinecap="round"
      />
      <rect x={-88} y={-s + 20} width={180} height={26} rx={13} fill="#3a3a48" {...ink(OUT)} />
      <rect x={-80} y={-s + 22} width={164} height={7} rx={4} fill="#6a6a7a" />
      {/* The seat back behind him and the steering wheel. */}
      <path
        d={`M-58 ${-s - 8} Q-64 ${-s - 52} -40 ${-s - 54} L-30 ${-s - 8} Z`}
        fill={shade(color, 0.3)}
        {...ink(IN + 0.5)}
      />
      <path d={`M34 ${-s - 8} L44 ${-s - 30}`} stroke={IRON} strokeWidth={4} />
      <ellipse cx={46} cy={-s - 32} rx={6} ry={12} fill="none" stroke={CREAM} strokeWidth={4} />
      <ellipse cx={46} cy={-s - 32} rx={6} ry={12} fill="none" stroke={IRON} strokeWidth={2} />
    </g>
  );
}

/** Car i's x: zooming in to where he lands on it, under him while he rides, then skidding off. */
function carAt(p: ObstacleProps, i: number) {
  const land = eventTime(p.events, `c${i + 1}`);
  const leave = eventTime(p.events, i === 2 ? 'crash' : `o${i + 1}`);
  const from = BUMPER.from[i]!;
  if (p.t < land) {
    const at = p.heroAt(land).x;
    return { x: at + from * BUMPER.speed * (land - p.t), tilt: 0, on: false };
  }
  if (p.t < leave) return { x: p.heroX, tilt: 0, on: true };
  const dt = p.t - leave;
  const off = p.heroAt(leave).x;
  // Kicked back as he jumps off (the last one bounced off the hay), spinning a little.
  const away = i === 2 ? -90 : -140;
  return {
    x: off + away * easeOut(clamp01(dt / 700)),
    tilt: -8 * bump(dt, 500),
    on: false,
  };
}

export function BumperCarsBack(p: ObstacleProps) {
  const loose = since(p, 'loose');
  const open = easeOut(clamp01(loose / 300));
  return (
    <g>
      {/* The rink behind: a striped fence with its gate swung open, and the bale it ends in. */}
      <g opacity={0.95}>
        <rect x={-320} y={-70} width={280} height={60} fill={CREAM} />
        {[-320, -276, -232, -188, -144, -100].map((x) => (
          <rect key={x} x={x} y={-70} width={22} height={60} fill={RED} />
        ))}
        <rect x={-320} y={-74} width={280} height={8} fill={shade(CREAM, 0.2)} />
        <g transform={`translate(-40 -10) rotate(${-70 * open})`}>
          <rect x={0} y={-60} width={70} height={60} fill={CREAM} />
          <rect x={20} y={-60} width={22} height={60} fill={RED} />
        </g>
      </g>
      <HayStack x={BUMPER.bale + 50} w={100} h={80} />
    </g>
  );
}

export function BumperCarsFront(p: ObstacleProps) {
  const loose = since(p, 'loose');
  if (loose < 0) return null;
  const crash = since(p, 'crash');
  return (
    <g>
      <SparkBurst x={-40} y={-60} dt={loose} count={12} />
      {[0, 1, 2].map((i) => {
        const c = carAt(p, i);
        if (c.x < -900 || c.x > 2200) return null;
        return (
          <g key={i}>
            {!c.on && (
              <Dust
                x={c.x - 60 * BUMPER.from[i]!}
                y={0}
                dt={p.t % 260}
                ms={260}
                size={0.35}
                color="#d8c890"
              />
            )}
            <Car x={c.x} color={COLORS[i]!} tilt={c.tilt} t={p.t} />
          </g>
        );
      })}
      <Dust x={BUMPER.bale} y={-20} dt={crash} ms={700} size={1} color="#f0d890" />
    </g>
  );
}
