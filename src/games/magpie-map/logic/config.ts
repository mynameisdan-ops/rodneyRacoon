import type { Band } from '../content/places';

/** The parent's choice: Easy, Medium or Hard (as in Western Wagons). */
export type Difficulty = 'easy' | 'medium' | 'hard';
export const DIFFICULTIES: readonly Difficulty[] = ['easy', 'medium', 'hard'];
export const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  easy: 'Easy',
  medium: 'Medium',
  hard: 'Hard',
};
/** Which clue band each difficulty plays: places, clues, trail length and choices follow it. */
export const DIFFICULTY_BAND: Record<Difficulty, Band> = {
  easy: 'young',
  medium: 'middle',
  hard: 'older',
};

/** Every tunable number in Magpie on the Map. */
export const MM = {
  /** Cases per region; the last one is Countess Magpie herself. */
  casesPerRegion: 5,
  /** Cities on a trail, counting the first and the last, by band. */
  trailLength: { young: 4, middle: 5, older: 6 } satisfies Record<Band, number>,
  /** Places offered on each flight (the right one included), by band. */
  choices: { young: 3, middle: 4, older: 4 } satisfies Record<Band, number>,
  /** Daytime hours in a day of the week (one sun each). */
  hoursPerDay: 12,
  /** Facts shown in a place's overview when the detective lands. */
  overviewFacts: 4,
  /** The map: how far a child can zoom in, and how close the first view may start. */
  maxZoom: 4,
  startZoom: 2.2,
  /** The week's length in days, and what a parent can pick. */
  days: 7,
  dayOptions: [5, 7, 10] as const,
  /** Asking a witness the first time costs this many hours (hearing it again is free). */
  askHours: 1,
  /** A flight costs this many hours plus one per `kmPerHour` of distance, rounded. */
  flightBaseHours: 1,
  kmPerHour: 1500,
  /** Most hours one flight can cost. */
  flightMaxHours: 10,
  /** A third star needs at least this many hours left at the catch (one sun). */
  spareHours: 12,
  coins: {
    /** For a catch... */
    perCase: 8,
    /** ...plus this per star. */
    perStar: 3,
  },
  /** Detective ranks, by catches. */
  ranks: [
    { from: 0, name: 'Rookie' },
    { from: 5, name: 'Sleuth' },
    { from: 12, name: 'Inspector' },
    { from: 24, name: 'Chief Inspector' },
  ],
  /** A place the child flew past by mistake weighs this much more when picking trails (per miss, capped). */
  missWeight: 0.6,
  missCap: 4,
} as const;
