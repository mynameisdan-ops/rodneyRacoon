import { describe, expect, it } from 'vitest';
import { CN } from './config';
import {
  boardStars,
  crunch,
  dismissWhy,
  drain,
  findPath,
  fitsLeft,
  HOME,
  newBoard,
  restartBoard,
  squareAt,
  stepBy,
  tick,
  walkTo,
  type BoardState,
  type Pos,
} from './play';
import type { Rule } from './rules';

const RULE: Rule = { kind: 'multiples', family: 'multiples', m: 3, max: 30 };

function board(over: Partial<Parameters<typeof newBoard>[0]> = {}): BoardState {
  return newBoard({
    rule: RULE,
    d: 0.5,
    world: 1,
    boardInWorld: 1,
    calm: false,
    seed: 42,
    ...over,
  });
}

function run(s: BoardState, ms: number, step = 50): BoardState {
  for (let t = 0; t < ms; t += step) s = tick(s, step);
  return s;
}

function find(s: BoardState, want: boolean): Pos {
  for (let r = 0; r < CN.rows; r++) {
    for (let c = 0; c < CN.cols; c++) {
      const q = squareAt(s, { c, r });
      if (q.fits === want && !q.eaten) return { c, r };
    }
  }
  throw new Error('none');
}

function goTo(s: BoardState, p: Pos): BoardState {
  s = walkTo(s, p);
  return run(s, CN.stepMs * 12);
}

describe('a new board', () => {
  it('has 30 snacks, about 40% fitting, and starts at home with 3 hearts', () => {
    for (let seed = 1; seed < 20; seed++) {
      const s = board({ seed });
      expect(s.squares).toHaveLength(30);
      const n = fitsLeft(s);
      expect(n).toBeGreaterThanOrEqual(CN.fits[0]);
      expect(n).toBeLessThanOrEqual(CN.fits[1]);
      expect(s.hero.pos).toEqual(HOME);
      expect(s.hearts).toBe(3);
    }
  });

  it('is the same for the same seed', () => {
    expect(board().squares).toEqual(board().squares);
  });
});

describe('walking', () => {
  it('takes the first step at once, then one square per step time', () => {
    let s = walkTo(board(), { c: 3, r: 0 });
    expect(s.hero.pos).toEqual({ c: 1, r: 0 });
    s = tick(s, CN.stepMs);
    expect(s.hero.pos).toEqual({ c: 2, r: 0 });
    s = tick(s, CN.stepMs);
    expect(s.hero.pos).toEqual({ c: 3, r: 0 });
  });

  it('goes around stink clouds', () => {
    const s = board();
    s.clouds = [{ pos: { c: 1, r: 0 }, ms: 3000 }];
    const path = findPath(s, { c: 2, r: 0 });
    expect(path.some((p) => p.c === 1 && p.r === 0)).toBe(false);
    expect(path.at(-1)).toEqual({ c: 2, r: 0 });
  });

  it('moves one square with an arrow key and stays on the grid', () => {
    let s = stepBy(board(), 1, 0);
    expect(s.hero.pos).toEqual({ c: 1, r: 0 });
    s = stepBy(board(), -1, 0);
    expect(s.hero.pos).toEqual(HOME);
  });
});

describe('crunching', () => {
  it('eats a right snack for points', () => {
    let s = goTo(board(), find(board(), true));
    const before = fitsLeft(s);
    s = crunch(s);
    expect(fitsLeft(s)).toBe(before - 1);
    expect(s.points).toBe(CN.points.perCrunch);
    expect(s.hearts).toBe(3);
    const [, events] = drain(s);
    expect(events).toContain('crunch');
    expect(s.log.at(-1)?.right).toBe(true);
  });

  it('spits out a wrong one: a heart goes, the why picture shows and the game waits', () => {
    let s = goTo(board(), find(board(), false));
    s = crunch(s);
    expect(s.hearts).toBe(2);
    expect(s.why?.kind).toBe('track');
    expect(squareAt(s, s.hero.pos).eaten).toBe(false);
    const frozen = tick(s, 1000);
    expect(frozen.hero).toEqual(s.hero);
    expect(dismissWhy(s).why).toBeNull();
    expect(run(s, CN.whyMs + 100).why).toBeNull();
  });

  it('takes a snack break after the last heart, then starts fresh with points kept', () => {
    let s = goTo(board(), find(board(), true));
    s = crunch(s);
    for (let i = 0; i < 3; i++) {
      s = goTo(s, find(s, false));
      s = dismissWhy(crunch(s));
    }
    expect(s.phase).toBe('snackBreak');
    const again = restartBoard(s);
    expect(again.phase).toBe('play');
    expect(again.hearts).toBe(3);
    expect(again.points).toBe(s.points);
    expect(again.wrong).toBe(0);
  });

  it('clears the board when every right snack is eaten, with bonus points and stars', () => {
    let s = board();
    while (fitsLeft(s) > 0) s = crunch(goTo(s, find(s, true)));
    expect(s.phase).toBe('cleared');
    const n = s.log.length;
    expect(s.points).toBe(n * CN.points.perCrunch + CN.points.clear + CN.points.perfect);
    expect(boardStars(s)).toBe(3);
    s.wrong = 1;
    expect(boardStars(s)).toBe(2);
    s.bumps = 2;
    expect(boardStars(s)).toBe(1);
  });
});

