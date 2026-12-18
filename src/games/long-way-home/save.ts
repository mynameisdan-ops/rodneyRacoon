import type { AdaptiveState, Answer, WeakFact } from '../../game/adaptive';
import { CONFIG } from '../../game/config';
import {
  BASE_SKILL_IDS,
  isMix,
  SKILL_IDS,
  type BaseSkillId,
  type Problem,
  type SkillId,
} from '../../game/problems';
import type { LevelProgress, ProgressMap } from '../../game/progress';
import { clampTrail, TRAIL_COUNT } from '../../game/trails';
import { emptyStats, type PageRecord, type PlayerStats, type SkillStats } from '../../game/stats';
import type { FactAnswer, FactFamily, PlayerView } from '../../suite/contract';

/**
 * A Long Way Home's save for one player: everything that isn't the shared player (name, color,
 * age, coins, gear). Version 1 is the v9 profile's game fields plus `ratedAge`; the suite's
 * v10 split hands each old profile to `migrateLwhSave` whole.
 */
export const LWH_SAVE_VERSION = 1;

export interface LwhSave {
  /** The age the ratings were built for; a new age (set in Settings) restarts the difficulty. */
  ratedAge: number | null;
  /** Check answers as soon as enough digits are typed, instead of on Enter / ✓. */
  autoSubmit: boolean;
  /** A parent setting: every level is open, not just the next one. */
  unlockAll: boolean;
  ratings: AdaptiveState['ratings'];
  weakFacts: WeakFact[];
  progress: ProgressMap;
  /** A parent setting: seconds on a timed page, one of `CONFIG.pageChoices`. */
  pageSeconds: number;
  /** A parent setting: difficulty adapts after each page, or stays put. */
  adapts: boolean;
  /** A parent setting: the hardest pages get, one of `CONFIG.adaptive.hardestChoices`. */
  hardest: number;
  /** A parent setting: × and ÷ mixed into every page, not only their own levels. */
  mixMulDiv: boolean;
  /** A parent setting: each problem drawn as blocks that join, split or group. */
  blocks: boolean;
  /** Seconds a problem is on show before its blocks appear, one of `CONFIG.blocks.delayChoices`. */
  blocksDelay: number;
  /** For the parent: answers by skill and recent pages. */
  stats: PlayerStats;
  /** A parent setting: only adding and taking away (× and ÷ levels play bigger + and −). */
  addSubOnly: boolean;
  /** The trail being walked: 0 is the first trip home, later ones replay it harder. */
  trail: number;
  /** Progress on the later trails, by trail number (trail 0's is `progress`). */
  trailProgress: Record<number, ProgressMap>;
  /** The story opening (the twister) has played once; it plays before level 1 until then. */
  seenOpening: boolean;
}

/** What the game's screens read: the shared player and this game's save in one record. */
export type Profile = PlayerView & LwhSave;

/** A trail's progress (trail 0 is the first trip, kept in `progress`). */
export function progressOn(save: Pick<LwhSave, 'progress' | 'trailProgress'>, trail: number) {
  return trail === 0 ? save.progress : (save.trailProgress[trail] ?? {});
}

/** The save with a trail's progress replaced. */
export function withProgressOn(save: LwhSave, trail: number, progress: ProgressMap): LwhSave {
  return trail === 0
    ? { ...save, progress }
    : { ...save, trailProgress: { ...save.trailProgress, [trail]: progress } };
}

/** The player and their save as one record. Ratings built for another age don't count. */
export function asProfile(player: PlayerView, save: LwhSave): Profile {
  return {
    ...player,
    ...save,
    ratings: save.ratedAge === player.age ? save.ratings : {},
  };
}

export function emptyLwhSave(player: Pick<PlayerView, 'age'>): LwhSave {
  return {
    ratedAge: player.age,
    autoSubmit: false,
    unlockAll: false,
    ratings: {},
    weakFacts: [],
    progress: {},
    pageSeconds: CONFIG.pageSeconds,
    adapts: true,
    hardest: 1,
    mixMulDiv: false,
    blocks: false,
    blocksDelay: CONFIG.blocks.delaySeconds,
    stats: emptyStats(),
    addSubOnly: false,
    trail: 0,
    trailProgress: {},
    seenOpening: false,
  };
}

/** "Start over": levels, stars, stickers, difficulty and stats go; settings stay. */
export function resetLwhSave(save: LwhSave): LwhSave {
  return {
    ...save,
    progress: {},
    ratings: {},
    weakFacts: [],
    stats: emptyStats(),
    trail: 0,
    trailProgress: {},
    // Back to level 1, so the story opening plays again before it.
    seenOpening: false,
  };
}

