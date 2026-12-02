import { describe, expect, it } from 'vitest';
import { createRng } from '../../../game/rng';
import { CN } from './config';
import {
  afterBoard,
  bandFor,
  boardCoins,
  boardPlace,
  emptySave,
  migrateSave,
  nextRule,
  rating,
  resetSave,
  summary,
} from './progress';
import { BAND_FAMILIES } from './rules';

describe('the save', () => {
  it('reads back what it wrote and drops nonsense', () => {
    const s = {
      ...emptySave(),
      board: 7,
      stars: [3, 2, 1],
      points: 400,
      ratings: { multiples: 0.4 },
    };
    expect(migrateSave(JSON.parse(JSON.stringify(s)))).toEqual(s);
    expect(migrateSave(null)).toEqual(emptySave());
    const bad = migrateSave({
      board: -3,
      stars: [9, 'x'],
      ratings: { nope: 1, primes: 7 },
      settings: { band: 'huge', calm: 'yes' },
    });
    expect(bad.board).toBe(1);
    expect(bad.stars).toEqual([0, 0]);
    expect(bad.ratings).toEqual({ primes: 1 });
    expect(bad.settings).toEqual({ calm: false, band: 'auto' });
  });

  it('starts over but keeps the settings', () => {
    const s = { ...emptySave(), board: 9, settings: { calm: true, band: 'older' as const } };
    expect(resetSave(s)).toEqual({ ...emptySave(), settings: s.settings });
  });
});

describe('boards and worlds', () => {
  it('has six boards a world, and the scenery comes round again after World 5', () => {
    expect(boardPlace(1)).toEqual({ world: 1, scene: 1, boardInWorld: 1 });
    expect(boardPlace(6)).toEqual({ world: 1, scene: 1, boardInWorld: 6 });
    expect(boardPlace(7)).toEqual({ world: 2, scene: 2, boardInWorld: 1 });
    expect(boardPlace(30)).toEqual({ world: 5, scene: 5, boardInWorld: 6 });
    expect(boardPlace(31)).toEqual({ world: 5, scene: 1, boardInWorld: 1 });
  });
});

describe('choosing rules', () => {
  it('picks from the age band, or the band a parent chose', () => {
    expect(bandFor(emptySave(), 6)).toBe('young');
    expect(bandFor({ ...emptySave(), settings: { calm: false, band: 'older' } }, 6)).toBe('older');
    const rng = createRng(1);
    for (let i = 0; i < 30; i++) {
      expect(BAND_FAMILIES.young).toContain(nextRule(emptySave(), 6, rng).rule.family);
      expect(BAND_FAMILIES.middle).toContain(nextRule(emptySave(), 9, rng).rule.family);
      expect(BAND_FAMILIES.older).toContain(nextRule(emptySave(), 11, rng).rule.family);
    }
  });

  it('never repeats the last family', () => {
    const rng = createRng(2);
    const save = { ...emptySave(), lastFamily: 'multiples' as const };
    for (let i = 0; i < 30; i++) expect(nextRule(save, 9, rng).rule.family).not.toBe('multiples');
  });

  it('starts older children in a band a little harder', () => {
    expect(rating(emptySave(), 'multiples', 'middle', 8)).toBeCloseTo(CN.rating.start);
    expect(rating(emptySave(), 'multiples', 'middle', 9)).toBeCloseTo(
      CN.rating.start + CN.rating.perYear,
    );
  });
});

describe('after a board', () => {
  it('moves on, keeps the best stars, and adjusts the family rating', () => {
    let s = afterBoard(emptySave(), { family: 'multiples', stars: 3, wrong: 0, points: 100 }, 8);
    expect(s.board).toBe(2);
    expect(s.stars).toEqual([3]);
    expect(s.points).toBe(100);
    expect(s.ratings.multiples).toBeCloseTo(CN.rating.start + CN.rating.step.clean);
    s = afterBoard(s, { family: 'bigAdd', stars: 1, wrong: 3, points: 20 }, 8);
    expect(s.ratings.bigAdd).toBeCloseTo(CN.rating.start + CN.rating.step.more);
    expect(summary(s)).toEqual({ stars: 4, maxStars: 90 });
  });

  it('pays coins for a board and its stars', () => {
    expect(boardCoins(3)).toBe(CN.coins.perBoard + 3 * CN.coins.perStar);
  });
});
