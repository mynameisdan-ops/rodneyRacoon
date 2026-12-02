/**
 * Every tunable number in Western Wagons. Days are counted from Jan 1, 1849 (day 0); 1849 is
 * not a leap year. Food is in pounds.
 */
export type Difficulty = 'easy' | 'medium' | 'hard';
export type Pace = 'slow' | 'steady' | 'fast';
export type Rations = 'full' | 'light';
export type ItemId = 'oxen' | 'food' | 'parts' | 'clothes' | 'shot';

export const DIFFICULTIES: readonly Difficulty[] = ['easy', 'medium', 'hard'];

export const WW = {
  /** The hero plus Grandma June, Uncle Abe and Tess. */
  party: 4,
  /** Default departure: April 20. Hard lets the child pick from `departures`. */
  departDay: 109,
  departures: [
    { day: 78, label: 'March 20' },
    { day: 104, label: 'April 15' },
    { day: 134, label: 'May 15' },
    { day: 165, label: 'June 15' },
  ],
  /** Leaving before this day: the trail is muddy and the grass short (slower oxen). */
  earlyGrassDay: 100,
  /** Snow closes the mountains on this day (Oct 25) for a wagon not yet past them. */
  snowDay: 297,
  /** Arrive by this day (Sept 30), without wintering, for the third star. */
  starDay: 272,
  /** Wintering moves the date to the next spring (Apr 1, 1850 = 365 + 90). */
  springDay: 455,
  /** Miles a day by pace, before the oxen, land and tiredness change it. */
  miles: { slow: 12, steady: 16, fast: 21 } as Record<Pace, number>,
  /** Mountain and forest legs are slower. */
  roughLand: 0.8,
  /** Food per person per day, by difficulty and rations. Easy eats less (fewer sacks to buy). */
  eat: {
    easy: { full: 1.5, light: 1 },
    medium: { full: 3, light: 2 },
    hard: { full: 3, light: 2 },
  } as Record<Difficulty, Record<Rations, number>>,
  /** Energy (0..100) change a day. */
  energy: {
    start: 90,
    pace: { slow: 4, steady: 1, fast: -2 } as Record<Pace, number>,
    lightRations: -2,
    hungry: -8,
    cold: -3,
    rest: 12,
    /** Below this the wagon goes slower. */
    tired: 30,
    tiredSpeed: 0.8,
    hungrySpeed: 0.6,
    /** At zero the family rests this many days by itself. */
    wornOutRest: 3,
  },
  /** Cold nights from this day (Sept 15) in the mountains, unless everyone has warm clothes. */
  coldDay: 257,
  /** Speed factor from the number of oxen: 0.4 + 0.1 a head, at most 1. Never fewer than 2. */
  oxen: { base: 0.4, perHead: 0.1, min: 2, max: 8 },
  /** Chance of an event on a day without a stop. */
  eventChance: 0.14,
  /** No two events closer than this many days. */
  eventGap: 3,
  hunt: {
    ms: 20000,
    /** Pounds the family can carry back to the wagon. */
    carry: 100,
    /** Easy has no shot to buy: this many shots a hunt. */
    easyShots: 8,
    /** Shots in a box of shot. */
    perBox: 10,
    /** Each hunt since the last stop leaves fewer animals (×). */
    thinning: 0.7,
  },
  /** Days a fort rest takes, and the energy it gives. */
  fortRest: { days: 2, energy: 35 },
  /** Store questions. Easy: count the coins (≤ 5 of an item). */
  maxQty: { easy: 5, medium: 10, hard: 12 } as Record<Difficulty, number>,
  coins: { perStop: 1, perStar: 4 },
} as const;

/** What the store sells, by difficulty: unit price in dollars, and how much one unit is. */
export const PRICES: Record<Difficulty, Partial<Record<ItemId, number>>> = {
  easy: { oxen: 4, food: 2, parts: 1 },
  medium: { oxen: 9, food: 4, parts: 5, clothes: 3, shot: 2 },
  hard: { oxen: 24, food: 8, parts: 12, clothes: 7, shot: 3 },
};

export const BUDGET: Record<Difficulty, number> = { easy: 40, medium: 150, hard: 400 };

/** Per unit bought: oxen come in a yoke (a pair), food in a 100 lb sack. */
export const UNIT: Record<ItemId, number> = { oxen: 2, food: 100, parts: 1, clothes: 1, shot: 10 };

/** A guide's or canoe's fee by difficulty (easy pays money; medium and hard pay a guide in clothes). */
export const FERRY: Record<Difficulty, number> = { easy: 2, medium: 5, hard: 10 };

/** A river's ferry fare for a difficulty, from its hard fare. */
export function ferryFare(hard: number, d: Difficulty): number {
  if (d === 'hard') return hard;
  if (d === 'medium') return Math.max(1, Math.ceil(hard / 2));
  return Math.min(2, hard);
}
/** The Barlow Road toll by difficulty ($5 a wagon in 1846). */
export const TOLL: Record<Difficulty, number> = { easy: 2, medium: 5, hard: 5 };
