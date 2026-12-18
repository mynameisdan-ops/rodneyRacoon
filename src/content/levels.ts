import type { SkillId } from '../game/problems';

export interface WorldDef {
  id: number;
  name: string;
}

export interface LevelDef {
  /** 1-based level number, 1..40. */
  id: number;
  world: number;
  skill: SkillId;
  /** Problems on the page: [at the skill's lowest rating, at its highest]. */
  problems: readonly [number, number];
  /**
   * The difficulty band (0..1 inside the skill) this level covers. The player's rating for
   * the skill picks a point in the band, so the same rating plays harder on a later level.
   */
  band: readonly [number, number];
  /** The obstacle the cut scene shows after this level. */
  obstacle: string;
  /** Short cut-scene caption (kept short: gameplay must not depend on reading). */
  caption: string;
  boss?: boolean;
  /**
   * What the level plays instead when a parent picks "+ and − only" (levels with × or ÷):
   * bigger adding and taking away, so the whole trail can be walked without them.
   */
  addSub?: Pick<LevelDef, 'skill' | 'problems' | 'band'>;
}

export const WORLDS: WorldDef[] = [
  { id: 1, name: 'Old Mine Shaft' },
  { id: 2, name: 'Whispering Forest' },
  { id: 3, name: 'Rushing River' },
  { id: 4, name: 'Misty Mountains' },
  { id: 5, name: 'Canyon to Home' },
];

/**
 * The trails home, one per `CONFIG.trails.list` row: the first trip, then replays that open
 * one by one (harder problems, then less time too). A short name and an icon for the picker.
 */
export const TRAILS = [
  { name: 'First trip', icon: '🥾' },
  { name: 'Harder', icon: '🔥' },
  { name: 'Faster', icon: '⚡' },
] as const;

