import { createRng } from '../../../game/rng';
import type { Region } from '../content/stops';
import { WW } from './config';
import { passDays, type Trip } from './trip';

/**
 * The hunting mini-game: for 20 seconds animals run across a meadow; tap one to catch it (it
 * turns into a food bundle in a puff of dust). The family can carry 100 pounds back. Each hunt
 * since the last stop leaves fewer animals. Pure: the schedule comes from a seed.
 */

export type AnimalKind = 'buffalo' | 'antelope' | 'deer' | 'rabbit' | 'bird';

export const ANIMAL: Record<AnimalKind, { lb: number; w: number; h: number; speed: number }> = {
  buffalo: { lb: 400, w: 230, h: 150, speed: 110 },
  antelope: { lb: 50, w: 150, h: 120, speed: 330 },
  deer: { lb: 80, w: 150, h: 135, speed: 250 },
  rabbit: { lb: 3, w: 70, h: 56, speed: 300 },
  bird: { lb: 2, w: 66, h: 52, speed: 270 },
};

const BY_REGION: Record<Region, AnimalKind[]> = {
  prairie: ['rabbit', 'bird', 'deer', 'rabbit'],
  platte: ['buffalo', 'antelope', 'rabbit', 'bird'],
  plains: ['buffalo', 'antelope', 'antelope', 'rabbit', 'bird'],
  mountains: ['antelope', 'deer', 'bird', 'rabbit'],
  snake: ['rabbit', 'bird', 'antelope'],
  blue: ['deer', 'deer', 'bird', 'rabbit'],
  columbia: ['deer', 'rabbit', 'bird'],
};

/** Field size in design units, and the lanes animals run in (their feet's y). */
export const FIELD = { w: 1280, lanes: [430, 540, 650, 740] } as const;

export interface Animal {
  id: number;
  kind: AnimalKind;
  /** Feet line. */
  y: number;
  dir: 1 | -1;
  speed: number;
  /** When it enters, ms from the start. */
  at: number;
}

/** The hunt's animals, from a seed. `thinned` (0..) is the number of hunts since the last stop. */
export function huntPlan(region: Region, seed: number, thinned: number): Animal[] {
  const rng = createRng(seed);
  const kinds = BY_REGION[region];
  const count = Math.max(3, Math.round(14 * Math.pow(WW.hunt.thinning, thinned)));
  const out: Animal[] = [];
  for (let i = 0; i < count; i++) {
    const kind = rng.pick(kinds);
    const a = ANIMAL[kind];
    // Big animals keep to the far lanes so they don't cover the small ones.
    const lane = kind === 'buffalo' ? rng.int(0, 1) : rng.int(0, FIELD.lanes.length - 1);
    out.push({
      id: i,
      kind,
      y: FIELD.lanes[lane]!,
      dir: rng.next() < 0.5 ? 1 : -1,
      speed: a.speed * (0.85 + rng.next() * 0.3),
      at: Math.round(500 + (i * (WW.hunt.ms - 4000)) / count + rng.int(0, 600)),
    });
  }
  return out;
}

/** Where an animal's middle is at time t (ms), or null when it isn't on the field. */
export function animalX(a: Animal, t: number): number | null {
  if (t < a.at) return null;
  const w = ANIMAL[a.kind].w;
  const run = ((t - a.at) / 1000) * a.speed;
  const x = a.dir === 1 ? -w / 2 + run : FIELD.w + w / 2 - run;
  if (x < -w || x > FIELD.w + w) return null;
  return x;
}

/** The animal under a tap (generous: the box grows by a quarter), nearest first. */
export function hitTest(
  plan: readonly Animal[],
  t: number,
  x: number,
  y: number,
  caught: ReadonlySet<number>,
): Animal | null {
  let best: Animal | null = null;
  let bestD = Infinity;
  for (const a of plan) {
    if (caught.has(a.id)) continue;
    const ax = animalX(a, t);
    if (ax === null) continue;
    const { w, h } = ANIMAL[a.kind];
    const cy = a.y - h / 2;
    const dx = Math.abs(x - ax);
    const dy = Math.abs(y - cy);
    if (dx <= w * 0.62 && dy <= h * 0.62) {
      const d = dx + dy;
      if (d < bestD) {
        bestD = d;
        best = a;
      }
    }
  }
  return best;
}

export function shotsFor(trip: Trip): number {
  return trip.difficulty === 'easy' ? WW.hunt.easyShots : trip.shot;
}

export interface HuntResult {
  caught: number;
  pounds: number;
  carried: number;
  shotsUsed: number;
}

export function huntResult(
  plan: readonly Animal[],
  caught: ReadonlySet<number>,
  shotsUsed: number,
): HuntResult {
  const pounds = plan.filter((a) => caught.has(a.id)).reduce((s, a) => s + ANIMAL[a.kind].lb, 0);
  return {
    caught: caught.size,
    pounds,
    carried: Math.min(WW.hunt.carry, pounds),
    shotsUsed,
  };
}

/** The trip after a hunt: a day passes, food and shot change, the land thins out. */
export function afterHunt(trip: Trip, r: HuntResult): Trip {
  const t = passDays(trip, 1);
  return {
    ...t,
    food: t.food + r.carried,
    shot: trip.difficulty === 'easy' ? t.shot : Math.max(0, t.shot - r.shotsUsed),
    hunts: trip.hunts + 1,
  };
}

export function canHunt(trip: Trip): boolean {
  return trip.started && shotsFor(trip) > 0;
}
