import { describe, expect, it } from 'vitest';
import type { Level } from '../../../board/config';
import { createRng } from '../../../game/rng';
import { MAHJONG } from './config';
import { getLayout, LAYOUTS, neighbors } from './layouts';
import {
  cleared,
  isFree,
  newPile,
  NONE,
  pairs,
  points,
  putBack,
  rodneyPair,
  shuffle,
  soloCoins,
  starsFor,
  stuck,
  take,
  turnOf,
  type Pile,
} from './pile';
import {
  afterPile,
  emptySave,
  fromSaved,
  migrateSave,
  summary,
  toSaved,
  winnerOf,
} from './progress';
import { faceOf, FULL_SET, matches, pointsOf } from './tiles';

const turtle = getLayout('turtle')!;
const pond = getLayout('pond')!;

/** Takes random pairs, shuffling when stuck, until the board is clear. */
function playOut(p: Pile, seed: number): Pile {
  const rng = createRng(seed);
  while (!cleared(p)) {
    if (stuck(p)) p = shuffle(p, rng);
    else p = take(p, ...rng.pick(pairs(p.layout, p.faces)))!;
  }
  return p;
}

describe('mahjong tiles', () => {
  it('has a full set of 144', () => {
    expect(FULL_SET).toHaveLength(72);
    expect(FULL_SET.every(([a, b]) => matches(a, b))).toBe(true);
  });
  it('matches any two flowers, or seasons, and otherwise only twins', () => {
    expect(matches(34, 37)).toBe(true);
    expect(matches(38, 41)).toBe(true);
    expect(matches(37, 38)).toBe(false);
    expect(matches(0, 9)).toBe(false);
  });
  it('scores a pair its number', () => {
    expect(faceOf(26)).toEqual({ suit: 'character', n: 9 });
    expect([0, 8, 13, 27, 33, 35, 41].map(pointsOf)).toEqual([1, 9, 5, 10, 10, 12, 12]);
  });
});

describe('mahjong layouts', () => {
  it.each(LAYOUTS.map((l) => [l.id, l] as const))('%s: even, no overlaps, held up', (_, l) => {
    expect(l.slots.length % 2).toBe(0);
    l.slots.forEach((a, i) => {
      for (const b of l.slots.slice(i + 1))
        expect(a.z === b.z && Math.abs(a.x - b.x) < 2 && Math.abs(a.y - b.y) < 2).toBe(false);
      if (a.z > 0) expect(neighbors(l).some((n) => n.above.includes(i))).toBe(true);
    });
  });
  it('gets bigger from one to the next, up to the classic 144', () => {
    const sizes = LAYOUTS.map((l) => l.slots.length);
    expect(sizes).toEqual([...sizes].sort((a, b) => a - b));
    expect(sizes.at(-1)).toBe(144);
  });
});

describe('clearing a board', () => {
  it('frees a tile with nothing on top and one side clear', () => {
    const p = newPile(pond, createRng(1));
    // A corner is free; its neighbor is shut in on both sides; the middle has a tile on it.
    expect(isFree(pond, p.faces, 0)).toBe(true);
    expect(isFree(pond, p.faces, 1)).toBe(false);
    expect(isFree(pond, p.faces, 8)).toBe(false);
    const faces = [...p.faces];
    faces[0] = NONE;
    expect(isFree(pond, faces, 1)).toBe(true);
  });

  it.each(LAYOUTS.map((l) => [l.id, l] as const))('%s can always be cleared', (_, l) => {
    for (let seed = 0; seed < 4; seed++) {
      const p = newPile(l, createRng(seed));
      expect(stuck(p)).toBe(false);
      expect(p.faces.filter((f) => f === NONE)).toHaveLength(0);
      expect(playOut(p, seed).taken).toHaveLength(l.slots.length / 2);
    }
  });

  it('lays the last two out flat if they are stacked', () => {
    // Slot 7 of the bottom layer is under slot 24, the first of the top one.
    const faces = pond.slots.map(() => NONE);
    const under = neighbors(pond).findIndex((n) => n.above.includes(24));
    faces[under] = 5;
    faces[24] = 5;
    const p = { ...newPile(pond, createRng(1)), faces };
    expect(stuck(p)).toBe(true);
    const next = shuffle(p, createRng(2));
    expect(stuck(next)).toBe(false);
    expect(next.shuffles).toBe(1);
  });

  it('puts pairs back, but not from before a shuffle', () => {
    const rng = createRng(3);
    const start = newPile(turtle, rng);
    const one = take(start, ...pairs(turtle, start.faces)[0]!)!;
    expect(putBack(one, 1)).toEqual(start);
    const mixed = shuffle(one, rng);
    expect(putBack(mixed, 1)).toEqual(mixed);
    const two = take(mixed, ...pairs(turtle, mixed.faces)[0]!)!;
    expect(putBack(two, 5)).toEqual(mixed);
  });

  it('refuses tiles that don’t match or aren’t free', () => {
    const p = newPile(turtle, createRng(4));
    const [a, b] = pairs(turtle, p.faces)[0]!;
    const odd = turtle.slots.findIndex(
      (_, s) => isFree(turtle, p.faces, s) && !matches(p.faces[s]!, p.faces[a]!),
    );
    expect(take(p, a, odd)).toBeNull();
    expect(take(p, a, a)).toBeNull();
    const shut = turtle.slots.findIndex((_, s) => !isFree(turtle, p.faces, s));
    const faces = [...p.faces];
    faces[shut] = faces[a]!;
    expect(take({ ...p, faces }, a, shut)).toBeNull();
    expect(take(p, a, b)).not.toBeNull();
  });

  it('gives fewer stars for more help', () => {
    const p = newPile(pond, createRng(1));
    expect([0, 1, 3, 4].map((hints) => starsFor({ ...p, hints }))).toEqual([3, 2, 2, 1]);
    expect(soloCoins(p)).toBeGreaterThan(soloCoins({ ...p, shuffles: 9 }));
  });
});

