import { describe, expect, it } from 'vitest';
import { PLACES } from '../content/places';
import { FLAG_CODES } from './Flags';
import { PICTURE_IDS } from './Pictures';

describe('art for every place', () => {
  it('draws every landmark, clue picture and flag the places name', () => {
    const pics = new Set(PICTURE_IDS);
    const flags = new Set(FLAG_CODES);
    for (const p of PLACES) {
      if (p.landmark) expect(pics.has(p.landmark), `${p.id} landmark ${p.landmark}`).toBe(true);
      if (p.flag) expect(flags.has(p.flag), `${p.id} flag ${p.flag}`).toBe(true);
      for (const c of p.clues)
        if (c.pic) expect(pics.has(c.pic), `${p.id} clue pic ${c.pic}`).toBe(true);
    }
  });
});
