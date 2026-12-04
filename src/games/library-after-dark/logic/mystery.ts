import type { Rng } from '../../../game/rng';
import {
  CARRIES,
  KEYS,
  PAINTS,
  TOY_IDS,
  TOYS,
  type Carry,
  type KeyColor,
  type Paint,
  type ToyId,
} from '../content/toys';
import { LAD, type Difficulty } from './config';

/** Tonight's look for one toy. Pure. */
export interface ToyLook {
  id: ToyId;
  key: KeyColor;
  carry: Carry;
  paint: Paint;
}

export type Trait = 'key' | 'carry' | 'paint' | 'rolls';

/** A clue about Smudge's toy: it has (or, on Hard, doesn't have) a trait. */
export interface Clue {
  trait: Trait;
  /** For `rolls`: 'yes' or 'no'. */
  value: string;
  not: boolean;
}

export interface Mystery {
  toys: ToyLook[];
  smudge: ToyId;
  /** The clues, in the order books give them. Together they point to Smudge's toy only. */
  clues: Clue[];
}

const valueOf = (t: ToyLook, trait: Trait): string =>
  trait === 'rolls' ? (TOYS[t.id].rolls ? 'yes' : 'no') : t[trait];

export const fits = (t: ToyLook, c: Clue): boolean => (valueOf(t, c.trait) === c.value) !== c.not;

/** The toys every clue fits. */
export const suspects = (toys: readonly ToyLook[], clues: readonly Clue[]): ToyLook[] =>
  toys.filter((t) => clues.every((c) => fits(t, c)));

const TRAITS: Record<Difficulty, Trait[]> = {
  easy: ['key', 'carry'],
  medium: ['key', 'carry', 'paint', 'rolls'],
  hard: ['key', 'carry', 'paint', 'rolls'],
};

const VALUES: Record<Trait, readonly string[]> = {
  key: KEYS,
  carry: CARRIES,
  paint: PAINTS,
  rolls: ['yes', 'no'],
};

function shuffle<T>(rng: Rng, items: readonly T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = rng.int(0, i);
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

/** Every clue size `n` set from `pool`, in a shuffled order. */
function* combos<T>(pool: readonly T[], n: number, start = 0, acc: T[] = []): Generator<T[]> {
  if (acc.length === n) {
    yield acc;
    return;
  }
  for (let i = start; i < pool.length; i++) yield* combos(pool, n, i + 1, [...acc, pool[i]!]);
}

/**
 * Plans a night: the toys' looks, Smudge's toy and exactly `LAD.clues[d]` clues that together
 * leave only his toy, where every clue is needed (drop any one and two toys fit).
 */
export function planMystery(d: Difficulty, rng: Rng): Mystery {
  const n = LAD.clues[d];
  for (let tries = 0; tries < 500; tries++) {
    const ids = shuffle(rng, TOY_IDS).slice(0, LAD.toys[d]);
    const toys: ToyLook[] = ids.map((id) => ({
      id,
      key: rng.pick(KEYS),
      carry: rng.pick(CARRIES),
      paint: rng.pick(PAINTS),
    }));
    const smudge = rng.pick(toys);
    const pool: Clue[] = [];
    for (const trait of TRAITS[d]) {
      const v = valueOf(smudge, trait);
      pool.push({ trait, value: v, not: false });
      if (LAD.negations[d] && trait !== 'rolls')
        for (const other of VALUES[trait])
          if (other !== v) pool.push({ trait, value: other, not: true });
    }
    // A clue that rules nobody out is never useful.
    const useful = shuffle(
      rng,
      pool.filter((c) => toys.some((t) => !fits(t, c))),
    );
    for (const set of combos(useful, n)) {
      if (new Set(set.map((c) => c.trait + c.value)).size < n) continue;
      if (suspects(toys, set).length !== 1) continue;
      const allNeeded = set.every(
        (_, i) =>
          suspects(
            toys,
            set.filter((__, j) => j !== i),
          ).length > 1,
      );
      if (!allNeeded) continue;
      // Hard nights use at least one "not" clue.
      if (LAD.negations[d] && !set.some((c) => c.not)) continue;
      return { toys, smudge: smudge.id, clues: shuffle(rng, set) };
    }
  }
  throw new Error(`no mystery found for ${d}`);
}
