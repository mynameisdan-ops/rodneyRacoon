import { Dust, SparkBurst } from '../../fx';
import { ink, PROP_IN as IN, PROP_OUT as OUT, shade, tint } from '../../style';
import { bump, clamp01, easeIn, easeOut, lerp, rollAngle, since } from '../sceneKit';
import { eventTime, type ObstacleProps } from '../types';
import { CREAM, RED, WOOD, WOOD_DARK } from './kit';
import { PIE_CART } from './layout';
import { CartWheel, HayStack, Pie } from './parts';

// ---------- Level 41: the runaway pie cart ----------
// roll (its brake pops and it rolls off down the midway) → ride (he has landed on its deck) →
// bump (it hits a stone: the pies fly up and land, one by one, stacked on his head) → stop (it
// crashes into the hay bale; he hops off, the pies still balanced).

const HEAD = 186;
const PIE_FLY = 460;
const PIE_GAP = 200;

/** Where the cart is (local x) and how far it has rolled, at time t. */
function cartAt(p: ObstacleProps, t: number) {
  const roll = eventTime(p.events, 'roll');
  const ride = eventTime(p.events, 'ride');
  const stop = eventTime(p.events, 'stop');
  if (t < roll) return PIE_CART.park;
  if (t < ride) {
    const land = p.heroAt(ride).x;
    return lerp(PIE_CART.park, land, easeIn(clamp01((t - roll) / (ride - roll))));
  }
  return p.heroAt(Math.min(t, stop)).x;
}

/** Where pie i is: on the cart, flying, or stacked on his head. */
function pieAt(p: ObstacleProps, i: number) {
  const hit = eventTime(p.events, 'bump');
  const from = hit + i * PIE_GAP;
  const cx = cartAt(p, p.t);
  if (p.t < from) return { x: cx - 36, y: -PIE_CART.deck - 8 - i * 13, spin: 0 };
  const top = (t: number) => {
    const h = p.heroAt(t);
    return { x: h.x + 6, y: -(h.lift + HEAD + i * 15) };
  };
  if (p.t < from + PIE_FLY) {
    const k = (p.t - from) / PIE_FLY;
    const a = { x: cartAt(p, from) - 36, y: -PIE_CART.deck - 8 - i * 13 };
    const b = top(from + PIE_FLY);
    return {
      x: lerp(a.x, b.x, k),
      y: lerp(a.y, b.y, k) - 220 * Math.sin(Math.PI * k),
      spin: 360 * k,
    };
  }
  const on = top(p.t);
  const wob = 4 * Math.sin(p.t / 90 + i) * (i + 1) * 0.6;
  return { x: on.x + wob, y: on.y, spin: wob };
}

/** The cart (lined): a striped canopy pole at the back, a wooden bed, two wheels. */
function Cart({ x, tip, spin }: { x: number; tip: number; spin: number }) {
  const d = PIE_CART.deck;
  return (
    <g transform={`translate(${x.toFixed(1)} 0) rotate(${tip.toFixed(1)} 50 -10)`}>
      <ellipse cx={0} cy={2} rx={80} ry={8} fill={shade('#82c25a', 0.4)} opacity={0.5} />
      {/* The handle out front. */}
      <path d={`M60 ${-d + 14} L104 ${-d - 10}`} stroke={WOOD_DARK} strokeWidth={6} />
      <path d={`M60 ${-d + 14} L104 ${-d - 10}`} stroke={WOOD} strokeWidth={4} />
      <rect x={-70} y={-d} width={140} height={36} rx={6} fill={RED} {...ink(OUT)} />
      <rect x={-70} y={-d} width={140} height={8} rx={4} fill={tint(RED, 0.35)} />
      <path d={`M-70 ${-d + 22} H70`} stroke={CREAM} strokeWidth={6} />
      <rect x={-70} y={-d + 26} width={40} height={10} fill={shade(RED, 0.3)} />
      {/* The awning pole at the back, its little striped roof. */}
      <path d={`M-64 ${-d} V${-d - 120}`} stroke={WOOD_DARK} strokeWidth={5} />
      <path
        d={`M-92 ${-d - 112} L-64 ${-d - 140} L-36 ${-d - 112} Z`}
        fill={CREAM}
        {...ink(IN + 0.5)}
      />
      <path d={`M-78 ${-d - 112} L-64 ${-d - 140} L-64 ${-d - 112} Z`} fill={RED} />
      <CartWheel x={-40} y={-22} r={22} spin={spin} />
      <CartWheel x={40} y={-22} r={22} spin={spin} />
    </g>
  );
}

export function PieCartBack() {
  return (
    <g>
      {/* The pie stand it rolled away from, and the bale it ends in. */}
      <g transform={`translate(${PIE_CART.park - 150} 0)`}>
        <rect x={-50} y={-120} width={8} height={120} fill={WOOD_DARK} />
        <rect x={42} y={-120} width={8} height={120} fill={WOOD_DARK} />
        <rect x={-56} y={-50} width={112} height={50} fill={WOOD} />
        <path d="M-62 -116 H62 L54 -140 H-54 Z" fill={CREAM} />
        {[-50, -26, -2, 22].map((sx) => (
          <path key={sx} d={`M${sx} -140 h12 l2 24 h-14 Z`} fill={RED} />
        ))}
        <g transform="translate(-24 -58) scale(0.6)">
          <Pie />
        </g>
        <g transform="translate(20 -58) scale(0.6)">
          <Pie />
        </g>
      </g>
      <HayStack x={PIE_CART.bale + 60} w={120} h={86} />
    </g>
  );
}

export function PieCartFront(p: ObstacleProps) {
  const x = cartAt(p, p.t);
  const roll = since(p, 'roll');
  const crash = since(p, 'stop');
  const tip = crash > 0 ? 10 * bump(crash, 400) : 0;
  const spin = rollAngle(x - PIE_CART.park, 22);
  const riding = p.state === 'ride' || p.state === 'bump';
  const hit = since(p, 'bump');
  return (
    <g>
      <SparkBurst x={x - 40} y={-10} dt={roll} count={8} />
      {riding && <Dust x={x - 90} y={0} dt={p.t % 300} ms={300} size={0.5} color="#d8b47c" />}
      <Dust x={x + 60} y={-30} dt={crash} ms={700} size={1.1} color="#f0d890" />
      <Cart x={x} tip={tip} spin={spin} />
      {/* The stone that bumps it. */}
      {Number.isFinite(hit) && (
        <ellipse
          cx={p.heroAt(eventTime(p.events, 'bump')).x + 70}
          cy={-6}
          rx={18}
          ry={10}
          fill="#a8a29a"
          opacity={easeOut(clamp01(1 - hit / 600))}
        />
      )}
      {Array.from({ length: PIE_CART.pies }, (_, i) => {
        const at = pieAt(p, i);
        return (
          <g
            key={i}
            transform={`translate(${at.x.toFixed(1)} ${at.y.toFixed(1)}) rotate(${at.spin.toFixed(1)})`}
          >
            <Pie />
          </g>
        );
      })}
    </g>
  );
}
