import { STOPS, type StopId } from '../content/stops';
import { DIFFICULTIES, WW, type Difficulty } from './config';
import { newTrip, tripStars, type Trip } from './trip';

/** A player's Western Wagons save. Pure. */
export interface WagonSave {
  /** The trip in progress, saved after every leg; null between trips. */
  trip: Trip | null;
  /** Trips finished. */
  trips: number;
  /** Best stars for a finished trip, by difficulty. */
  best: Record<Difficulty, number>;
  /** Every stop ever reached (the map's postcards). */
  postcards: StopId[];
  settings: { difficulty: Difficulty | 'auto' };
}

export const SAVE_VERSION = 1;

export function emptySave(): WagonSave {
  return {
    trip: null,
    trips: 0,
    best: { easy: 0, medium: 0, hard: 0 },
    postcards: [],
    settings: { difficulty: 'auto' },
  };
}

export function resetSave(save: WagonSave): WagonSave {
  return { ...emptySave(), settings: save.settings };
}

/** The difficulty from the player's age when the parent hasn't picked one. */
export function difficultyFor(save: WagonSave, age: number | null): Difficulty {
  if (save.settings.difficulty !== 'auto') return save.settings.difficulty;
  if (age === null || age <= 7) return 'easy';
  if (age <= 9) return 'medium';
  return 'hard';
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null;
const STOP_IDS = new Set<string>(STOPS.map((s) => s.id));
const num = (v: unknown, lo: number, hi: number): number | null =>
  typeof v === 'number' && Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : null;

/** Reads a stored trip, or null if it can't be trusted. */
function readTrip(raw: unknown): Trip | null {
  if (!isObj(raw)) return null;
  const d = raw.difficulty;
  if (typeof d !== 'string' || !DIFFICULTIES.includes(d as Difficulty)) return null;
  const base = newTrip(d as Difficulty, num(raw.seed, 0, 2 ** 32) ?? 1);
  const out: Trip = { ...base };
  for (const k of [
    'rolls',
    'day',
    'startDay',
    'mile',
    'next',
    'food',
    'oxen',
    'parts',
    'clothes',
    'shot',
    'money',
    'energy',
    'hunts',
    'lastEventDay',
  ] as const) {
    const v = num(raw[k], 0, 100000);
    if (v !== null) out[k] = v;
  }
  out.energy = Math.min(100, out.energy);
  out.next = Math.max(1, Math.min(STOPS.length, Math.round(out.next)));
  if (raw.pace === 'slow' || raw.pace === 'steady' || raw.pace === 'fast') out.pace = raw.pace;
  if (raw.rations === 'full' || raw.rations === 'light') out.rations = raw.rations;
  if (Array.isArray(raw.seen))
    out.seen = raw.seen.filter((s): s is StopId => typeof s === 'string' && STOP_IDS.has(s));
  if (Array.isArray(raw.once))
    out.once = raw.once.filter((s) => typeof s === 'string') as Trip['once'];
  out.wintered = raw.wintered === true;
  out.started = raw.started === true;
  out.south = raw.south === true;
  // A pending screen is re-derived safely: an arrival is kept, anything else is dropped (the
  // wagon just rolls on).
  const p = raw.pending;
  if (isObj(p) && p.kind === 'arrive' && typeof p.stop === 'number' && STOPS[p.stop]) {
    out.pending = { kind: 'arrive', stop: p.stop };
  } else out.pending = null;
  return out;
}

export function migrateSave(raw: unknown): WagonSave {
  const out = emptySave();
  if (!isObj(raw)) return out;
  out.trip = readTrip(raw.trip);
  out.trips = num(raw.trips, 0, 1e6) ?? 0;
  if (isObj(raw.best)) {
    for (const d of DIFFICULTIES) out.best[d] = Math.round(num(raw.best[d], 0, 3) ?? 0);
  }
  if (Array.isArray(raw.postcards))
    out.postcards = raw.postcards.filter(
      (s): s is StopId => typeof s === 'string' && STOP_IDS.has(s),
    );
  if (isObj(raw.settings)) {
    const d = raw.settings.difficulty;
    if (d === 'auto' || DIFFICULTIES.includes(d as Difficulty))
      out.settings.difficulty = d as Difficulty | 'auto';
  }
  return out;
}

/** Saves the trip in progress (and any new postcards). */
export function withTrip(save: WagonSave, trip: Trip): WagonSave {
  const postcards = [...save.postcards];
  for (const id of trip.seen) if (!postcards.includes(id)) postcards.push(id);
  return { ...save, trip, postcards };
}

/** The save after arriving in Oregon City. */
export function finishTrip(save: WagonSave, trip: Trip): WagonSave {
  const stars = tripStars(trip);
  const s = withTrip(save, trip);
  return {
    ...s,
    trip: null,
    trips: save.trips + 1,
    best: { ...save.best, [trip.difficulty]: Math.max(save.best[trip.difficulty], stars) },
  };
}

export function tripCoins(trip: Trip): number {
  return trip.seen.length * WW.coins.perStop + tripStars(trip) * WW.coins.perStar;
}

export function summary(save: WagonSave): { stars: number; maxStars: number } {
  return {
    stars: DIFFICULTIES.reduce((a, d) => a + save.best[d], 0),
    maxStars: DIFFICULTIES.length * 3,
  };
}