/** One row per level, in play order (a world's last level is its boss). */
// prettier-ignore
export const LEVELS: LevelDef[] = [
  // World 1: Old Mine Shaft.
  { id: 1, world: 1, skill: 'add-within-5', problems: [8, 12], band: [0, 1], obstacle: 'Cart race', caption: 'Cart race!' },
  { id: 2, world: 1, skill: 'add-within-10', problems: [8, 12], band: [0, 0.5], obstacle: 'Cart jump', caption: 'Jump the gap!' },
  { id: 3, world: 1, skill: 'add-within-10', problems: [10, 14], band: [0.4, 1], obstacle: 'Wall smash', caption: 'Smash through!' },
  { id: 4, world: 1, skill: 'doubles', problems: [10, 14], band: [0, 1], obstacle: 'Rat swarm', caption: 'Swing over the rats!' },
  { id: 5, world: 1, skill: 'make-10', problems: [10, 14], band: [0, 1], obstacle: 'Crystal cavern', caption: 'Hop the crystals!' },
  { id: 6, world: 1, skill: 'add-within-20', problems: [12, 16], band: [0, 0.5], obstacle: 'Bat storm', caption: 'Slide under!' },
  { id: 7, world: 1, skill: 'add-within-20', problems: [12, 17], band: [0.4, 1], obstacle: 'Runaway lift', caption: 'Grab the chain!' },
  { id: 8, world: 1, skill: 'world1-review', problems: [14, 18], band: [0.3, 1], obstacle: 'Escape the mine', caption: 'Jump the canyon!', boss: true },

  // World 2: Whispering Forest.
  { id: 9, world: 2, skill: 'sub-within-10', problems: [10, 14], band: [0, 0.5], obstacle: 'Log roll', caption: 'Ride the log!' },
  { id: 10, world: 2, skill: 'sub-within-10', problems: [12, 16], band: [0.4, 1], obstacle: 'Bramble vault', caption: 'Vault the thorns!' },
  { id: 11, world: 2, skill: 'sub-within-20', problems: [10, 15], band: [0, 0.5], obstacle: 'Root slide', caption: 'Slide down!' },
  { id: 12, world: 2, skill: 'sub-within-20', problems: [12, 16], band: [0.4, 1], obstacle: 'Vine swing', caption: 'Swing across!' },
  { id: 13, world: 2, skill: 'add-sub-within-20', problems: [12, 17], band: [0, 1], obstacle: 'Boar charge', caption: 'Up the tree!' },
  { id: 14, world: 2, skill: 'missing-addend', problems: [10, 15], band: [0, 0.6], obstacle: 'Mushroom bounce', caption: 'Bounce!' },
  { id: 15, world: 2, skill: 'missing-addend', problems: [12, 16], band: [0.4, 1], obstacle: 'Falling bridge', caption: 'Run!' },
  { id: 16, world: 2, skill: 'world2-review', problems: [14, 18], band: [0.3, 1], obstacle: 'Follow the fireflies', caption: 'Follow the fireflies!', boss: true },

  // World 3: Rushing River.
  { id: 17, world: 3, skill: 'add-sub-tens', problems: [10, 15], band: [0, 1], obstacle: 'Stepping stones', caption: 'Hop the stones!' },
  { id: 18, world: 3, skill: 'add-2digit', problems: [9, 13], band: [0, 1], obstacle: 'Beaver dam', caption: 'Run the dam!' },
  { id: 19, world: 3, skill: 'sub-2digit', problems: [9, 13], band: [0, 1], obstacle: 'Rapids ride', caption: 'Ride the rapids!' },
  { id: 20, world: 3, skill: 'add-2digit-regroup', problems: [8, 12], band: [0, 0.5], obstacle: 'Rope bridge', caption: 'Hold on!' },
  { id: 21, world: 3, skill: 'add-2digit-regroup', problems: [9, 13], band: [0.4, 1], obstacle: 'Geyser launch', caption: 'Whoosh!' },
  { id: 22, world: 3, skill: 'sub-2digit-regroup', problems: [8, 12], band: [0, 0.5], obstacle: 'Waterfall slide', caption: 'Slide!' },
  { id: 23, world: 3, skill: 'sub-2digit-regroup', problems: [9, 13], band: [0.4, 1], obstacle: 'Rising water', caption: 'Climb up!' },
  { id: 24, world: 3, skill: 'world3-review', problems: [9, 14], band: [0.3, 1], obstacle: 'Cross the river', caption: 'Raft away!', boss: true },

  // World 4: Misty Mountains.
  { id: 25, world: 4, skill: 'mul-0-1-2-10', problems: [12, 17], band: [0, 1], obstacle: 'Rock slide', caption: 'Dive!', addSub: { skill: 'add-to-100', problems: [10, 15], band: [0, 0.5] } },
  { id: 26, world: 4, skill: 'mul-5', problems: [12, 17], band: [0, 1], obstacle: 'Crumbling ledge', caption: 'Leap!', addSub: { skill: 'add-to-100', problems: [12, 16], band: [0.4, 1] } },
  { id: 27, world: 4, skill: 'mul-3-4', problems: [10, 15], band: [0, 0.5], obstacle: 'Avalanche', caption: 'Grab the branch!', addSub: { skill: 'add-3digit', problems: [8, 12], band: [0, 0.5] } },
  { id: 28, world: 4, skill: 'mul-3-4', problems: [12, 16], band: [0.4, 1], obstacle: 'Goat ride', caption: 'Ride the goat!', addSub: { skill: 'add-3digit', problems: [9, 13], band: [0.4, 1] } },
  { id: 29, world: 4, skill: 'mul-6-9', problems: [10, 14], band: [0, 0.5], obstacle: 'Ice bridge', caption: 'Slide across!', addSub: { skill: 'sub-3digit', problems: [8, 12], band: [0, 0.5] } },
  { id: 30, world: 4, skill: 'mul-6-9', problems: [11, 15], band: [0.4, 1], obstacle: 'Icicle cave', caption: 'Dash!', addSub: { skill: 'sub-3digit', problems: [9, 13], band: [0.4, 1] } },
  { id: 31, world: 4, skill: 'mul-review', problems: [12, 16], band: [0, 0.6], obstacle: 'Ice wall', caption: 'Climb!', addSub: { skill: 'big-add-sub-review', problems: [9, 13], band: [0, 0.6] } },
  { id: 32, world: 4, skill: 'mul-review', problems: [13, 18], band: [0.4, 1], obstacle: 'Over the peak', caption: 'Sled down!', boss: true, addSub: { skill: 'big-add-sub-review', problems: [10, 14], band: [0.4, 1] } },

  // World 5: Canyon to Home.
  { id: 33, world: 5, skill: 'div-1-2-5-10', problems: [11, 16], band: [0, 1], obstacle: 'Flash flood', caption: 'Up high!', addSub: { skill: 'world3-review', problems: [10, 14], band: [0.6, 1] } },
  { id: 34, world: 5, skill: 'div-3-4', problems: [10, 15], band: [0, 1], obstacle: 'Zip line', caption: 'Zip!', addSub: { skill: 'add-to-100', problems: [12, 16], band: [0.6, 1] } },
  { id: 35, world: 5, skill: 'div-6-9', problems: [10, 14], band: [0, 0.5], obstacle: 'Dune surf', caption: 'Surf the dune!', addSub: { skill: 'add-3digit', problems: [9, 13], band: [0.7, 1] } },
  { id: 36, world: 5, skill: 'div-6-9', problems: [10, 15], band: [0.4, 1], obstacle: 'Tumbleweeds', caption: 'Jump!', addSub: { skill: 'sub-3digit', problems: [9, 13], band: [0.7, 1] } },
  { id: 37, world: 5, skill: 'mul-div-review', problems: [11, 16], band: [0, 1], obstacle: 'Crumbling arch', caption: 'Run across!', addSub: { skill: 'big-add-sub-review', problems: [10, 14], band: [0.6, 1] } },
  { id: 38, world: 5, skill: 'all-four', problems: [10, 14], band: [0, 0.5], obstacle: 'Canyon train', caption: 'Hop the train!', addSub: { skill: 'add-sub-all', problems: [10, 14], band: [0, 0.5] } },
  { id: 39, world: 5, skill: 'all-four', problems: [11, 15], band: [0.3, 0.8], obstacle: 'The last hill', caption: 'Almost home!', addSub: { skill: 'add-sub-all', problems: [11, 15], band: [0.3, 0.8] } },
  { id: 40, world: 5, skill: 'all-four', problems: [12, 16], band: [0.4, 1], obstacle: 'Home', caption: 'Home!', boss: true, addSub: { skill: 'add-sub-all', problems: [12, 16], band: [0.4, 1] } },
];

