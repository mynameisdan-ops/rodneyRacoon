import { createRng, type Rng } from '../../../game/rng';
import type { River } from '../content/stops';
import { FERRY, ferryFare, TOLL, WW } from './config';
import { dateOf } from './route';
import { passDays, rest, type Trip } from './trip';

/**
 * River crossings and the last choice at The Dalles. A bad crossing tips supplies into the water
 * and costs a day or two; nobody is ever hurt. Pure.
 */

export type CrossingId = 'ford' | 'float' | 'ferry' | 'guide' | 'wait' | 'south';
export type Outcome = 'safe' | 'wet' | 'tipped' | 'waited';

export interface CrossingOption {
  id: CrossingId;
  label: string;
  /** Dollars, or a set of clothes for a guide (medium and hard). */
  cost: { money?: number; clothes?: number };
  /** Can the family pay for it? */
  ok: boolean;
}

const MONTH_WATER = [0, 0, 0.5, 1, 1.2, 1.5, 0.6, 0, -0.4, -0.6, -0.6, 0];

/** Today's depth in feet: the river's usual depth, spring high water, a little chance, waiting. */
export function riverDepth(trip: Trip, stop: number, river: River, waits: number): number {
  const rng = createRng((trip.seed ^ Math.imul(stop + 7, 0x85ebca6b)) >>> 0);
  const base = river.depth + MONTH_WATER[dateOf(trip.day).month]! + (rng.next() - 0.5);
  return Math.max(1, Math.round((base - 0.5 * waits) * 2) / 2);
}

export function crossingOptions(trip: Trip, river: River): CrossingOption[] {
  const d = trip.difficulty;
  const guideCost = d === 'easy' ? { money: FERRY.easy } : { clothes: 1 };
  const guide: CrossingOption | null = river.guide
    ? {
        id: 'guide',
        label: `Hire a ${river.guide} guide`,
        cost: guideCost,
        ok: guideCost.money !== undefined ? trip.money >= guideCost.money : trip.clothes >= 1,
      }
    : null;
  const fare = river.ferry === null ? 0 : ferryFare(river.ferry, d);
  const ferry: CrossingOption | null =
    river.ferry === null
      ? null
      : { id: 'ferry', label: 'Take the ferry', cost: { money: fare }, ok: trip.money >= fare };
  const ford: CrossingOption = { id: 'ford', label: 'Ford it', cost: {}, ok: true };
  const float: CrossingOption = { id: 'float', label: 'Float the wagon', cost: {}, ok: true };
  if (d === 'easy') {
    const safe = ferry ?? guide ?? float;
    return [ford, safe];
  }
  const out: CrossingOption[] = [ford, float];
  if (ferry) out.push(ferry);
  if (guide) out.push(guide);
  if (river.south) out.push({ id: 'south', label: 'Take the dry south route', cost: {}, ok: true });
  out.push({ id: 'wait', label: 'Wait a day', cost: {}, ok: true });
  return out;
}

/** Chances of [wet, tipped] for a way across at a depth. */
export function risk(id: CrossingId, depth: number): [number, number] {
  switch (id) {
    case 'ford':
      if (depth < 2.5) return [0.05, 0];
      if (depth < 3.5) return [0.35, 0.05];
      if (depth < 4.5) return [0.4, 0.25];
      return [0.3, 0.55];
    case 'float':
      return depth < 4.5 ? [0.15, 0.03] : [0.25, 0.08];
    case 'guide':
      return [0.03, 0];
    default:
      return [0, 0];
  }
}

function lose(trip: Trip, share: number, parts: number): Trip {
  return {
    ...trip,
    food: Math.max(0, Math.round(trip.food * (1 - share))),
    parts: Math.max(0, trip.parts - parts),
    shot: Math.max(0, Math.round(trip.shot * (1 - share))),
  };
}

export interface Crossed {
  trip: Trip;
  outcome: Outcome;
  result: string;
}