describe('critters', () => {
  it('stay away on the first two boards of a world', () => {
    const s = run(board({ boardInWorld: 2 }), 20000);
    expect(s.critters).toHaveLength(0);
    expect(s.warnings).toHaveLength(0);
  });

  it('come after a blinking warning, never more than the board allows', () => {
    let s = board({ boardInWorld: 6, world: 3, seed: 7 });
    let warned = false;
    for (let t = 0; t < 30000; t += 50) {
      s = tick(s, 50);
      if (s.warnings.length > 0) warned = true;
      expect(s.critters.length + s.warnings.length).toBeLessThanOrEqual(3);
      s.hero.safeMs = 99999; // keep Rodney out of the way
    }
    expect(warned).toBe(true);
  });

  it('only one at a time, and slower, in calm mode', () => {
    let s = board({ boardInWorld: 6, calm: true, seed: 9 });
    for (let t = 0; t < 30000; t += 50) {
      s = tick(s, 50);
      s.hero.safeMs = 99999;
      expect(s.critters.length + s.warnings.length).toBeLessThanOrEqual(1);
      for (const k of s.critters) expect(k.stepMs).toBeGreaterThan(CN.critterStepMs[k.kind]);
    }
  });

  it('a bump costs a heart and sends Rodney home, then he is safe for a moment', () => {
    let s = goTo(board({ boardInWorld: 3 }), { c: 2, r: 2 });
    s.critters = [
      {
        id: 1,
        kind: 'crow',
        pos: { c: 1, r: 2 },
        dir: { c: 1, r: 0 },
        stepIn: 10,
        stepMs: 900,
        steps: 0,
        leaving: false,
      },
    ];
    s = tick(s, 20);
    expect(s.hearts).toBe(2);
    expect(s.hero.pos).toEqual(HOME);
    expect(s.hero.safeMs).toBeGreaterThan(0);
    expect(s.critters).toHaveLength(0);
  });

  it('ants swap snacks but never bump, and the board always keeps a snack to find', () => {
    let s = board({ world: 3 });
    // Eat all but one right snack.
    while (fitsLeft(s) > 1) s = crunch(goTo(s, find(s, true)));
    s.hero.pos = HOME;
    s.critters = [
      {
        id: 1,
        kind: 'ants',
        pos: { c: 0, r: 1 },
        dir: { c: 1, r: 0 },
        stepIn: 10,
        stepMs: 100,
        steps: 0,
        leaving: false,
      },
    ];
    for (let i = 0; i < 8; i++) {
      s = tick(s, 100);
      expect(fitsLeft(s)).toBeGreaterThanOrEqual(1);
    }
    expect(s.hearts).toBe(3);
  });

  it('a badger heads for Rodney', () => {
    let s = board({ boardInWorld: 3 });
    s.critters = [
      {
        id: 1,
        kind: 'badger',
        pos: { c: 5, r: 0 },
        dir: { c: -1, r: 0 },
        stepIn: 100,
        stepMs: 100,
        steps: 0,
        leaving: false,
      },
    ];
    s = tick(s, 100);
    expect(s.critters[0]?.pos).toEqual({ c: 4, r: 0 });
  });

  it('a skunk leaves stink clouds that fade', () => {
    let s = board({ boardInWorld: 3, seed: 5 });
    s.hero.pos = { c: 5, r: 4 };
    s.critters = [
      {
        id: 1,
        kind: 'skunk',
        pos: { c: 2, r: 2 },
        dir: { c: 1, r: 0 },
        stepIn: 100,
        stepMs: 100,
        steps: 0,
        leaving: false,
      },
    ];
    s.spawnIn = 1e9;
    s.hero.safeMs = 1e9;
    s = run(s, 100 * CN.cloudEvery, 100);
    expect(s.clouds.length).toBeGreaterThan(0);
    s.critters = [];
    s = run(s, CN.cloudMs + 200, 100);
    expect(s.clouds).toHaveLength(0);
  });
});
