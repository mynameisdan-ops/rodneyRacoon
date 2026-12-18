import { Dust } from '../../fx';
import { ink, PROP_IN as IN, PROP_OUT as OUT, shade, tint } from '../../style';
import { Pumpkin } from '../../worlds/fair';
import { bump, easeIn, since } from '../sceneKit';
import type { ObstacleProps } from '../types';
import { BLUE, CREAM, IRON, P, RED, WOOD, WOOD_DARK, YELLOW } from './kit';
import { CATAPULT } from './layout';

// ---------- Level 46: the pumpkin catapult ----------
// snap (he has climbed into its bucket; the rope holding it down frays and snaps) → launch (the
// arm whips up and flings him across the fairground) → b1, b2 (he lands on the bouncy castle and
// bounces, then flips off).

const { pivot, bucket } = CATAPULT;
const REST = (Math.atan2(-bucket.lift - pivot.y, bucket.x - pivot.x) * 180) / Math.PI;
const ARM = Math.hypot(bucket.x - pivot.x, -bucket.lift - pivot.y);

/** The arm's angle: at rest, swinging up at 'launch', then rocking to a stop. */
function armAngle(p: ObstacleProps) {
  const dt = since(p, 'launch');
  if (dt < 0) return REST + (p.state === 'snap' ? 3 * Math.sin(p.t / 30) : 0);
  // Up and over the top (the long way round, through straight up).
  if (dt < 180) return REST + (CATAPULT.thrown + 360 - REST) * easeIn(dt / 180);
  return CATAPULT.thrown + 8 * Math.exp(-(dt - 180) / 300) * Math.sin((dt - 180) / 60);
}

/** The catapult (lined where he touches it): a wooden frame, the arm and its bucket. */
function Catapult(p: ObstacleProps) {
  const ang = armAngle(p);
  const snap = since(p, 'snap');
  const r = (ang * Math.PI) / 180;
  const bx = pivot.x + Math.cos(r) * ARM;
  const by = pivot.y + Math.sin(r) * ARM;
  return (
    <g>
      {/* The frame and wheels, painted. */}
      <path
        d={`M${pivot.x - 70} 0 L${pivot.x} ${pivot.y} L${pivot.x + 70} 0 Z`}
        fill="none"
        stroke={WOOD_DARK}
        strokeWidth={14}
      />
      <rect x={pivot.x - 110} y={-24} width={220} height={16} fill={WOOD} />
      <circle cx={pivot.x - 80} cy={-14} r={18} fill={WOOD_DARK} />
      <circle cx={pivot.x + 80} cy={-14} r={18} fill={WOOD_DARK} />
      {/* The rope holding the arm down, until it snaps. */}
      {snap < 0 && (
        <path d={`M${bx + 20} ${by + 10} L${bx + 40} 0`} stroke="#d8c080" strokeWidth={4} />
      )}
      {snap >= 0 && snap < 600 && (
        <path
          d={`M${bucket.x + 40} 0 q-6 -20 4 -${30 + snap * 0.04}`}
          stroke="#d8c080"
          strokeWidth={4}
          fill="none"
        />
      )}
      {/* The arm and bucket. */}
      <path
        d={`M${pivot.x} ${pivot.y} L${bx.toFixed(1)} ${by.toFixed(1)}`}
        {...ink(16)}
        strokeLinecap="round"
      />
      <path
        d={`M${pivot.x} ${pivot.y} L${bx.toFixed(1)} ${by.toFixed(1)}`}
        stroke={WOOD}
        strokeWidth={16 - 2 * OUT}
        strokeLinecap="round"
      />
      <circle cx={pivot.x} cy={pivot.y} r={12} fill={IRON} {...ink(IN)} />
      <g
        transform={`translate(${bx.toFixed(1)} ${by.toFixed(1)}) rotate(${(ang - REST).toFixed(1)})`}
      >
        <path d="M-46 -6 Q-44 24 0 26 Q44 24 46 -6 Z" fill={RED} {...ink(OUT)} />
        <path d="M-40 4 Q0 16 40 4" stroke={tint(RED, 0.4)} strokeWidth={4} fill="none" />
      </g>
    </g>
  );
}