/**
 * Whether playing `levelId` on `trail` starts with the story opening: only level 1 of the first
 * trip home, until it has played once.
 */
export function opensWithStory(
  save: Pick<LwhSave, 'seenOpening'>,
  levelId: number,
  trail: number,
): boolean {
  return levelId === 1 && trail === 0 && !save.seenOpening;
}

/**
 * Turns whatever was stored into a valid save. Damaged entries are dropped, not fatal. Every
 * version so far only added fields, so sanitizing is the whole migration.
 */
export function migrateLwhSave(raw: unknown, _fromVersion: number, player: PlayerView): LwhSave {
  if (!isObject(raw)) return emptyLwhSave(player);
  const progress = sanitizeProgress(raw.progress);
  const trailProgress: Record<number, ProgressMap> = {};
  if (isObject(raw.trailProgress)) {
    for (let trail = 1; trail < TRAIL_COUNT; trail++) {
      const p = sanitizeProgress(raw.trailProgress[trail]);
      if (Object.keys(p).length > 0) trailProgress[trail] = p;
    }
  }
  // An old profile kept its ratings with its age, which is the player's age now.
  const ratedAge =
    'ratedAge' in raw ? (typeof raw.ratedAge === 'number' ? raw.ratedAge : null) : player.age;
  return {
    ratedAge,
    autoSubmit: raw.autoSubmit === true,
    unlockAll: raw.unlockAll === true,
    ratings: sanitizeRatings(raw.ratings),
    weakFacts: Array.isArray(raw.weakFacts)
      ? raw.weakFacts.map(sanitizeWeakFact).filter((w): w is WeakFact => w !== null)
      : [],
    progress,
    pageSeconds: oneOf(raw.pageSeconds, CONFIG.pageChoices, CONFIG.pageSeconds),
    adapts: raw.adapts !== false,
    hardest: oneOf(raw.hardest, CONFIG.adaptive.hardestChoices, 1),
    mixMulDiv: raw.mixMulDiv === true,
    blocks: raw.blocks === true,
    blocksDelay: oneOf(raw.blocksDelay, CONFIG.blocks.delayChoices, CONFIG.blocks.delaySeconds),
    stats: sanitizeStats(raw.stats),
    addSubOnly: raw.addSubOnly === true,
    trail: clampTrail(raw.trail),
    trailProgress,
    // Saves from before the opening: a player already on their way has seen the start of it.
    seenOpening:
      typeof raw.seenOpening === 'boolean'
        ? raw.seenOpening
        : Object.keys(progress).length > 0 || Object.keys(trailProgress).length > 0,
  };
}

function sanitizeProgress(raw: unknown): ProgressMap {
  const progress: ProgressMap = {};
  if (!isObject(raw)) return progress;
  for (const [key, value] of Object.entries(raw)) {
    const id = Number(key);
    const p = sanitizeLevelProgress(value);
    if (Number.isInteger(id) && id > 0 && p) progress[id] = p;
  }
  return progress;
}

const FAMILY: Record<Problem['op'], FactFamily> = {
  '+': 'add',
  '−': 'sub',
  '×': 'mul',
  '÷': 'div',
  of: 'fractions',
};

/** A page's answers, for the suite's shared math stats. */
export function factAnswers(answers: readonly Answer[]): FactAnswer[] {
  return answers.map((a) => ({
    family: FAMILY[a.problem.op],
    fact: factText(a.problem),
    right: a.correct,
    firstTry: a.correct && a.tries === 1,
    ms: a.ms,
  }));
}

/**
 * "7 × 8 = 56" (a missing number reads "7 + ? = 15" in the game, the whole fact here);
 * a fraction of a number reads "3/4 of 12 = 9".
 */
export function factText(p: Problem): string {
  if (p.op === 'of') return `${p.a}/${p.den ?? '?'} of ${p.b} = ${p.result}`;
  return `${p.a} ${p.op} ${p.b} = ${p.result}`;
}

/** The op a skill's problems use (for seeding the shared stats from an old save). */
export function skillFamily(skill: BaseSkillId): FactFamily {
  if (skill.startsWith('mul')) return 'mul';
  if (skill.startsWith('div')) return 'div';
  if (skill.startsWith('sub')) return 'sub';
  if (skill.endsWith('-of')) return 'fractions';
  return 'add';
}

function oneOf(raw: unknown, choices: readonly number[], fallback: number): number {
  return typeof raw === 'number' && choices.includes(raw) ? raw : fallback;
}

