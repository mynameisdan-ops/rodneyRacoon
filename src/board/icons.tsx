import { INK } from '../art/style';

const line = {
  stroke: INK,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const;

/** Take back a move: an arrow curling back. */
export function UndoIcon({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden>
      <path d="M12 14 H23 a9 9 0 0 1 0 18 H14" fill="none" {...line} strokeWidth={9} />
      <path d="M15 5 L5 14 L15 23 Z" fill="#e8743b" {...line} strokeWidth={3} />
      <path
        d="M13 14 H23 a9 9 0 0 1 0 18 H14"
        fill="none"
        {...line}
        stroke="#e8743b"
        strokeWidth={4}
      />
    </svg>
  );
}

/** Turn the board around: two arrows, up and down. */
export function FlipIcon({ size }: { size: number }) {
  const arrow = 'M12 4 L21 15 H16 V34 H8 V15 H3 Z';
  return (
    <svg width={size} height={size} viewBox="0 0 48 40" aria-hidden>
      <path d={arrow} {...line} fill="#fff1d2" strokeWidth={3} />
      <path d={arrow} transform="rotate(180 24 20)" {...line} fill="#8a6ad0" strokeWidth={3} />
    </svg>
  );
}
