import { INK } from '../../../art/style';
import { KEY_FILL, type Carry, type KeyColor, type Paint } from '../content/toys';
import { CarryItem, Star, WindKey } from '../art/Toys';
import { LAD, clockText } from '../logic/config';
import type { Clue } from '../logic/mystery';
import { clueText } from '../logic/words';

/** The clock: a round face and the time, turning red in the last half hour. */
export function Clock({ minute }: { minute: number }) {
  const h = ((minute / 60) % 12) * 30;
  const m = (minute % 60) * 6;
  const late = LAD.endMin - minute <= 30;
  return (
    <div
      className={late ? 'lad-clock lad-clock--late' : 'lad-clock'}
      aria-label={`${clockText(minute)} PM`}
    >
      <svg viewBox="-40 -40 80 80" width={64} height={64} aria-hidden>
        <circle r={36} fill="#fff8e8" stroke={INK} strokeWidth={4} />
        {Array.from({ length: 12 }, (_, i) => (
          <path
            key={i}
            d="M0 -30 L0 -25"
            stroke={INK}
            strokeWidth={3}
            transform={`rotate(${i * 30})`}
          />
        ))}
        <path
          d="M0 0 L0 -17"
          stroke={INK}
          strokeWidth={5}
          strokeLinecap="round"
          transform={`rotate(${h})`}
        />
        <path
          d="M0 0 L0 -27"
          stroke={late ? '#d0403a' : INK}
          strokeWidth={3}
          strokeLinecap="round"
          transform={`rotate(${m})`}
        />
        <circle r={4} fill={INK} />
      </svg>
      <span className="lad-clock__time">{clockText(minute)}</span>
    </div>
  );
}

function PaintSwatch({ paint }: { paint: Paint }) {
  return (
    <g>
      <circle r={26} fill="#9fb3c4" stroke={INK} strokeWidth={3} />
      <clipPath id={`lad-sw-${paint}`}>
        <circle r={24} />
      </clipPath>
      <g clipPath={`url(#lad-sw-${paint})`} fill="#4a5a6e">
        {paint === 'stripes' &&
          [-18, -4, 10].map((y) => <rect key={y} x={-30} y={y} width={60} height={8} />)}
        {paint === 'spots' &&
          [
            [-10, -10],
            [10, -4],
            [-4, 12],
            [14, 14],
            [-16, 6],
          ].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r={5} />)}
        {paint === 'stars' &&
          [
            [-10, -8],
            [10, 0],
            [-4, 14],
          ].map(([x, y]) => <Star key={`${x}${y}`} x={x!} y={y!} r={9} fill="#4a5a6e" />)}
      </g>
    </g>
  );
}

/** A clue's picture: the key, the item, the paint or how it moves, crossed out for "not". */
export function CluePicture({ clue, size = 72 }: { clue: Clue; size?: number }) {
  let pic;
  if (clue.trait === 'key')
    pic = <WindKey x={22} y={0} color={KEY_FILL[clue.value as KeyColor]} size={1.4} />;
  else if (clue.trait === 'carry')
    pic = (
      <g transform="translate(-16 10)">
        <CarryItem carry={clue.value as Carry} size={0.9} />
      </g>
    );
  else if (clue.trait === 'paint') pic = <PaintSwatch paint={clue.value as Paint} />;
  else
    pic = (
      <g>
        <circle cx={0} cy={6} r={20} fill="#3a3a48" stroke={INK} strokeWidth={3} />
        <circle cx={0} cy={6} r={7} fill="#e6b84a" stroke={INK} strokeWidth={2} />
        <path
          d="M-30 -22 L20 -22 M10 -30 L22 -22 L10 -14"
          stroke={INK}
          strokeWidth={4}
          fill="none"
          strokeLinecap="round"
        />
      </g>
    );
  const no = clue.not || (clue.trait === 'rolls' && clue.value === 'no');
  return (
    <svg viewBox="-36 -36 72 72" width={size} height={size} aria-hidden>
      <circle r={34} fill="#fff8e8" />
      {pic}
      {no && (
        <g stroke="#d0403a" strokeWidth={6} fill="none">
          <circle r={30} />
          <path d="M-21 21 L21 -21" />
        </g>
      )}
    </svg>
  );
}

export function ClueCard({ clue }: { clue: Clue }) {
  return (
    <div className="lad-clue">
      <CluePicture clue={clue} />
      <span className="lad-clue__text">{clueText(clue)}</span>
    </div>
  );
}

export function CameraIcon({ size = 56 }: { size?: number }) {
  return (
    <svg viewBox="0 0 60 48" width={size} height={size * 0.8} aria-hidden>
      <path
        d="M4 12 L18 12 L22 4 L38 4 L42 12 L56 12 L56 44 L4 44Z"
        fill="#3a3a48"
        stroke={INK}
        strokeWidth={3}
        strokeLinejoin="round"
      />
      <circle cx={30} cy={27} r={12} fill="#7ab0e0" stroke={INK} strokeWidth={3} />
      <circle cx={26} cy={23} r={4} fill="#fff" />
      <rect x={44} y={16} width={8} height={5} fill="#ffe27a" />
    </svg>
  );
}

export function AlbumIcon({ size = 48 }: { size?: number }) {
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden>
      <rect x={6} y={4} width={36} height={40} rx={4} fill="#8a4a2a" stroke={INK} strokeWidth={3} />
      <rect x={12} y={10} width={24} height={18} fill="#fff8e8" stroke={INK} strokeWidth={2} />
      <circle cx={22} cy={20} r={5} fill="#5a8ac8" />
      <path d="M12 34 L36 34 M12 39 L30 39" stroke="#fff8e8" strokeWidth={3} />
    </svg>
  );
}

export function JumpIcon() {
  return (
    <svg viewBox="0 0 48 48" width={52} height={52} aria-hidden>
      <path
        d="M24 6 L42 26 L31 26 L31 42 L17 42 L17 26 L6 26Z"
        fill="#7ad07a"
        stroke={INK}
        strokeWidth={3}
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Arrow({ dir }: { dir: 'left' | 'right' }) {
  return (
    <svg viewBox="0 0 48 48" width={56} height={56} aria-hidden>
      <path
        d="M6 24 L26 6 L26 16 L42 16 L42 32 L26 32 L26 42Z"
        fill="#ffe08a"
        stroke={INK}
        strokeWidth={3}
        strokeLinejoin="round"
        transform={dir === 'right' ? 'translate(48 0) scale(-1 1)' : undefined}
      />
    </svg>
  );
}

export function BookIcon({ size = 48 }: { size?: number }) {
  return (
    <svg viewBox="-30 -20 60 40" width={size} height={size * 0.67} aria-hidden>
      <path
        d="M0 -10 C-12 -18 -24 -16 -28 -12 L-28 14 C-24 10 -12 8 0 16Z"
        fill="#fff6d8"
        stroke={INK}
        strokeWidth={3}
      />
      <path
        d="M0 -10 C12 -18 24 -16 28 -12 L28 14 C24 10 12 8 0 16Z"
        fill="#fff6d8"
        stroke={INK}
        strokeWidth={3}
      />
    </svg>
  );
}
