import { getLevel, HOME_LEVEL, isBonusLevel, type LevelDef } from '../content/levels';
import { planPage, type AdaptiveState, type PagePlan, type Stretch } from './adaptive';
import { CONFIG } from './config';
import { isMix, MIXES, type BaseSkillId } from './problems';
import { isPassed, type ProgressMap } from './progress';
import type { Rng } from './rng';

/**
 * How a level is played (Dec 2026 feedback): "+ and − only" swaps × and ÷ levels for bigger
 * adding and taking away, and each trail after the first replays the levels harder (higher
 * difficulty band, longer pages, problems from a world ahead, and on the last a shorter timer).
 */
export interface PlayOptions {
  /** A parent setting: no × or ÷ anywhere. */
  addSubOnly: boolean;
  /** Which trail home: 0 is the first, each later one harder (`CONFIG.trails.list`). */
  trail: number;
}

export const TRAIL_COUNT = CONFIG.trails.list.length;
const trailRule = (trail: number) =>
  CONFIG.trails.list[Math.min(Math.max(0, trail), TRAIL_COUNT - 1)]!;

/** A valid trail number (anything else is the first trail). */
export function clampTrail(trail: unknown): number {
  return typeof trail === 'number' && Number.isInteger(trail) && trail >= 0 && trail < TRAIL_COUNT
    ? trail
    : 0;
}

/** The level as it is played: its "+ and − only" skill if picked, made harder on later trails. */
export function playedLevel(level: LevelDef, opts: PlayOptions): LevelDef {
  const base = opts.addSubOnly && level.addSub ? { ...level, ...level.addSub } : level;
  const { bandUp, extraProblems } = trailRule(opts.trail);
  if (bandUp === 0 && extraProblems === 0) return base;
  const hi = Math.min(1, base.band[1] + bandUp);
  const lo = Math.min(base.band[0] + bandUp, hi - 0.1);
  return {
    ...base,
    band: [lo, hi],
    problems: [base.problems[0] + extraProblems, base.problems[1] + extraProblems],
  };
}

/** Seconds on a page on this trail (the parent's choice, shortened on the fastest trail). */
export function trailSeconds(pageSeconds: number, trail: number): number {
  return Math.round(pageSeconds * trailRule(trail).timeScale);
}

/**
 * The harder skills mixed into a level's pages on this trail: the level a world ahead's. Never
 * past home: the trip home's pages don't pull in bonus-world skills, and bonus levels have none.
 */
export function stretchFor(level: LevelDef, opts: PlayOptions): Stretch | undefined {
  const { stretchShare } = trailRule(opts.trail);
  const ahead = getLevel(level.id + CONFIG.trails.stretchAhead);
  if (stretchShare <= 0 || !ahead || isBonusLevel(ahead.id)) return undefined;
  const skill = playedLevel(ahead, { ...opts, trail: 0 }).skill;
  const skills = isMix(skill) ? (MIXES[skill] as readonly BaseSkillId[]) : [skill];
  return { skills: [...new Set(skills)], share: stretchShare };
}

/** The level as played and the page planned for it (× and ÷ stay out with "+ and − only"). */
export function planTrailPage(
  level: LevelDef,
  state: AdaptiveState & PlayOptions,
  rng: Rng,
): { level: LevelDef; plan: PagePlan } {
  const played = playedLevel(level, state);
  const adaptive = { ...state, mixMulDiv: state.mixMulDiv === true && !state.addSubOnly };
  return { level: played, plan: planPage(played, adaptive, rng, stretchFor(level, state)) };
}

/** Whether a trail is open: the first always, a later one once the trail before it is home
 * (level 40, not the last level: bonus worlds never stand in the way). */
export function isTrailOpen(trail: number, progressOf: (trail: number) => ProgressMap): boolean {
  return trail === 0 || (trail < TRAIL_COUNT && isPassed(progressOf(trail - 1), HOME_LEVEL));
}
