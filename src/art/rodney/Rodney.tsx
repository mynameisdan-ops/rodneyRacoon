import { memo, useId } from 'react';
import { INK, ink, shade, tint } from '../style';
import './rodney.css';

/*
 * Rodney the raccoon: the suite's host and the cruncher in Crunchy Numbers. Same Saturday-morning
 * look as the hero: bold outline on the silhouette, thin lines inside, one crisp shadow shape per
 * part and a warm rim light from the upper right. No filters.
 *
 * He faces the viewer (a slight turn to his left) in a 120×120 view with his feet at (60, 114).
 * Poses are CSS animations on whole parts (`rodney.css`); the face is drawn per expression.
 */

export type RodneyPose = 'idle' | 'walk' | 'chew' | 'yuck' | 'tumble' | 'cheer' | 'wave';
export type RodneyFace = 'happy' | 'chew' | 'yuck' | 'dizzy' | 'cheer' | 'surprised';

const POSE_FACE: Record<RodneyPose, RodneyFace> = {
  idle: 'happy',
  walk: 'happy',
  chew: 'chew',
  yuck: 'yuck',
  tumble: 'dizzy',
  cheer: 'cheer',
  wave: 'cheer',
};

const FUR = '#8e93a3';
const FUR_DARK = '#5d6272';
const CREAM = '#efe8dc';
const MASK = '#2c2836';
const NOSE = '#1d1a24';
const MOUTH = '#6a1d24';
const TONGUE = '#e8707a';
const OUT = 3;
const IN = 1.5;

interface Props {
  pose?: RodneyPose;
  /** Overrides the pose's own face. */
  face?: RodneyFace;
  /** Scarf color (the player's color); no scarf when left out. */
  scarf?: string;
  facing?: 'left' | 'right';
  /** Rendered size in px (square). */
  size?: number;
  shadow?: boolean;
  className?: string;
}

function Eye({ x, face, side }: { x: number; face: RodneyFace; side: -1 | 1 }) {
  const y = 47;
  if (face === 'chew' || face === 'cheer') {
    // Happy closed eyes: ^ ^
    return (
      <path
        d={`M${x - 6} ${y + 2} Q${x} ${y - 6} ${x + 6} ${y + 2}`}
        fill="none"
        stroke={CREAM}
        strokeWidth={3}
        strokeLinecap="round"
      />
    );
  }
  if (face === 'yuck') {
    // Squeezed shut: > <
    const d =
      side < 0
        ? `M${x - 5} ${y - 4} L${x + 4} ${y} L${x - 5} ${y + 4}`
        : `M${x + 5} ${y - 4} L${x - 4} ${y} L${x + 5} ${y + 4}`;
    return (
      <path
        d={d}
        fill="none"
        stroke={CREAM}
        strokeWidth={3}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    );
  }
  if (face === 'dizzy') {
    return (
      <path
        d={`M${x} ${y} m-1 0 a1.5 1.5 0 1 1 3 0 a3.5 3.5 0 1 1 -7 0 a5.5 5.5 0 1 1 11 0`}
        fill="none"
        stroke={CREAM}
        strokeWidth={2}
        strokeLinecap="round"
      />
    );
  }
  const r = face === 'surprised' ? 8 : 7.5;
  return (
    <g className="rodney__eye">
      <ellipse cx={x} cy={y} rx={r - 1} ry={r} fill="#fff" {...ink(IN)} />
      <circle cx={x + 1.2} cy={y + 0.5} r={face === 'surprised' ? 3 : 4.2} fill={NOSE} />
      <circle cx={x + 2.6} cy={y - 1.6} r={1.5} fill="#fff" />
    </g>
  );
}