/** The bouncy castle (lined), squashing as he lands. `lip` draws only its front lip. */
function Castle({ dt, lip }: { dt: number; lip: boolean }) {
  const [a, b] = CATAPULT.castle;
  const f = CATAPULT.floor;
  const sq = 1 - 0.14 * dt;
  const w = b - a;
  if (lip) {
    return (
      <g transform={`scale(1 ${sq})`}>
        <rect x={a} y={-f} width={w} height={f} rx={20} fill={BLUE} {...ink(OUT)} />
        {[0, 1, 2, 3, 4].map((i) => (
          <path
            key={i}
            d={`M${a + 20 + i * ((w - 40) / 4)} ${-f + 10} V-10`}
            stroke={shade(BLUE, 0.25)}
            strokeWidth={4}
          />
        ))}
        <rect x={a + 10} y={-f + 4} width={w - 20} height={10} rx={5} fill={tint(BLUE, 0.4)} />
      </g>
    );
  }
  return (
    <g transform={`scale(1 ${sq})`}>
      {/* The back wall and its four puffy turrets. */}
      <rect
        x={a + 10}
        y={-f - 150}
        width={w - 20}
        height={160}
        rx={16}
        fill={YELLOW}
        {...ink(OUT)}
      />
      {[a + 10, a + w * 0.34, a + w * 0.66 - 10, b - 50].map((x, i) => (
        <g key={i}>
          <rect
            x={x}
            y={-f - 230}
            width={40}
            height={110}
            rx={20}
            fill={i % 2 ? RED : BLUE}
            {...ink(OUT)}
          />
          <path
            d={`M${x + 4} ${-f - 226} L${x + 20} ${-f - 260} L${x + 36} ${-f - 226} Z`}
            fill={CREAM}
            {...ink(IN + 0.5)}
          />
        </g>
      ))}
      <path
        d={`M${a + 60} ${-f - 120} Q${(a + b) / 2} ${-f - 170} ${b - 60} ${-f - 120}`}
        fill="none"
        stroke={RED}
        strokeWidth={14}
      />
    </g>
  );
}

export function CatapultBack(p: ObstacleProps) {
  const b1 = since(p, 'b1');
  const b2 = since(p, 'b2');
  const squash = bump(b1, 300) + bump(b2, 300);
  return (
    <g>
      {/* The giant-pumpkin stand beside it. */}
      <g transform={`translate(${pivot.x + 220} 0)`}>
        <rect x={-60} y={-40} width={120} height={40} fill={WOOD} />
        <Pumpkin x={0} y={-40} s={3.2} />
        <circle cx={60} cy={-120} r={16} fill={BLUE} />
        <circle cx={60} cy={-120} r={7} fill={YELLOW} />
        <path d="M54 -106 l-6 22 l10 -6 l6 8 l2 -24" fill={BLUE} />
      </g>
      <Catapult {...p} />
      <Castle dt={squash} lip={false} />
    </g>
  );
}

export function CatapultFront(p: ObstacleProps) {
  const launch = since(p, 'launch');
  const b1 = since(p, 'b1');
  const b2 = since(p, 'b2');
  const squash = bump(b1, 300) + bump(b2, 300);
  const ang = (armAngle(p) * Math.PI) / 180;
  const bx = pivot.x + Math.cos(ang) * ARM;
  const by = pivot.y + Math.sin(ang) * ARM;
  return (
    <g>
      {/* The bucket's front lip hides his feet while he sits in it. */}
      {launch < 30 && (
        <g
          transform={`translate(${bx.toFixed(1)} ${by.toFixed(1)}) rotate(${(armAngle(p) - REST).toFixed(1)})`}
        >
          <path
            d="M-46 -6 Q-44 24 0 26 Q44 24 46 -6 Q0 6 -46 -6 Z"
            fill={shade(RED, 0.1)}
            {...ink(OUT)}
          />
        </g>
      )}
      <Dust x={pivot.x} y={0} dt={launch} ms={600} size={1.1} color={tint(P.midway, 0.2)} />
      <Castle dt={squash} lip />
    </g>
  );
}
