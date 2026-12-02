import { createRng, type Rng } from '../../../game/rng';
import { CN } from './config';
import { factFamily, fits, makeSnack, ruleFact, type Rule, type Snack } from './rules';
import { explain, type Why } from './why';

/**
 * One board being played: the grid of snacks, Rodney, the critters and the hearts. A pure
 * reducer: every action returns a new state, `tick` moves time on, and all randomness comes from
 * the seed kept in the state, so a board replays exactly in tests.
 */

export interface Pos {
  c: number;
  r: number;
}

export type CritterKind = 'crow' | 'badger' | 'skunk' | 'ants';

export interface Critter {
  id: number;
  kind: CritterKind;
  pos: Pos;
  /** Direction of travel: straight across for crows and ants, and away when leaving. */
  dir: Pos;
  /** ms until its next step, and the time a step takes. */
  stepIn: number;
  stepMs: number;
  steps: number;
  leaving: boolean;
}

export interface Warning {
  id: number;
  kind: CritterKind;
  pos: Pos;
  dir: Pos;
  ms: number;
}

export interface Square {
  snack: Snack;
  fits: boolean;
  eaten: boolean;
  /** Bumped up each time ants swap the snack, so the board can animate the change. */
  swaps: number;
}

export type Mood = 'idle' | 'chew' | 'yuck' | 'tumble' | 'cheer';

export type GameEvent =
  | 'step'
  | 'crunch'
  | 'yuck'
  | 'bump'
  | 'warn'
  | 'arrive'
  | 'hop'
  | 'cloud'
  | 'swap'
  | 'clear'
  | 'snackBreak';

export interface CrunchLog {
  family: string;
  fact: string;
  right: boolean;
}

export interface BoardState {
  seed: number;
  rule: Rule;
  /** Difficulty inside the rule's family, 0..1. */
  d: number;
  /** World number for critter speed and points (1–5) and the board within it (1–6). */
  world: number;
  boardInWorld: number;
  calm: boolean;
  squares: Square[];
  hero: {
    pos: Pos;
    path: Pos[];
    stepIn: number;
    facing: 1 | -1;
    mood: Mood;
    moodMs: number;
    safeMs: number;
  };
  critters: Critter[];
  warnings: Warning[];
  clouds: { pos: Pos; ms: number }[];
  hearts: number;
  /** On this try at the board: wrong crunches and bumps (hearts lost). */
  wrong: number;
  bumps: number;
  /** Points on this board, all tries (a snack break keeps them). */
  points: number;
  spawnIn: number;
  nextId: number;
  why: Why | null;
  whyMs: number;
  phase: 'play' | 'cleared' | 'snackBreak';
  /** What happened since the last `drain`: sounds and effects for the board to play. */
  events: GameEvent[];
  log: CrunchLog[];
}

export interface BoardSetup {
  rule: Rule;
  d: number;
  world: number;
  boardInWorld: number;
  calm: boolean;
  seed: number;
}

export const HOME: Pos = { c: 0, r: 0 };
const same = (a: Pos, b: Pos) => a.c === b.c && a.r === b.r;
const onGrid = (p: Pos) => p.c >= 0 && p.c < CN.cols && p.r >= 0 && p.r < CN.rows;
const idx = (p: Pos) => p.r * CN.cols + p.c;
export const squareAt = (s: BoardState, p: Pos) => s.squares[idx(p)]!;

/** Runs `fn` with an Rng seeded from the state, then stores the next seed. */
function withRng<T>(s: BoardState, fn: (rng: Rng) => T): T {
  const rng = createRng(s.seed);
  const out = fn(rng);
  s.seed = Math.floor(rng.next() * 2 ** 32);
  return out;
}

function between(rng: Rng, [lo, hi]: readonly [number, number]): number {
  return rng.int(lo, hi);
}