const count = (v: unknown) => (typeof v === 'number' && v >= 0 ? Math.floor(v) : 0);

function sanitizeStats(raw: unknown): PlayerStats {
  if (!isObject(raw)) return emptyStats();
  const skills: PlayerStats['skills'] = {};
  if (isObject(raw.skills)) {
    for (const skill of BASE_SKILL_IDS) {
      const s = raw.skills[skill];
      if (!isObject(s)) continue;
      const answered = count(s.answered);
      const right = Math.min(answered, count(s.right));
      const row: SkillStats = {
        answered,
        right,
        firstTry: Math.min(right, count(s.firstTry)),
        ms: Number.isFinite(s.ms) ? count(s.ms) : 0,
      };
      if (answered > 0) skills[skill] = row;
    }
  }
  const recent = Array.isArray(raw.recent)
    ? raw.recent
        .map(sanitizePage)
        .filter((p): p is PageRecord => p !== null)
        .slice(0, CONFIG.recentPages)
    : [];
  return { skills, recent };
}

function sanitizePage(raw: unknown): PageRecord | null {
  if (!isObject(raw) || !Number.isInteger(raw.level)) return null;
  const total = count(raw.total);
  const stars = count(raw.stars);
  return {
    at: count(raw.at),
    level: raw.level as number,
    right: Math.min(total, count(raw.right)),
    total,
    stars: (stars <= 3 ? stars : 0) as PageRecord['stars'],
    passed: raw.passed === true,
    seconds: count(raw.seconds),
  };
}

const isSkill = (v: unknown): v is SkillId =>
  typeof v === 'string' && (SKILL_IDS as readonly string[]).includes(v);

function sanitizeRatings(raw: unknown): Partial<Record<SkillId, number>> {
  const out: Partial<Record<SkillId, number>> = {};
  if (!isObject(raw)) return out;
  for (const [skill, value] of Object.entries(raw)) {
    if (isSkill(skill) && typeof value === 'number' && Number.isFinite(value)) {
      out[skill] = Math.min(1, Math.max(0, value));
    }
  }
  return out;
}

/** The denominators a fraction of a number can have (`problems.ts`, World 6). */
const DENOMINATORS = [2, 3, 4, 5, 10];

/** Whether `a op b = result` is true (so a corrupt fact never comes back with a wrong answer). */
function factHolds(a: number, op: Problem['op'], b: number, result: number, den?: number): boolean {
  if (op === 'of') {
    return den !== undefined && a >= 1 && a < den && b % den === 0 && (a * b) / den === result;
  }
  if (op === '+') return a + b === result;
  if (op === '−') return a - b === result;
  if (op === '×') return a * b === result;
  return b !== 0 && a / b === result;
}

function sanitizeWeakFact(raw: unknown): WeakFact | null {
  if (!isObject(raw) || !isObject(raw.problem)) return null;
  const p = raw.problem;
  const nums = [p.a, p.b, p.result, p.answer];
  if (!nums.every((n) => typeof n === 'number' && Number.isInteger(n) && n >= 0)) return null;
  if (p.op !== '+' && p.op !== '−' && p.op !== '×' && p.op !== '÷' && p.op !== 'of') return null;
  const den =
    p.op === 'of' && DENOMINATORS.includes(p.den as number) ? (p.den as number) : undefined;
  if (p.unknown !== 'result' && p.unknown !== 'b') return null;
  if (typeof p.key !== 'string' || !isSkill(p.skill) || isMix(p.skill)) return null;
  if (!factHolds(p.a as number, p.op, p.b as number, p.result as number, den)) return null;
  if (p.answer !== (p.unknown === 'result' ? p.result : p.b)) return null;
  const problem: Problem = {
    a: p.a as number,
    op: p.op,
    b: p.b as number,
    result: p.result as number,
    unknown: p.unknown,
    answer: p.answer as number,
    key: p.key,
    skill: p.skill as BaseSkillId,
    ...(den !== undefined && { den }),
  };
  return {
    problem,
    misses: Math.max(1, count(raw.misses)),
    streak: count(raw.streak),
    lastSeen: count(raw.lastSeen),
  };
}

function sanitizeLevelProgress(raw: unknown): LevelProgress | null {
  if (!isObject(raw)) return null;
  const stars = Number(raw.bestStars);
  return {
    bestStars: (stars >= 0 && stars <= 3 ? Math.floor(stars) : 0) as LevelProgress['bestStars'],
    plays: count(raw.plays),
    passes: count(raw.passes),
    lastPlayedAt: count(raw.lastPlayedAt),
  };
}

function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}
