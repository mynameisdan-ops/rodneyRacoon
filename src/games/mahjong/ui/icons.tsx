import { ink } from '../../../art/style';

/** A light bulb: show me a pair. */
export function HintIcon({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden>
      <path
        d="M20 4 a12 12 0 0 1 7 21.7 V29 H13 V25.7 A12 12 0 0 1 20 4 Z"
        fill="#ffd23f"
        {...ink(2.6)}
      />
      <path d="M14 33 H26 M16.5 37 H23.5" fill="none" {...ink(3)} />
      <path d="M14 13 Q16 9 20 9" fill="none" {...ink(2.4)} stroke="#fff8e8" />
    </svg>
  );
}

/** Two arrows crossing: mix up what's left. */
export function ShuffleIcon({ size }: { size: number }) {
  const over = 'M5 28 H10 C18 28 20 12 28 12 H31';
  const under = 'M5 12 H10 C18 12 20 28 28 28 H31';
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden>
      <path d={under} fill="none" {...ink(8)} />
      <path d={under} fill="none" {...ink(4)} stroke="#3f7fd0" />
      <path d="M29 21 L38 28 L29 35 Z" fill="#3f7fd0" {...ink(2.2)} />
      <path d={over} fill="none" {...ink(8)} />
      <path d={over} fill="none" {...ink(4)} stroke="#e8743b" />
      <path d="M29 5 L38 12 L29 19 Z" fill="#e8743b" {...ink(2.2)} />
    </svg>
  );
}