export function newBoard(setup: BoardSetup): BoardState {
  const rng = createRng(setup.seed);
  const count = CN.cols * CN.rows;
  const fitCount = between(rng, CN.fits);
  const order = Array.from({ length: count }, (_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = rng.int(0, i);
    [order[i], order[j]] = [order[j]!, order[i]!];
  }
  const yes = new Set(order.slice(0, fitCount));
  const squares: Square[] = order
    .map((_, i) => i)
    .map((i) => {
      const snack = makeSnack(setup.rule, yes.has(i), setup.d, rng);
      return { snack, fits: fits(setup.rule, snack), eaten: false, swaps: 0 };
    });
  return {
    seed: Math.floor(rng.next() * 2 ** 32),
    rule: setup.rule,
    d: setup.d,
    world: setup.world,
    boardInWorld: setup.boardInWorld,
    calm: setup.calm,
    squares,
    hero: { pos: HOME, path: [], stepIn: 0, facing: 1, mood: 'idle', moodMs: 0, safeMs: 0 },
    critters: [],
    warnings: [],
    clouds: [],
    hearts: CN.hearts,
    wrong: 0,
    bumps: 0,
    points: 0,
    spawnIn: between(rng, CN.firstSpawnMs),
    nextId: 1,
    why: null,
    whyMs: 0,
    phase: 'play',
    events: [],
    log: [],
  };
}

/** After a snack break: the same rule on a fresh board, hearts back, points kept. */
export function restartBoard(s: BoardState): BoardState {
  const next = newBoard({ ...s, seed: s.seed });
  return { ...next, points: s.points, log: s.log };
}

const copy = (s: BoardState): BoardState => structuredClone(s);

export const fitsLeft = (s: BoardState) => s.squares.filter((q) => q.fits && !q.eaten).length;

/** Stars for a cleared board: 3 with no hearts lost, 2 with one, else 1. */
export function boardStars(s: BoardState): 1 | 2 | 3 {
  const lost = s.wrong + s.bumps;
  return lost === 0 ? 3 : lost === 1 ? 2 : 1;
}

const playing = (s: BoardState) => s.phase === 'play' && !s.why;

// ---------------------------------------------------------------- the player's actions

const blocked = (s: BoardState, p: Pos) => s.clouds.some((c) => same(c.pos, p));

/** Shortest walk to `to` around stink clouds (empty when it can't be reached). */
export function findPath(s: BoardState, to: Pos): Pos[] {
  const from = s.hero.pos;
  if (same(from, to) || !onGrid(to) || blocked(s, to)) return [];
  const prev = new Map<number, Pos>();
  const seen = new Set([idx(from)]);
  const queue = [from];
  while (queue.length > 0) {
    const p = queue.shift()!;
    for (const d of [
      { c: 1, r: 0 },
      { c: -1, r: 0 },
      { c: 0, r: 1 },
      { c: 0, r: -1 },
    ]) {
      const n = { c: p.c + d.c, r: p.r + d.r };
      if (!onGrid(n) || seen.has(idx(n)) || blocked(s, n)) continue;
      seen.add(idx(n));
      prev.set(idx(n), p);
      if (same(n, to)) {
        const path = [n];
        let back = p;
        while (!same(back, from)) {
          path.unshift(back);
          back = prev.get(idx(back))!;
        }
        return path;
      }
      queue.push(n);
    }
  }
  return [];
}

/** Tap a square: Rodney walks there one square at a time (the first step comes at once). */
export function walkTo(state: BoardState, to: Pos): BoardState {
  if (!playing(state)) return state;
  const s = copy(state);
  s.hero.path = findPath(s, to);
  s.hero.stepIn = 0;
  return tick(s, 0);
}

/** An arrow key: one square that way. */
export function stepBy(state: BoardState, dc: number, dr: number): BoardState {
  const h = state.hero.pos;
  const to = { c: h.c + dc, r: h.r + dr };
  if (!onGrid(to) || blocked(state, to)) return state;
  return walkTo(state, to);
}

/** Crunch the snack Rodney stands on. */
export function crunch(state: BoardState): BoardState {
  if (!playing(state)) return state;
  const sq = squareAt(state, state.hero.pos);
  if (sq.eaten || state.hero.path.length > 0) return state;
  const s = copy(state);
  const q = squareAt(s, s.hero.pos);
  s.log.push({
    family: factFamily(s.rule, q.snack),
    fact: ruleFact(s.rule, q.snack),
    right: q.fits,
  });
  if (q.fits) {
    q.eaten = true;
    s.points += CN.points.perCrunch * s.world;
    s.hero.mood = 'chew';
    s.hero.moodMs = 450;
    s.events.push('crunch');
    if (fitsLeft(s) === 0) {
      s.phase = 'cleared';
      s.points += CN.points.clear * s.world;
      if (s.wrong + s.bumps === 0) s.points += CN.points.perfect * s.world;
      s.hero.mood = 'cheer';
      s.hero.moodMs = 0;
      s.events.push('clear');
    }
  } else {
    s.hearts -= 1;
    s.wrong += 1;
    s.why = explain(s.rule, q.snack);
    s.whyMs = CN.whyMs;
    s.hero.mood = 'yuck';
    s.hero.moodMs = 900;
    s.events.push('yuck');
  }
  return s;
}

/** Close the "why" picture (a tap, or it times out); out of hearts, that's a snack break. */
export function dismissWhy(state: BoardState): BoardState {
  if (!state.why) return state;
  const s = copy(state);
  s.why = null;
  s.whyMs = 0;
  if (s.hearts <= 0) {
    s.phase = 'snackBreak';
    s.events.push('snackBreak');
  }
  return s;
}

/** Hands over what happened since the last call, for sounds. */
export function drain(state: BoardState): [BoardState, GameEvent[]] {
  if (state.events.length === 0) return [state, []];
  return [{ ...state, events: [] }, state.events];
}

// ---------------------------------------------------------------- time passing

function stepMsFor(s: BoardState, kind: CritterKind): number {
  const speed = 1 - CN.speedUpPerWorld * (Math.min(s.world, CN.worlds) - 1);
  return Math.round(CN.critterStepMs[kind] * speed * (s.calm ? CN.calmSlowdown : 1));
}

function maxCritters(s: BoardState): number {
  const max = CN.maxCritters[Math.min(s.boardInWorld, CN.maxCritters.length) - 1] ?? 0;
  return s.calm ? Math.min(1, max) : max;
}

/** Bumps happen when a critter (not the ants) shares Rodney's square. */
function checkBump(s: BoardState) {
  if (s.hero.safeMs > 0 || s.phase !== 'play') return;
  const hit = s.critters.find((c) => c.kind !== 'ants' && same(c.pos, s.hero.pos));
  if (!hit) return;
  s.critters = s.critters.filter((c) => c !== hit);
  s.hearts -= 1;
  s.bumps += 1;
  s.hero.pos = HOME;
  s.hero.path = [];
  s.hero.mood = 'tumble';
  s.hero.moodMs = 700;
  s.hero.safeMs = CN.safeMs;
  s.events.push('bump');
  if (s.hearts <= 0 && !s.why) {
    s.phase = 'snackBreak';
    s.events.push('snackBreak');
  }
}

const DIRS: Pos[] = [
  { c: 1, r: 0 },
  { c: -1, r: 0 },
  { c: 0, r: 1 },
  { c: 0, r: -1 },
];

/** The direction from an edge square out of the grid, the quickest way. */
function outward(p: Pos): Pos {
  const options = [
    { d: p.c, dir: { c: -1, r: 0 } },
    { d: CN.cols - 1 - p.c, dir: { c: 1, r: 0 } },
    { d: p.r, dir: { c: 0, r: -1 } },
    { d: CN.rows - 1 - p.r, dir: { c: 0, r: 1 } },
  ];
  options.sort((a, b) => a.d - b.d);
  return options[0]!.dir;
}

function moveCritter(s: BoardState, k: Critter, rng: Rng) {
  const from = k.pos;
  if (k.kind === 'crow' || k.kind === 'ants' || k.leaving) {
    k.pos = { c: from.c + k.dir.c, r: from.r + k.dir.r };
  } else if (k.kind === 'badger') {
    const dc = s.hero.pos.c - from.c;
    const dr = s.hero.pos.r - from.r;
    const horizontal =
      Math.abs(dc) > Math.abs(dr) || (Math.abs(dc) === Math.abs(dr) && rng.next() < 0.5);
    k.dir = horizontal ? { c: Math.sign(dc), r: 0 } : { c: 0, r: Math.sign(dr) };
    k.pos = { c: from.c + k.dir.c, r: from.r + k.dir.r };
  } else {
    // Skunk: a random neighbour, not straight back if it can help it.
    const back = { c: -k.dir.c, r: -k.dir.r };
    const options = DIRS.filter((d) => onGrid({ c: from.c + d.c, r: from.r + d.r }));
    const forward = options.filter((d) => !same(d, back));
    const d = rng.pick(forward.length > 0 ? forward : options);
    k.dir = d;
    k.pos = { c: from.c + d.c, r: from.r + d.r };
    if ((k.steps + 1) % CN.cloudEvery === 0 && !same(from, s.hero.pos)) {
      s.clouds.push({ pos: from, ms: CN.cloudMs });
      s.events.push('cloud');
    }
  }
  k.steps += 1;
  if (!k.leaving && onGrid(k.pos)) {
    const limit =
      k.kind === 'badger' ? CN.badgerSteps : k.kind === 'skunk' ? CN.skunkSteps : Infinity;
    if (k.steps >= limit) {
      k.leaving = true;
      k.dir = outward(k.pos);
    }
  }
  if (k.kind === 'ants' && onGrid(k.pos)) swapSnack(s, k.pos, rng);
  s.events.push('hop');
}

/** Ants carry a snack off and leave another; the board always keeps a snack to find. */
function swapSnack(s: BoardState, p: Pos, rng: Rng) {
  const q = squareAt(s, p);
  if (q.eaten || same(p, s.hero.pos)) return;
  const others = s.squares.filter((o) => o !== q && o.fits && !o.eaten).length;
  const want = others === 0 ? true : rng.next() < 0.4;
  q.snack = makeSnack(s.rule, want, s.d, rng);
  q.fits = fits(s.rule, q.snack);
  q.swaps += 1;
  s.events.push('swap');
}

function spawn(s: BoardState, rng: Rng) {
  const kinds = CN.kindsByWorld[Math.min(s.world, CN.worlds) - 1]!;
  const kind = rng.pick(kinds) as CritterKind;
  // Entry squares on the edge, never close to Rodney.
  const edge: { pos: Pos; dir: Pos }[] = [];
  for (let r = 0; r < CN.rows; r++) {
    edge.push({ pos: { c: 0, r }, dir: { c: 1, r: 0 } });
    edge.push({ pos: { c: CN.cols - 1, r }, dir: { c: -1, r: 0 } });
  }
  for (let c = 0; c < CN.cols; c++) {
    edge.push({ pos: { c, r: 0 }, dir: { c: 0, r: 1 } });
    edge.push({ pos: { c, r: CN.rows - 1 }, dir: { c: 0, r: -1 } });
  }
  const far = edge.filter(
    (e) =>
      Math.abs(e.pos.c - s.hero.pos.c) + Math.abs(e.pos.r - s.hero.pos.r) >= 3 &&
      !s.warnings.some((w) => same(w.pos, e.pos)) &&
      !s.critters.some((k) => same(k.pos, e.pos)),
  );
  if (far.length === 0) return;
  const e = rng.pick(far);
  s.warnings.push({ id: s.nextId++, kind, pos: e.pos, dir: e.dir, ms: CN.warnMs });
  s.events.push('warn');
}

/** Moves time on by `dt` ms. The game waits while a "why" picture is up. */
export function tick(state: BoardState, dt: number): BoardState {
  if (state.phase !== 'play') return state;
  const s = copy(state);
  if (s.why) {
    s.whyMs -= dt;
    return s.whyMs <= 0 ? dismissWhy(s) : s;
  }
  withRng(s, (rng) => {
    const h = s.hero;
    h.safeMs = Math.max(0, h.safeMs - dt);
    if (h.moodMs > 0) {
      h.moodMs -= dt;
      if (h.moodMs <= 0) {
        h.moodMs = 0;
        h.mood = 'idle';
      }
    }

    // Rodney walks.
    h.stepIn -= dt;
    while (h.path.length > 0 && h.stepIn <= 0) {
      const next = h.path.shift()!;
      if (blocked(s, next)) {
        h.path = [];
        break;
      }
      if (next.c !== h.pos.c) h.facing = next.c > h.pos.c ? 1 : -1;
      h.pos = next;
      h.stepIn += CN.stepMs;
      s.events.push('step');
      checkBump(s);
    }
    if (h.path.length === 0) h.stepIn = Math.max(h.stepIn, 0);

    // Clouds fade.
    s.clouds = s.clouds.map((c) => ({ ...c, ms: c.ms - dt })).filter((c) => c.ms > 0);

    // Warnings turn into critters.
    for (const w of s.warnings) w.ms -= dt;
    for (const w of s.warnings.filter((x) => x.ms <= 0)) {
      const stepMs = stepMsFor(s, w.kind);
      s.critters.push({
        id: w.id,
        kind: w.kind,
        pos: w.pos,
        dir: w.dir,
        stepIn: stepMs,
        stepMs,
        steps: 0,
        leaving: false,
      });
      s.events.push('arrive');
      checkBump(s);
    }
    s.warnings = s.warnings.filter((x) => x.ms > 0);

    // Critters step.
    for (const k of s.critters) {
      k.stepIn -= dt;
      if (k.stepIn <= 0) {
        k.stepIn += k.stepMs;
        moveCritter(s, k, rng);
      }
    }
    s.critters = s.critters.filter((k) => onGrid(k.pos));
    checkBump(s);

    // New critters, up to this board's limit.
    if (s.critters.length + s.warnings.length < maxCritters(s)) {
      s.spawnIn -= dt;
      if (s.spawnIn <= 0) {
        spawn(s, rng);
        s.spawnIn = between(rng, CN.spawnGapMs);
      }
    }
  });
  return s;
}