/**
 * World 6, the Hometown Fair (M15, PLAN §3a): a bonus world of fractions of a number after
 * home, on every trail. Staged: these rows join `WORLDS` and `LEVELS` once the fair's art
 * (`art/worlds`, `art/obstacles/fair/`) and scene scripts (`cutscenes/fair.ts`) exist, so every
 * level in play always has a scene. Until then only tests read them.
 */
export const FAIR_WORLD: WorldDef = { id: 6, name: 'Hometown Fair' };

// prettier-ignore
export const FAIR_LEVELS: LevelDef[] = [
  { id: 41, world: 6, skill: 'half-of', problems: [10, 14], band: [0, 0.5], obstacle: 'Runaway pie cart', caption: 'Catch the pies!' },
  { id: 42, world: 6, skill: 'half-of', problems: [11, 15], band: [0.4, 1], obstacle: 'Bumper cars', caption: 'Bump through!' },
  { id: 43, world: 6, skill: 'quarter-of', problems: [10, 14], band: [0, 1], obstacle: 'Corn maze', caption: 'Through the maze!', addSub: { skill: 'add-to-100', problems: [12, 16], band: [0.6, 1] } },
  { id: 44, world: 6, skill: 'third-of', problems: [10, 14], band: [0, 1], obstacle: 'Piglet stampede', caption: 'Ride the hay!', addSub: { skill: 'add-3digit', problems: [9, 13], band: [0.6, 1] } },
  { id: 45, world: 6, skill: 'unit-fractions', problems: [11, 15], band: [0.2, 1], obstacle: 'Runaway Ferris wheel', caption: 'Roll the wheel!', addSub: { skill: 'sub-3digit', problems: [9, 13], band: [0.6, 1] } },
  { id: 46, world: 6, skill: 'part-of', problems: [9, 13], band: [0, 0.5], obstacle: 'Pumpkin catapult', caption: 'Fly!', addSub: { skill: 'big-add-sub-review', problems: [10, 14], band: [0.6, 1] } },
  { id: 47, world: 6, skill: 'part-of', problems: [10, 14], band: [0.4, 1], obstacle: 'Coaster loop', caption: 'Loop the loop!', addSub: { skill: 'add-sub-all', problems: [11, 15], band: [0.6, 1] } },
  { id: 48, world: 6, skill: 'fractions-review', problems: [11, 15], band: [0.3, 1], obstacle: 'Balloon over the fair', caption: 'Fireworks!', boss: true, addSub: { skill: 'add-sub-all', problems: [12, 16], band: [0.7, 1] } },
];

/**
 * The homecoming: the end of the trip home (level 40's scene). Passing it on a trail opens the
 * next trail. Levels after it are bonus worlds (M15's fair), so "home" is never "the last level".
 */
export const HOME_LEVEL = 40;

/** A bonus level: one after home, played once the trip home is done. */
export const isBonusLevel = (id: number): boolean => id > HOME_LEVEL;

export function getLevel(id: number): LevelDef | undefined {
  return LEVELS.find((l) => l.id === id);
}

export function getWorld(id: number): WorldDef | undefined {
  return WORLDS.find((w) => w.id === id);
}
