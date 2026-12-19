import { memo } from 'react';
import type { Look } from '../../content/avatar';
import { wornItem } from '../../content/shop';
import { BODY } from './body';
import type { Expression } from './expressions';
import { heroSpecs } from './avatar';
import { Head } from './Hero';

interface Props {
  look: Pick<Look, 'skin' | 'hairStyle' | 'hairColor' | 'eyes' | 'lashes' | 'freckles' | 'glasses'>;
  /** Rendered width in px. */
  size?: number;
  expr?: Expression;
  /** `eyes`: a close-up of the eyes (the picker's eye-color buttons); `hat`: room for a tall hat. */
  crop?: 'head' | 'eyes' | 'hat';
  /** A shop hat's id (the gallery's hat-on-every-hair sheet). */
  hat?: string;
}

const VIEW = {
  head: [-48, -52, 92, 100],
  eyes: [-10, -14, 36, 26],
  hat: [-56, -104, 112, 154],
} as const;

/**
 * The hero's head alone, for the Look picker's picture buttons and the gallery: drawn with the
 * same `Head` as `<Hero>` (long hair hangs below the chin, so the view leaves room for it).
 */
function LookHeadArt({ look, size = 96, expr = 'calm', crop = 'head', hat }: Props) {
  const [x, y, w, h] = VIEW[crop];
  return (
    <svg
      className="look-head"
      width={size}
      height={(size * h) / w}
      viewBox={`${x} ${y} ${w} ${h}`}
      aria-hidden
    >
      <Head
        face={look}
        expr={expr}
        s={BODY.head.s}
        specs={heroSpecs(look)}
        hat={wornItem({ hat }, 'hat')}
      />
    </svg>
  );
}

export const LookHead = memo(LookHeadArt);