/** Crosses (or waits, or goes around). The stop's pending stays: the screen calls leaveStop. */
export function cross(trip: Trip, option: CrossingOption, depth: number, rng: Rng): Crossed {
  let t = trip;
  if (option.cost.money) t = { ...t, money: t.money - option.cost.money };
  if (option.cost.clothes) t = { ...t, clothes: t.clothes - option.cost.clothes };
  switch (option.id) {
    case 'wait':
      return { trip: passDays(t, 1, true), outcome: 'waited', result: 'The river drops a little.' };
    case 'south':
      return {
        trip: {
          ...passDays(t, 6),
          energy: Math.max(0, t.energy - 15),
          south: true,
        },
        outcome: 'safe',
        result: 'The long, dry south route. Six hot, dusty days, but everyone is safe.',
      };
    case 'ferry':
      return {
        trip: passDays(t, rng.int(0, 1)),
        outcome: 'safe',
        result: 'The ferry carries the wagon across. Easy!',
      };
    case 'float':
      t = passDays(t, 1);
      break;
    default:
      break;
  }
  const [wet, tipped] = risk(option.id, depth);
  const roll = rng.next();
  if (roll < tipped) {
    return {
      trip: passDays(lose(t, 0.3, 1), 2),
      outcome: 'tipped',
      result: 'Whoops! The wagon tipped. Everyone is fine, but some supplies floated away.',
    };
  }
  if (roll < tipped + wet) {
    return {
      trip: passDays(lose(t, 0.12, 0), 1),
      outcome: 'wet',
      result: 'Splash! Some food got wet and spoiled. A day to dry things out.',
    };
  }
  return { trip: t, outcome: 'safe', result: 'Across safe and sound!' };
}

export type DallesId = 'raft' | 'canoe' | 'barlow';

export function dallesOptions(
  trip: Trip,
): { id: DallesId; label: string; ok: boolean; toll: number }[] {
  const toll = TOLL[trip.difficulty];
  const fare = FERRY[trip.difficulty];
  return [
    { id: 'raft', label: 'Raft down the Columbia', ok: true, toll: 0 },
    ...(trip.difficulty === 'easy'
      ? []
      : [
          {
            id: 'canoe' as const,
            label: 'Pay Chinookan canoes',
            ok: trip.money >= fare,
            toll: fare,
          },
        ]),
    { id: 'barlow', label: 'Take the Barlow Road', ok: trip.money >= toll, toll },
  ];
}

export function dalles(trip: Trip, id: DallesId, rng: Rng): Crossed {
  if (id === 'canoe') {
    const fare = Math.min(trip.money, FERRY[trip.difficulty]);
    const t = passDays({ ...trip, money: trip.money - fare }, 2);
    return rng.next() < 0.05
      ? {
          trip: lose(t, 0.1, 0),
          outcome: 'wet',
          result:
            'A big wave splashes a little food overboard, but the canoes get everyone through.',
        }
      : {
          trip: t,
          outcome: 'safe',
          result: 'Chinookan paddlers steer the canoes safely past the rapids.',
        };
  }
  if (id === 'barlow') {
    const toll = Math.min(trip.money, TOLL[trip.difficulty]);
    return {
      trip: {
        ...passDays({ ...trip, money: trip.money - toll }, 8),
        energy: Math.max(0, trip.energy - 10),
      },
      outcome: 'safe',
      result: 'Over the mountain on the Barlow Road. Slow and steep, but safe.',
    };
  }
  const t = passDays(trip, 2);
  if (rng.next() < 0.3) {
    return {
      trip: lose(t, 0.2, 0),
      outcome: 'wet',
      result: 'The rapids splash over the raft! Some supplies wash away, but everyone holds on.',
    };
  }
  return { trip: t, outcome: 'safe', result: 'Down the river on a raft, fast and wet. Whee!' };
}

/** A fort rest: a few days, and energy back. */
export function fortRest(trip: Trip): Trip {
  return rest(trip, WW.fortRest.days);
}