describe('taking turns', () => {
  it('scores each side its own pairs', () => {
    let p = newPile(getLayout('castle')!, createRng(5));
    const seen: number[] = [];
    for (let i = 0; i < 4; i++) {
      expect(turnOf(p)).toBe(i % 2);
      const pair = pairs(p.layout, p.faces)[0]!;
      seen.push(pointsOf(p.faces[pair[0]]!));
      p = take(p, ...pair)!;
    }
    expect(points(p)).toEqual([seen[0]! + seen[2]!, seen[1]! + seen[3]!]);
  });

  it('Rodney plays each level better than the one below', () => {
    const wins = (a: Level, b: Level) => {
      let won = 0;
      for (let seed = 0; seed < 24; seed++) {
        const rng = createRng(seed);
        const side = seed % 2;
        let p = newPile(getLayout('castle')!, rng);
        while (!cleared(p)) {
          if (stuck(p)) p = shuffle(p, rng);
          else p = take(p, ...rodneyPair(p, MAHJONG.skill[turnOf(p) === side ? a : b], rng)!)!;
        }
        if (winnerOf(p) === side) won++;
      }
      return won;
    };
    expect(wins('medium', 'easy')).toBeGreaterThan(14);
    expect(wins('hard', 'medium')).toBeGreaterThan(12);
  });
});

describe('mahjong saves', () => {
  const p = take(
    newPile(pond, createRng(1)),
    ...pairs(pond, newPile(pond, createRng(1)).faces)[0]!,
  )!;

  it('picks a board up where it was, alone or in turns', () => {
    for (const mode of ['solo', { foe: null }, { foe: { level: 'hard', side: 0 } }] as const) {
      const save = migrateSave(JSON.parse(JSON.stringify(afterPile(emptySave(), p, mode))));
      expect(save.current!.mode).toEqual(mode);
      expect(fromSaved(save.current!)).toEqual(p);
    }
  });

  it('drops a board it can’t read, and keeps the rest', () => {
    const good = afterPile(
      { ...emptySave(), boards: { pond: { stars: 2, clears: 1 } } },
      p,
      'solo',
    );
    const bad = [
      { ...toSaved(p, 'solo'), layout: 'moon' },
      { ...toSaved(p, 'solo'), faces: [1, 2] },
      { ...toSaved(p, 'solo'), taken: [] },
      { ...toSaved(p, 'solo'), mode: { foe: { level: 'genius', side: 0 } } },
      7,
    ];
    for (const current of bad)
      expect(migrateSave({ ...good, current })).toEqual({ ...good, current: null });
    expect(migrateSave(null)).toEqual(emptySave());
  });

  it('keeps the best stars and counts a cleared board', () => {
    const done = playOut(p, 1);
    let save = afterPile(emptySave(), { ...done, hints: 0, shuffles: 0 }, 'solo');
    save = afterPile(save, { ...done, hints: 9 }, 'solo');
    expect(save.boards.pond).toEqual({ stars: 3, clears: 2 });
    expect(save.current).toBeNull();
    expect(summary(save)).toEqual({ stars: 3, maxStars: 21 });
    expect(afterPile(save, done, { foe: null }).friendGames).toBe(1);
  });
});
