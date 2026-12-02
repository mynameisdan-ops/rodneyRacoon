import type { Rng } from '../../../game/rng';
import { CN } from './config';
import {
  BAND_FAMILIES,
  BAND_START_AGE,
  bandForAge,
  makeRule,
  type Band,
  type Family,
  type Rule,
} from './rules';

/**
 * A player's Crunchy Numbers save, and what happens to it between boards: which rule comes next,
 * how hard, and what a cleared board is worth. Pure.
 */
export interface CrunchSave {
  /** The next board to play, from 1. Boards never run out: after World 5 the worlds come round again. */
  board: number;
  /** Best stars per board, by board number − 1 (boards 1–30 count toward the tile's stars). */
  stars: number[];
  /** All points ever scored. */
  points: number;
  /** Difficulty inside each rule family, 0..1. */
  ratings: Partial<Record<Family, number>>;
  /** The family the last board used, so the next one differs. */
  lastFamily: Family | null;
  settings: {
    /** Calm mode: slower critters, one at a time. Off by default (critters are on). */
    calm: boolean;
    /** Which rules: from the player's age, or a band the parent picks. */
    band: Band | 'auto';
  };
}

export const SAVE_VERSION = 1;
export const STAR_BOARDS = CN.boardsPerWorld * CN.worlds;

export function emptySave(): CrunchSave {
  return {
    board: 1,
    stars: [],
    points: 0,
    ratings: {},
    lastFamily: null,
    settings: { calm: false, band: 'auto' },
  };
}

export function resetSave(save: CrunchSave): CrunchSave {
  return { ...emptySave(), settings: save.settings };
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null;
const ALL_FAMILIES = new Set<string>(Object.values(BAND_FAMILIES).flat());
const BANDS = new Set(['young', 'middle', 'older', 'auto']);

/** Reads whatever was stored, dropping anything that doesn't make sense. */
export function migrateSave(raw: unknown): CrunchSave {
  const out = emptySave();
  if (!isObj(raw)) return out;
  if (typeof raw.board === 'number' && Number.isInteger(raw.board) && raw.board >= 1)
    out.board = raw.board;
  if (Array.isArray(raw.stars)) {
    out.stars = raw.stars.map((v) =>
      typeof v === 'number' && v >= 0 && v <= 3 ? Math.round(v) : 0,
    );
  }
  if (typeof raw.points === 'number' && raw.points >= 0) out.points = Math.round(raw.points);
  if (isObj(raw.ratings)) {
    for (const [k, v] of Object.entries(raw.ratings)) {
      if (ALL_FAMILIES.has(k) && typeof v === 'number') out.ratings[k as Family] = clamp01(v);
    }
  }
  if (typeof raw.lastFamily === 'string' && ALL_FAMILIES.has(raw.lastFamily)) {
    out.lastFamily = raw.lastFamily as Family;
  }
  if (isObj(raw.settings)) {
    if (typeof raw.settings.calm === 'boolean') out.settings.calm = raw.settings.calm;
    if (typeof raw.settings.band === 'string' && BANDS.has(raw.settings.band)) {
      out.settings.band = raw.settings.band as Band | 'auto';
    }
  }
  return out;
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

export function bandFor(save: CrunchSave, age: number | null): Band {
  return save.settings.band === 'auto' ? bandForAge(age) : save.settings.band;
}

/** World (1–5, for speed and points) and the backdrop (cycles 1–5) for a board number. */
export function boardPlace(board: number): { world: number; scene: number; boardInWorld: number } {
  const w = Math.floor((board - 1) / CN.boardsPerWorld) + 1;
  return {
    world: Math.min(w, CN.worlds),
    scene: ((w - 1) % CN.worlds) + 1,
    boardInWorld: ((board - 1) % CN.boardsPerWorld) + 1,
  };
}

export function rating(save: CrunchSave, family: Family, band: Band, age: number | null): number {
  const stored = save.ratings[family];
  if (stored !== undefined) return stored;
  const years = age === null ? 0 : Math.max(0, age - BAND_START_AGE[band]);
  return clamp01(CN.rating.start + CN.rating.perYear * years);
}

/** The next board's rule: a family other than the last one, leaning toward the less mastered. */
export function nextRule(
  save: CrunchSave,
  age: number | null,
  rng: Rng,
): { rule: Rule; d: number } {
  const band = bandFor(save, age);
  const all = BAND_FAMILIES[band];
  const pool = all.length > 1 ? all.filter((f) => f !== save.lastFamily) : all;
  const weights = pool.map((f) => 1.3 - rating(save, f, band, age));
  let roll = rng.next() * weights.reduce((a, b) => a + b, 0);
  let family = pool[pool.length - 1]!;
  for (let i = 0; i < pool.length; i++) {
    roll -= weights[i]!;
    if (roll <= 0) {
      family = pool[i]!;
      break;
    }
  }
  const d = rating(save, family, band, age);
  return { rule: makeRule(family, d, rng), d };
}

export interface BoardResult {
  family: Family;
  stars: 1 | 2 | 3;
  /** Wrong crunches on the try that cleared it. */
  wrong: number;
  points: number;
}

export function boardCoins(stars: number): number {
  return CN.coins.perBoard + CN.coins.perStar * stars;
}

/** The save after a cleared board. */
export function afterBoard(save: CrunchSave, r: BoardResult, age: number | null): CrunchSave {
  const band = bandFor(save, age);
  const step =
    r.wrong === 0 ? CN.rating.step.clean : r.wrong === 1 ? CN.rating.step.one : CN.rating.step.more;
  const stars = [...save.stars];
  const i = save.board - 1;
  while (stars.length <= i) stars.push(0);
  stars[i] = Math.max(stars[i]!, r.stars);
  return {
    ...save,
    board: save.board + 1,
    stars,
    points: save.points + r.points,
    ratings: { ...save.ratings, [r.family]: clamp01(rating(save, r.family, band, age) + step) },
    lastFamily: r.family,
  };
}

export function summary(save: CrunchSave): { stars: number; maxStars: number } {
  const stars = save.stars.slice(0, STAR_BOARDS).reduce((a, b) => a + b, 0);
  return { stars, maxStars: STAR_BOARDS * 3 };
}
