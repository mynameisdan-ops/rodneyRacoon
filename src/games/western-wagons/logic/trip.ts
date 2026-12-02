import { createRng, type Rng } from '../../../game/rng';
import { STOPS, type StopId } from '../content/stops';
import { BUDGET, WW, type Difficulty, type Pace, type Rations } from './config';
import { pickEvent, type EventId } from './events';
import { isRough, LAST, regionAt, stopAt } from './route';

/**
 * One trip down the trail, and what a day of travel does to it. Pure: randomness comes from
 * `rngFor(trip)`, a seeded generator advanced by `rolls`, so a saved trip replays the same.
 */

export type Pending =
  /** The wagon reached a stop (index into STOPS) and its screen hasn't been dealt with. */
  | { kind: 'arrive'; stop: number }
  | { kind: 'event'; id: EventId }
  /** The family is worn out and rests by itself. */
  | { kind: 'wornOut' }
  /** Snow closed the mountains: the family winters at the last fort. */
  | { kind: 'winter' };

export interface Trip {
  seed: number;
  rolls: number;
  difficulty: Difficulty;
  /** Days since Jan 1, 1849. */
  day: number;
  startDay: number;
  mile: number;
  /** The next stop not yet reached. */
  next: number;
  /** Pounds. */
  food: number;
  oxen: number;
  parts: number;
  clothes: number;
  shot: number;
  money: number;
  /** 0..100: how fresh the family is. */
  energy: number;
  pace: Pace;
  rations: Rations;
  /** Stops reached, for the postcards and coins. */
  seen: StopId[];
  /** Hunts since the last stop (animals thin out). */
  hunts: number;
  /** Day of the last event, so they don't bunch up. */
  lastEventDay: number;
  /** Events that only happen once a trip. */
  once: EventId[];
  wintered: boolean;
  /** Has left Independence (the store's Leave button). */
  started: boolean;
  /** Took the dry south route at Three Island. */
  south: boolean;
  pending: Pending | null;
}

export function newTrip(
  difficulty: Difficulty,
  seed: number,
  startDay: number = WW.departDay,
): Trip {
  return {
    seed,
    rolls: 0,
    difficulty,
    day: startDay,
    startDay,
    mile: 0,
    next: 1,
    food: 0,
    oxen: 0,
    parts: 0,
    clothes: 0,
    shot: 0,
    money: BUDGET[difficulty],
    energy: WW.energy.start,
    pace: 'steady',
    rations: 'full',
    seen: ['independence'],
    hunts: 0,
    lastEventDay: startDay,
    once: [],
    wintered: false,
    started: false,
    south: false,
    pending: null,
  };
}

/** A generator for the trip's next random choices; call `rolled` on the trip afterwards. */
export function rngFor(trip: Trip): Rng {
  return createRng((trip.seed ^ Math.imul(trip.rolls + 1, 0x9e3779b1)) >>> 0);
}

export function rolled(trip: Trip): Trip {
  return { ...trip, rolls: trip.rolls + 1 };
}

/** July 4, 1849. */
export const JULY_4 = 184;

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

export function oxenSpeed(oxen: number): number {
  return clamp(WW.oxen.base + WW.oxen.perHead * oxen, 0, 1);
}

export function foodPerDay(trip: Pick<Trip, 'difficulty' | 'rations'>): number {
  return WW.eat[trip.difficulty][trip.rations] * WW.party;
}

/** Miles the wagon would cover today. */
export function milesToday(trip: Trip): number {
  let m = WW.miles[trip.pace] * oxenSpeed(trip.oxen);
  if (isRough(regionAt(trip.next))) m *= WW.roughLand;
  if (trip.food <= 0) m *= WW.energy.hungrySpeed;
  else if (trip.energy < WW.energy.tired) m *= WW.energy.tiredSpeed;
  // Leaving too early: mud, and short grass for the oxen, for the first weeks.
  if (trip.startDay < WW.earlyGrassDay && trip.day < WW.earlyGrassDay + 14) m *= 0.75;
  return Math.max(4, Math.round(m));
}

/** Is it cold enough at night that warm clothes matter? */
export function isCold(trip: Trip): boolean {
  const r = regionAt(trip.next);
  return trip.day >= WW.coldDay && (r === 'mountains' || r === 'blue' || r === 'snake');
}

function needsClothes(trip: Trip): boolean {
  return trip.difficulty !== 'easy' && isCold(trip) && trip.clothes < WW.party;
}

