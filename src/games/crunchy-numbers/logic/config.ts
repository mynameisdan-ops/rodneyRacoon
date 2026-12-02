/** Every tunable number in Crunchy Numbers. */
export const CN = {
  /** The grid: 6 across, 5 down. */
  cols: 6,
  rows: 5,
  /** How many squares fit the rule, roughly (40% of 30). */
  fits: [11, 13] as const,
  hearts: 3,
  /** Boards per world; the backdrop changes after each world. Five worlds, then the last repeats. */
  boardsPerWorld: 6,
  worlds: 5,
  /** A cut-scene-style interlude after every this many cleared boards. */
  interludeEvery: 3,

  /** Rodney walks one square in this many ms when tapping to walk. */
  stepMs: 170,
  /** After a bump, Rodney can't be bumped again for this long. */
  safeMs: 1800,
  /** How long a "why" picture stays up (the game waits), unless tapped away sooner. */
  whyMs: 4500,
  /** A critter's entry square blinks for this long before it arrives. */
  warnMs: 2000,
  /** The wait before the first critter, and between critters, in ms. */
  firstSpawnMs: [4000, 6000] as const,
  spawnGapMs: [3000, 6500] as const,
  /** A skunk's stink cloud blocks a square this long. */
  cloudMs: 4000,
  /** A skunk drops a cloud on every this-many-th step. */
  cloudEvery: 3,
  /** A badger gives up and wanders off after this many steps. */
  badgerSteps: 22,
  skunkSteps: 18,

  /** Step time per critter kind in ms, in World 1. */
  critterStepMs: { crow: 900, badger: 1500, skunk: 1300, ants: 1900 } as const,
  /** Each world after the first makes critters this much quicker (a share of the step time). */
  speedUpPerWorld: 0.08,
  /** Calm mode: steps take this much longer, and only one critter at a time. */
  calmSlowdown: 1.6,
  /** Most critters on the board at once, by board within a world (1-based; 1 and 2 have none). */
  maxCritters: [0, 0, 1, 2, 2, 3] as const,
  /** Critter kinds that can appear, by world (1-based). */
  kindsByWorld: [
    ['crow', 'badger'],
    ['crow', 'badger', 'skunk'],
    ['crow', 'badger', 'skunk', 'ants'],
    ['crow', 'badger', 'skunk', 'ants'],
    ['crow', 'badger', 'skunk', 'ants'],
  ] as const,

  points: {
    /** Per right crunch, times the world number. */
    perCrunch: 5,
    /** For a cleared board, times the world number. */
    clear: 25,
    /** For a board cleared with no hearts lost, times the world number. */
    perfect: 25,
  },
  coins: {
    /** For each cleared board... */
    perBoard: 5,
    /** ...plus this for each star earned on it. */
    perStar: 2,
  },
  /** Difficulty rating per rule family, 0..1. */
  rating: {
    /** Start for a player at the bottom age of the band, plus this per year above it. */
    start: 0.2,
    perYear: 0.2,
    /** After a cleared board: no wrong crunches, one, or more. */
    step: { clean: 0.1, one: 0.03, more: -0.08 },
  },
} as const;
