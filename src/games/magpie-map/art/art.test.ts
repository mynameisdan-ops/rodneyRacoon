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

describe('real photos', () => {
  it('credits every photo under a reuse license, and every credit has its file', async () => {
    const { PHOTO_CREDITS } = await import('../content/photoCredits');
    const { LESSONS } = await import('../content/lessons');
    const files = new Set(Object.keys(import.meta.glob('../photos/*.webp')));
    const places = new Set(PLACES.map((p) => p.id));
    const tags = new Set(PLACES.flatMap((p) => p.clues.map((c) => c.tag)));
    for (const [key, c] of Object.entries(PHOTO_CREDITS)) {
      expect(files.has(`../photos/${c.file}`), key).toBe(true);
      expect(c.license, key).toMatch(/^(CC0|CC BY(-SA)? [\d.]+( [a-z]{2})?|Public domain)$/i);
      expect(c.license, key).not.toMatch(/NC|ND/);
      expect(c.page, key).toMatch(/^https:\/\/commons\.wikimedia\.org\//);
      expect(c.author.length, key).toBeGreaterThan(0);
      expect(c.alt.length, key).toBeGreaterThan(0);
      const known = key.startsWith('place:')
        ? places.has(key.slice(6))
        : key in LESSONS || tags.has(key);
      expect(known, `${key} matches no place or lesson`).toBe(true);
    }
  });
});
