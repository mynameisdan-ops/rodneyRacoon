import { describe, expect, it } from 'vitest';
import { PHOTO_CREDITS } from '../content/photoCredits';
import { STOPS } from '../content/stops';
import { DIARY, STORIES } from '../content/story';

describe('story and real places', () => {
  it('every stop has a short family story, and diary lines stay short', () => {
    for (const s of STOPS) {
      const story = STORIES[s.id];
      expect(story, s.id).toBeTruthy();
      expect(
        story.split(/[.!?](\s|$)/).filter((x) => x.trim().length > 1).length,
      ).toBeLessThanOrEqual(3);
    }
    for (const lines of Object.values(DIARY))
      for (const l of lines) expect(l.length, l).toBeLessThanOrEqual(70);
  });

  it('learn texts stay readable, and no card cites Wikipedia', () => {
    for (const s of STOPS) {
      if (s.card.learn) expect(s.card.learn.length, s.id).toBeLessThanOrEqual(300);
      for (const src of s.card.sources) expect(src).not.toMatch(/wikipedia\.org/);
    }
  });

  it('credits every photo under a reuse license, and every credit has its file', () => {
    const files = new Set(Object.keys(import.meta.glob('../photos/*.webp')));
    const stops = new Set<string>(STOPS.map((s) => s.id));
    for (const [key, c] of Object.entries(PHOTO_CREDITS)) {
      expect(stops.has(key), `${key} is no stop`).toBe(true);
      expect(files.has(`../photos/${c.file}`), key).toBe(true);
      expect(c.license, key).toMatch(/^(CC0|CC BY(-SA)? [\d.]+( [a-z]{2})?|Public domain)$/i);
      expect(c.license, key).not.toMatch(/NC|ND/);
      expect(c.page, key).toMatch(/^https:\/\/commons\.wikimedia\.org\//);
      expect(c.author.length, key).toBeGreaterThan(0);
    }
  });
});