/** One day passes in camp or on the road: food eaten, energy changed. */
export function passDay(trip: Trip, opts: { resting?: boolean } = {}): Trip {
  const eat = foodPerDay(trip);
  const hungry = trip.food <= 0;
  let e = trip.energy;
  if (opts.resting) e += WW.energy.rest;
  else e += WW.energy.pace[trip.pace];
  if (trip.rations === 'light') e += WW.energy.lightRations;
  if (hungry) e += WW.energy.hungry;
  if (needsClothes(trip)) e += WW.energy.cold;
  return {
    ...trip,
    day: trip.day + 1,
    food: Math.max(0, trip.food - eat),
    energy: clamp(e, 0, 100),
  };
}

/** Several days pass (waiting at a river, fixing a wheel, resting). */
export function passDays(trip: Trip, days: number, resting = false): Trip {
  let t = trip;
  for (let i = 0; i < days; i++) t = passDay(t, { resting });
  return t;
}

/** Index of the last fort (or town) behind the wagon. */
export function lastFort(trip: Trip): number {
  for (let i = trip.next - 1; i >= 0; i--) {
    const k = STOPS[i]!.kind;
    if (k === 'fort' || k === 'town') return i;
  }
  return 0;
}

/** Has the wagon got past the mountains that snow closes (the Blue Mountains)? */
function pastSnow(trip: Trip): boolean {
  return STOPS.slice(0, trip.next).some((s) => s.id === 'blue');
}

/**
 * One day on the trail. Stops at the next stop (pending arrive), or rolls an event, or the
 * family wears out, or snow comes. Does nothing while something is pending or the trip is over.
 */
export function travelDay(trip: Trip): Trip {
  if (trip.pending || !trip.started || trip.next > LAST) return trip;
  if (trip.day >= WW.snowDay && !trip.wintered && !pastSnow(trip)) {
    return { ...trip, pending: { kind: 'winter' } };
  }
  const target = stopAt(trip.next);
  const miles = milesToday(trip);
  let t = passDay(trip);
  const mile = Math.min(target.mile, trip.mile + miles);
  t = { ...t, mile };
  if (mile >= target.mile) {
    return { ...t, pending: { kind: 'arrive', stop: trip.next } };
  }
  if (trip.food > 0 && t.food <= 0) return { ...t, pending: { kind: 'event', id: 'outOfFood' } };
  if (t.energy <= 0) return { ...t, pending: { kind: 'wornOut' } };
  if (t.day >= JULY_4 && trip.day < JULY_4 + 7 && !t.once.includes('july4')) {
    return { ...t, lastEventDay: t.day, pending: { kind: 'event', id: 'july4' } };
  }
  if (t.day - t.lastEventDay >= WW.eventGap) {
    const rng = rngFor(t);
    t = rolled(t);
    if (rng.next() < WW.eventChance) {
      const id = pickEvent(t, rng);
      if (id) return { ...t, lastEventDay: t.day, pending: { kind: 'event', id } };
    }
  }
  return t;
}

/** The stop screen is done: on to the next leg. */
export function leaveStop(trip: Trip): Trip {
  if (trip.pending?.kind !== 'arrive') return trip;
  const i = trip.pending.stop;
  const id = STOPS[i]!.id;
  return {
    ...trip,
    next: i + 1,
    hunts: 0,
    seen: trip.seen.includes(id) ? trip.seen : [...trip.seen, id],
    pending: null,
  };
}

/** The family rests a few days by itself after wearing out. */
export function restWornOut(trip: Trip): Trip {
  return { ...passDays(trip, WW.energy.wornOutRest, true), pending: null };
}

/** Rest at a fort or in camp. */
export function rest(trip: Trip, days: number): Trip {
  return passDays(trip, days, true);
}

/** Snow: the family winters at the last fort and goes on in spring, rested and fed by trading. */
export function winter(trip: Trip): Trip {
  return {
    ...trip,
    day: WW.springDay,
    energy: 100,
    food: Math.max(trip.food, foodPerDay(trip) * 30),
    wintered: true,
    pending: null,
  };
}

export function isOver(trip: Trip): boolean {
  return trip.next > LAST;
}

/** Stars for a finished trip: 1 for arriving, 2 without wintering, 3 by the star day and fresh. */
export function tripStars(trip: Trip): 1 | 2 | 3 {
  if (trip.wintered) return 1;
  if (trip.day <= WW.starDay && trip.energy >= 40) return 3;
  return 2;
}

/** Days until the next stop at today's speed. */
export function daysToNext(trip: Trip): number {
  const left = stopAt(trip.next).mile - trip.mile;
  return Math.max(1, Math.ceil(left / milesToday(trip)));
}

/** Days of food left at today's rations. */
export function foodDays(trip: Trip): number {
  return Math.floor(trip.food / foodPerDay(trip));
}