function Mouth({ face }: { face: RodneyFace }) {
  switch (face) {
    case 'chew':
      return (
        <g>
          <path
            d="M53 63 q3.5 3 7 0 q3.5 3 7 0"
            fill="none"
            stroke={INK}
            strokeWidth={IN + 0.3}
            strokeLinecap="round"
          />
          {/* Puffed cheeks. */}
          <ellipse cx={43} cy={61} rx={6} ry={4.5} fill={tint(CREAM, 0.2)} {...ink(IN)} />
          <ellipse cx={77} cy={61} rx={6} ry={4.5} fill={tint(CREAM, 0.2)} {...ink(IN)} />
        </g>
      );
    case 'yuck':
      return (
        <g>
          <path
            d="M51 64 q9 -5 18 0"
            fill="none"
            stroke={INK}
            strokeWidth={IN + 0.3}
            strokeLinecap="round"
          />
          <path d="M60 63 q-5 0 -4 7 q2 4 5 0 q1 -5 -1 -7z" fill={TONGUE} {...ink(IN)} />
        </g>
      );
    case 'cheer':
      return (
        <g>
          <path d="M50 61 q10 12 20 0 z" fill={MOUTH} {...ink(IN)} />
          <path d="M54 66 q6 4 12 0 q-6 -2 -12 0z" fill={TONGUE} />
        </g>
      );
    case 'surprised':
      return <ellipse cx={60} cy={65} rx={3.5} ry={4.5} fill={MOUTH} {...ink(IN)} />;
    case 'dizzy':
      return (
        <path
          d="M52 65 q4 -3 8 0 q4 3 8 0"
          fill="none"
          stroke={INK}
          strokeWidth={IN + 0.3}
          strokeLinecap="round"
        />
      );
    default:
      return (
        <path
          d="M53 62 q7 6 14 0"
          fill="none"
          stroke={INK}
          strokeWidth={IN + 0.3}
          strokeLinecap="round"
        />
      );
  }
}

