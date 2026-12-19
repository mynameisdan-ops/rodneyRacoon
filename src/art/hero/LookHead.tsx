import { memo } from 'react';
import type { Look } from '../../content/avatar';
import { BODY } from './body';
import type { Expression } from './expressions';
import { Head, heroSpecs } from './Hero';

interface Props {
  look: Pick<Look, 'skin' | 'hairStyle' | 'hairColor' | 'eyes' | 'lashes' | 'freckles' | 'glasses'>;
  /** Rendered width in px (the height is a little more). */
  size?: number;
  expr?: Expression;
}

/**
 * The hero's head alone, for the Look picker's picture buttons and the gallery: drawn with the
 * same `Head` as `<Hero>` (long hair hangs below the chin, so the view leaves room for it).
 */
function LookHeadArt({ look, size = 96, expr = 'calm' }: Props) {
  return (
    <svg
      className="look-head"
      width={size}
      height={(size * 100) / 92}
      viewBox="-48 -52 92 100"
      aria-hidden
    >
      <Head face={look} expr={expr} s={BODY.head.s} specs={heroSpecs(look)} />
    </svg>
  );
}

export const LookHead = memo(LookHeadArt);
