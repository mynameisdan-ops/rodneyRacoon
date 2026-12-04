import { useId } from 'react';
import { ink, shade, tint } from '../../style';
import { type Item, OUT, IN, STAR, BRASS } from './kit';

/*
 * Glasses, goggles and masks, in head units like hats (they ride inside `Head`, so they turn with
 * it and show in the cut-in close-up). The near eye is around (0, 2) and the far one, narrower in
 * the three-quarter view, around (18, 2); the arm runs back to the ear at about x -19.
 */

const NEAR = { x: 0.5, y: 2.6 };
const FAR = { x: 18.8, y: 2.6 };

/** A heart about 22 wide and 17 tall, centered on (0, 0). */
const HEART = 'M0 8 C-12 0 -10 -9 -4.5 -9 C-2 -9 0 -7 0 -5 C0 -7 2 -9 4.5 -9 C10 -9 12 0 0 8 Z';

/** Lenses around both eyes: the near one full size, the far one squeezed by the turn. */
function Pair({
  d,
  near,
  far,
}: {
  d: (side: 'near' | 'far') => string;
  near: Record<string, unknown>;
  far: Record<string, unknown>;
}) {
  return (
    <>
      <path d={d('far')} {...far} />
      <path d={d('near')} {...near} />
    </>
  );
}

const ellipse = (cx: number, cy: number, rx: number, ry: number) =>
  `M${cx - rx} ${cy} A${rx} ${ry} 0 1 0 ${cx + rx} ${cy} A${rx} ${ry} 0 1 0 ${cx - rx} ${cy} Z`;

/** A round lens at each eye. */
const roundLens = (side: 'near' | 'far', grow = 0) =>
  side === 'near'
    ? ellipse(NEAR.x, NEAR.y, 9.4 + grow, 9 + grow)
    : ellipse(FAR.x, FAR.y, 5.8 + grow * 0.6, 8.6 + grow);

/** A path shape (drawn around 0, 0) placed on each eye, squeezed on the far side. */
const placed = (side: 'near' | 'far', k: number) =>
  side === 'near'
    ? `translate(${NEAR.x} ${NEAR.y}) scale(${k} ${k})`
    : `translate(${FAR.x} ${FAR.y}) scale(${k * 0.58} ${k * 0.96})`;