function RodneyArt({
  pose = 'idle',
  face,
  scarf,
  facing = 'right',
  size = 120,
  shadow = true,
  className,
}: Props) {
  const f = face ?? POSE_FACE[pose];
  const id = useId().replace(/:/g, '');
  const tailClip = `rodney-tail-${id}`;
  const flip = facing === 'left' ? 'scale(-1 1) translate(-120 0)' : undefined;
  return (
    <svg
      className={`rodney rodney--${pose} ${className ?? ''}`}
      viewBox="0 0 120 120"
      width={size}
      height={size}
      aria-hidden
      overflow="visible"
    >
      {shadow && <ellipse cx={60} cy={114} rx={30} ry={5} fill="#000" opacity={0.22} />}
      <g transform={flip}>
        <g className="rodney__all">
          {/* Tail: fat and ringed, behind him on his left (our right). */}
          <g className="rodney__tail">
            <clipPath id={tailClip}>
              <path d="M74 100 C96 104 112 86 108 62 C106 52 96 50 94 60 C92 76 86 86 70 90 Z" />
            </clipPath>
            <path
              d="M74 100 C96 104 112 86 108 62 C106 52 96 50 94 60 C92 76 86 86 70 90 Z"
              fill={FUR}
            />
            <g clipPath={`url(#${tailClip})`}>
              <path d="M84 104 l10 -16 l8 4 l-10 16z" fill={MASK} />
              <path d="M96 84 l14 -8 l2 9 l-14 6z" fill={MASK} />
              <path d="M94 66 l16 -2 l0 -10 l-16 0z" fill={MASK} />
              <path
                d="M98 58 C100 70 98 86 82 98 L74 100 C96 104 112 86 108 62Z"
                fill={shade(FUR, 0.3)}
                opacity={0.5}
              />
            </g>
            <path
              d="M74 100 C96 104 112 86 108 62 C106 52 96 50 94 60 C92 76 86 86 70 90 Z"
              fill="none"
              {...ink(OUT)}
            />
          </g>
          {/* Feet. */}
          <ellipse cx={47} cy={111} rx={9} ry={5} fill={FUR_DARK} {...ink(OUT)} />
          <ellipse cx={73} cy={111} rx={9} ry={5} fill={FUR_DARK} {...ink(OUT)} />
          {/* Body. */}
          <g className="rodney__body">
            <path
              d="M36 92 C36 72 46 66 60 66 C74 66 84 72 84 92 C84 106 74 110 60 110 C46 110 36 106 36 92Z"
              fill={FUR}
              {...ink(OUT)}
            />
            <path
              d="M70 70 C80 74 84 84 84 92 C84 104 76 109 64 110 C76 104 80 96 78 84 C77 78 74 73 70 70Z"
              fill={shade(FUR)}
            />
            <ellipse cx={60} cy={94} rx={14} ry={13} fill={CREAM} {...ink(IN)} />
            <path
              d="M42 80 q3 -8 10 -11"
              fill="none"
              stroke={tint(FUR, 0.5)}
              strokeWidth={2}
              strokeLinecap="round"
            />
            {scarf && (
              <g>
                <path
                  d="M40 70 C50 76 70 76 80 70 L80 77 C70 83 50 83 40 77Z"
                  fill={scarf}
                  {...ink(IN + 0.5)}
                />
                <path d="M66 78 l4 16 l-9 0 l1 -15z" fill={scarf} {...ink(IN + 0.5)} />
                <path d="M68 79 l3 14 l-4 0z" fill={shade(scarf)} />
              </g>
            )}
          </g>
          {/* Arms. */}
          <g className="rodney__arm rodney__arm--near">
            <path
              d="M40 76 C32 80 30 90 34 96 C37 99 42 97 42 92 L44 82Z"
              fill={FUR_DARK}
              {...ink(OUT)}
            />
          </g>
          <g className="rodney__arm rodney__arm--far">
            <path
              d="M80 76 C88 80 90 90 86 96 C83 99 78 97 78 92 L76 82Z"
              fill={FUR_DARK}
              {...ink(OUT)}
            />
          </g>
          {/* Head. */}
          <g className="rodney__head">
            {/* Ears. */}
            <path d="M32 36 L30 14 C38 14 46 20 48 28Z" fill={FUR} {...ink(OUT)} />
            <path d="M35 30 L34 19 C38 20 42 23 43 27Z" fill={MASK} />
            <path d="M88 36 L90 14 C82 14 74 20 72 28Z" fill={FUR} {...ink(OUT)} />
            <path d="M85 30 L86 19 C82 20 78 23 77 27Z" fill={MASK} />
            {/* Skull, with cheek fluff. */}
            <path
              d="M26 48 C26 30 42 22 60 22 C78 22 94 30 94 48 L100 56 L92 58 L96 64 L86 66 C80 72 70 74 60 74 C50 74 40 72 34 66 L24 64 L28 58 L20 56Z"
              fill={FUR}
              {...ink(OUT)}
            />
            <path
              d="M80 26 C90 32 94 40 94 48 L100 56 L92 58 L96 64 L86 66 C80 72 72 73 66 74 C78 68 86 58 86 46 C86 38 84 31 80 26Z"
              fill={shade(FUR)}
            />
            <path
              d="M44 27 q8 -4 18 -4"
              fill="none"
              stroke={tint(FUR, 0.6)}
              strokeWidth={2.5}
              strokeLinecap="round"
            />
            {/* White brows and cheeks. */}
            <path
              d="M38 38 q8 -5 16 -1 M66 37 q8 -4 16 1"
              fill="none"
              stroke={CREAM}
              strokeWidth={4}
              strokeLinecap="round"
            />
            <path
              d="M30 56 C36 66 48 70 60 70 C72 70 84 66 90 56 C80 60 70 60 60 60 C50 60 40 60 30 56Z"
              fill={CREAM}
            />
            {/* The bandit mask. */}
            <path
              d="M28 48 C32 40 42 38 52 42 C56 44 64 44 68 42 C78 38 88 40 92 48 C88 56 78 57 70 53 C64 51 56 51 50 53 C42 57 32 56 28 48Z"
              fill={MASK}
            />
            <Eye x={46} face={f} side={-1} />
            <Eye x={74} face={f} side={1} />
            {/* Muzzle and nose. */}
            <ellipse cx={60} cy={61} rx={12} ry={8} fill={CREAM} {...ink(IN)} />
            <ellipse cx={60} cy={55.5} rx={5.5} ry={3.8} fill={NOSE} {...ink(IN)} />
            <ellipse cx={61.5} cy={54.4} rx={1.8} ry={1} fill="#fff" opacity={0.7} />
            <Mouth face={f} />
          </g>
        </g>
      </g>
    </svg>
  );
}

export const Rodney = memo(RodneyArt);
