import { TOYS } from '../content/toys';
import type { Clue } from './mystery';

/** A clue in words, the way the notebook shows it. */
export function clueText(c: Clue): string {
  const no = c.not;
  switch (c.trait) {
    case 'key':
      return no ? `His toy does NOT have a ${c.value} key.` : `His toy has a ${c.value} key.`;
    case 'carry':
      return no ? `His toy does NOT carry a ${c.value}.` : `His toy carries a ${c.value}.`;
    case 'paint':
      return no ? `His toy is NOT painted with ${c.value}.` : `His toy is painted with ${c.value}.`;
    case 'rolls':
      return c.value === 'yes' ? 'His toy rolls along the floor.' : 'His toy does NOT roll.';
  }
}

export const toyName = (id: keyof typeof TOYS): string => TOYS[id].name;