export function Specs({
  item,
  s,
  weight = 1,
}: {
  item: Item<'specs'>;
  s: number;
  weight?: number;
}) {
  const { color: c, accent: a } = item;
  const lw = (IN / s) * weight;
  const o = ink((OUT / s) * weight);
  const thin = ink(lw * 1.1);
  const shine = {
    fill: 'none',
    stroke: '#fff',
    strokeWidth: lw * 1.5,
    strokeLinecap: 'round' as const,
    opacity: 0.85,
  };
  const arm = (
    <path
      d="M-8.6 0.6 Q-14 -0.6 -20 -0.4"
      fill="none"
      stroke={c}
      strokeWidth={lw * 2.2}
      strokeLinecap="round"
    />
  );
  switch (item.art) {
    case 'round':
      return (
        <g className="gear-specs">
          {arm}
          <path d="M9.6 0.4 Q11.3 -2.2 13.2 0.4" fill="none" stroke={c} strokeWidth={lw * 2} />
          <Pair
            d={(side) => roundLens(side)}
            near={{ fill: a, opacity: 0.35 }}
            far={{ fill: a, opacity: 0.35 }}
          />
          <Pair
            d={(side) => roundLens(side)}
            near={{ fill: 'none', stroke: c, strokeWidth: lw * 2.2 }}
            far={{ fill: 'none', stroke: c, strokeWidth: lw * 2 }}
          />
          <path d="M-4 -2.6 L-1 -5.2" {...shine} />
          <path d="M17 -2 L18.6 -4" {...shine} />
        </g>
      );
    case 'shades':
      return (
        <g className="gear-specs">
          {arm}
          <path
            d="M-10 -5.6 H27"
            fill="none"
            stroke={c}
            strokeWidth={lw * 2.6}
            strokeLinecap="round"
          />
          <path
            d="M-9.4 -5 Q-10 7 -2 9.6 Q6 11 9.6 3 Q11 -2 9.6 -5 Z"
            fill={a}
            {...o}
          />
          <path d="M13.6 -5 Q13 6 18 9 Q23.6 10 25.4 2 Q26 -2 25.6 -5 Z" fill={a} {...o} />
          <path d="M-9 -4 Q-9 2 -6 5 L4 -4.4 Z" fill={tint(a, 0.25)} />
          <path d="M-4.4 3 L2.6 -3.4 M-1 5.4 L5.4 -0.6" {...shine} />
          <path d="M17.6 2 L21.6 -2.2" {...shine} />
        </g>
      );
    case '3d':
      return (
        <g className="gear-specs">
          {arm}
          <path
            d="M-10.6 -6.4 H26.6 Q27.6 4 25.6 9.6 H14 Q12 4 11.4 4 Q10.6 4 8.6 9.6 H-8.6 Q-11 4 -10.6 -6.4 Z"
            fill={c}
            {...o}
          />
          <rect x={-7.4} y={-3.6} width={14.4} height={10.6} rx={1.6} fill={a} opacity={0.75} />
          <rect x={14.2} y={-3.6} width={9.4} height={10.6} rx={1.6} fill="#3ad1ff" opacity={0.75} />
          <path d="M-4.6 2.6 L0.6 -2" {...shine} />
          <path d="M16.6 2.6 L19.6 -1.4" {...shine} />
        </g>
      );
    case 'heart':
    case 'star': {
      const shape = item.art === 'heart' ? HEART : STAR;
      const k = item.art === 'heart' ? 0.92 : 2.3;
      const frame = (lw * 2.4) / k;
      return (
        <g className="gear-specs">
          {arm}
          <path d="M9.4 0.6 Q11.3 -2.4 13.4 0.6" fill="none" stroke={c} strokeWidth={lw * 2} />
          <path
            d={shape}
            transform={placed('far', k)}
            fill={a}
            fillOpacity={0.55}
            stroke={c}
            strokeWidth={frame * 1.3}
            strokeLinejoin="round"
          />
          <path
            d={shape}
            transform={placed('near', k)}
            fill={a}
            fillOpacity={0.55}
            stroke={c}
            strokeWidth={frame}
            strokeLinejoin="round"
          />
          <path
            d={shape}
            transform={placed('near', k * 1.22)}
            fill="none"
            stroke={shade(c, 0.5)}
            strokeWidth={(lw * 0.9) / k}
            strokeLinejoin="round"
          />
          <path d="M-4 -1.6 L-1.4 -4" {...shine} />
        </g>
      );
    }
    case 'goggles':
      return (
        <g className="gear-specs">
          {/* The strap wraps round the back of the head. */}
          <path
            d="M-8 -1 Q-18 -3.4 -24.4 -2"
            fill="none"
            stroke={shade(c, 0.2)}
            strokeWidth={lw * 4.4}
            strokeLinecap="round"
          />
          <path d="M9.4 0.4 Q11.3 -2.6 13.4 0.4" fill="none" stroke={c} strokeWidth={lw * 3} />
          <Pair
            d={(side) => roundLens(side, 1.2)}
            near={{ fill: c, ...o }}
            far={{ fill: c, ...o }}
          />
          <Pair
            d={(side) => roundLens(side, -1.4)}
            near={{ fill: a, opacity: 0.6 }}
            far={{ fill: a, opacity: 0.6 }}
          />
          <Pair
            d={(side) => roundLens(side, -1.4)}
            near={{ fill: 'none', ...thin }}
            far={{ fill: 'none', ...thin }}
          />
          <path d="M-4.6 -1 L-1 -4.6" {...shine} />
          <path d="M16.8 -1.4 L18.8 -4" {...shine} />
        </g>
      );
    case 'aviator':
      return (
        <g className="gear-specs">
          <path
            d="M-8 -1 Q-18 -4 -25 -3"
            fill="none"
            stroke={c}
            strokeWidth={lw * 5}
            strokeLinecap="round"
          />
          <path
            d="M-14 -2.8 L-14 -0.6 M-19 -3.4 L-19 -1"
            stroke={shade(c, 0.4)}
            strokeWidth={lw}
          />
          <path d="M9.4 0.4 Q11.3 -2.4 13.4 0.4" fill="none" stroke={BRASS} strokeWidth={lw * 3} />
          <Pair
            d={(side) => roundLens(side, 1.6)}
            near={{ fill: BRASS, ...o }}
            far={{ fill: BRASS, ...o }}
          />
          <Pair
            d={(side) => roundLens(side, -0.8)}
            near={{ fill: a, opacity: 0.62, ...thin }}
            far={{ fill: a, opacity: 0.62, ...thin }}
          />
          <g fill={shade(BRASS, 0.35)}>
            <circle cx={-8.6} cy={2.6} r={0.9} />
            <circle cx={0.5} cy={-7.4} r={0.9} />
            <circle cx={0.5} cy={12.6} r={0.9} />
          </g>
          <path d="M-4.4 -0.8 L-0.6 -4.4" {...shine} />
          <path d="M17 -1.4 L19 -4" {...shine} />
        </g>
      );
    case 'mask':
      return <Mask c={c} a={a} o={o} lw={lw} />;
  }
}

/** A hero's domino mask: one band over both eyes, with eye holes, tied at the back. */
function Mask({
  c,
  a,
  o,
  lw,
}: {
  c: string;
  a: string;
  o: Record<string, unknown>;
  lw: number;
}) {
  const clip = useId();
  const band =
    'M-12 -4 Q-4 -10 6 -6.4 Q11 -4.6 16 -6.6 Q23 -9 27.4 -5 Q27.6 4 23 10.6 Q17 12 12.6 6.6 Q11 5 9.4 6.6 Q3 13 -6 11.6 Q-13 7 -12 -4 Z';
  const holes = `${ellipse(NEAR.x + 0.4, NEAR.y, 6.4, 6.6)} ${ellipse(FAR.x + 0.2, FAR.y, 3.6, 6.2)}`;
  return (
    <g className="gear-specs">
      {/* The ties stream out behind his head. */}
      <path d="M-12 -2 Q-22 -8 -32 -6 Q-26 -2 -30 4 Q-20 2 -12 3 Z" fill={c} {...o} />
      <clipPath id={clip}>
        <path d={band} />
      </clipPath>
      <path d={`${band} ${holes}`} fill={c} fillRule="evenodd" {...o} />
      <g clipPath={`url(#${clip})`}>
        <path d="M-12 -4 Q-4 -10 6 -6.4 L4 -4.4 Q-4 -7.6 -11 -2 Z" fill={tint(c, 0.3)} />
      </g>
      <path
        d={holes}
        fill="none"
        stroke={a}
        strokeWidth={lw * 0.9}
        opacity={0.8}
      />
    </g>
  );
}
