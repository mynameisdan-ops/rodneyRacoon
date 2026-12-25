import type { Side } from '../../../board/rules';
import type { Rng } from '../../../game/rng';
import { MAHJONG } from './config';
import { neighbors, type Layout } from './layouts';
import { FULL_SET, groupOf, matches, PICTURE_SET, pointsOf } from './tiles';

/** An empty slot. */
export const NONE = -1;

/** A pair taken off: the two slots and the faces that were on them. */
export interface Taken {
  slots: readonly [number, number];
  faces: readonly [number, number];
}

/** A board being cleared. Never changed in place. */
export interface Pile {
  layout: Layout;
  /** The face on each slot, or `NONE`. */
  faces: readonly number[];
  taken: readonly Taken[];
  /** Pairs taken before the last shuffle: those can't be put back. */
  fixed: number;
  hints: number;
  shuffles: number;
}

/** Can the tile on a slot be taken: nothing on top, and its left or right side clear? */
export function isFree(layout: Layout, faces: readonly number[], slot: number): boolean {
  const { above, left, right } = neighbors(layout)[slot]!;
  const clear = (list: number[]) => list.every((s) => faces[s] === NONE);
  return faces[slot] !== NONE && clear(above) && (clear(left) || clear(right));
}

const slotsOf = (faces: readonly number[]): number[] =>
  faces.flatMap((f, slot) => (f === NONE ? [] : [slot]));

export const freeSlots = (layout: Layout, faces: readonly number[]): number[] =>
  slotsOf(faces).filter((slot) => isFree(layout, faces, slot));

/** Every pair that can be taken now. */
export function pairs(layout: Layout, faces: readonly number[]): [number, number][] {
  const free = freeSlots(layout, faces);
  return free.flatMap((a, i) =>
    free
      .slice(i + 1)
      .filter((b) => matches(faces[a]!, faces[b]!))
      .map((b): [number, number] => [a, b]),
  );
}

function shuffled<T>(items: readonly T[], rng: Rng): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = rng.int(0, i);
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

const TRIES = 60;

/**
 * Puts pairs on slots so the board can be cleared: it takes the empty board apart two free slots
 * at a time and gives each two the next pair. Null if it kept getting stuck.
 */
function deal(
  layout: Layout,
  slots: readonly number[],
  set: readonly (readonly [number, number])[],
  rng: Rng,
): number[] | null {
  for (let t = 0; t < TRIES; t++) {
    const left = layout.slots.map(() => NONE);
    for (const s of slots) left[s] = 0;
    const faces = layout.slots.map(() => NONE);
    let done = true;
    for (const pair of shuffled(set, rng)) {
      const free = freeSlots(layout, left);
      if (free.length < 2) {
        done = false;
        break;
      }
      const [a, b] = shuffled(free, rng) as [number, number];
      faces[a] = pair[0];
      faces[b] = pair[1];
      left[a] = NONE;
      left[b] = NONE;
    }
    if (done) return faces;
  }
  return null;
}

export function newPile(layout: Layout, rng: Rng): Pile {
  const set = layout.pictures ? PICTURE_SET : FULL_SET;
  const count = layout.slots.length / 2;
  const all = layout.slots.map((_, i) => i);
  for (;;) {
    const faces = deal(layout, all, shuffled(set, rng).slice(0, count), rng);
    if (faces) return { layout, faces, taken: [], fixed: 0, hints: 0, shuffles: 0 };
  }
}

/** Takes a pair off; null if they don't match or aren't free. */
export function take(p: Pile, a: number, b: number): Pile | null {
  const fa = p.faces[a] ?? NONE;
  const fb = p.faces[b] ?? NONE;
  if (a === b || fa === NONE || fb === NONE || !matches(fa, fb)) return null;
  if (!isFree(p.layout, p.faces, a) || !isFree(p.layout, p.faces, b)) return null;
  const faces = [...p.faces];
  faces[a] = NONE;
  faces[b] = NONE;
  return { ...p, faces, taken: [...p.taken, { slots: [a, b], faces: [fa, fb] }] };
}

/** Puts the last `n` pairs back, as far as the last shuffle. */
export function putBack(p: Pile, n: number): Pile {
  const keep = Math.max(p.fixed, p.taken.length - n);
  const faces = [...p.faces];
  for (const { slots, faces: f } of p.taken.slice(keep)) {
    faces[slots[0]] = f[0];
    faces[slots[1]] = f[1];
  }
  return { ...p, faces, taken: p.taken.slice(0, keep) };
}

/** Pairs up what's left on the board, by what matches. */
function pairUp(faces: readonly number[]): [number, number][] {
  const sorted = faces.filter((f) => f !== NONE).sort((a, b) => groupOf(a) - groupOf(b) || a - b);
  return sorted.flatMap((f, i): [number, number][] => (i % 2 === 0 ? [[f, sorted[i + 1]!]] : []));
}

/**
 * Deals what's left again so it can be cleared. If the shape itself can't be (the last two are
 * stacked), the tiles are laid out flat instead.
 */
export function shuffle(p: Pile, rng: Rng): Pile {
  const set = pairUp(p.faces);
  const flat = p.layout.slots
    .map((s, slot) => ({ ...s, slot }))
    .sort((a, b) => a.z - b.z || a.y - b.y || a.x - b.x)
    .slice(0, set.length * 2)
    .map((s) => s.slot);
  const faces = deal(p.layout, slotsOf(p.faces), set, rng) ?? deal(p.layout, flat, set, rng);
  if (!faces) return p;
  return { ...p, faces, fixed: p.taken.length, shuffles: p.shuffles + 1 };
}

export const cleared = (p: Pile): boolean => p.faces.every((f) => f === NONE);
export const stuck = (p: Pile): boolean => !cleared(p) && pairs(p.layout, p.faces).length === 0;

/** Playing in turns: whose turn it is, and each side's points. Side 0 goes first. */
export const turnOf = (p: Pile): Side => (p.taken.length % 2) as Side;
export function points(p: Pile): [number, number] {
  const out: [number, number] = [0, 0];
  p.taken.forEach((t, i) => (out[i % 2 === 0 ? 0 : 1] += pointsOf(t.faces[0])));
  return out;
}

/** Stars for clearing a board alone, by how much help it took. */
export function starsFor(p: Pile): number {
  const help = p.hints + p.shuffles;
  return help <= MAHJONG.helpFor.three ? 3 : help <= MAHJONG.helpFor.two ? 2 : 1;
}

export const soloCoins = (p: Pile): number =>
  Math.round(p.layout.slots.length / MAHJONG.tilesPerCoin) + starsFor(p) * MAHJONG.coinsPerStar;

/** Rodney's pair: worth the most, less (if he's wary) the best it leaves the other side. */
export function rodneyPair(
  p: Pile,
  { wild, wary }: { wild: number; wary: number },
  rng: Rng,
): [number, number] | null {
  const all = pairs(p.layout, p.faces);
  if (all.length === 0) return null;
  if (rng.next() < wild) return rng.pick(all);
  const scored = all.map((pair) => {
    const mine = pointsOf(p.faces[pair[0]]!);
    if (wary === 0) return { pair, score: mine };
    const next = take(p, ...pair)!;
    const theirs = Math.max(
      0,
      ...pairs(next.layout, next.faces).map(([a]) => pointsOf(next.faces[a]!)),
    );
    return { pair, score: mine - wary * theirs };
  });
  const best = Math.max(...scored.map((s) => s.score));
  return rng.pick(scored.filter((s) => s.score === best)).pair;
}
