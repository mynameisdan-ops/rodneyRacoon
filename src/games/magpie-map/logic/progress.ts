import { BANDS, PLACE_BY_ID, REGIONS, type Band, type RegionId } from '../content/places';
import { DIFFICULTIES, DIFFICULTY_BAND, MM, type Difficulty } from './config';
import type { CaseState } from './play';
import { caseStars } from './play';

/** A player's Magpie on the Map save, and what a finished case does to it. Pure. */
export interface MagpieSave {
  /** Cases caught per region (0..casesPerRegion); the next case is this + 1. */
  solved: Partial<Record<RegionId, number>>;
  /** Best stars per case, keyed `${region}-${caseNo}`. */
  stars: Record<string, number>;
  /** Places reached on a trail, first time first. */
  passport: string[];
  /** Place id → times it was the right answer and the child flew elsewhere (decays on a right flight). */
  misses: Record<string, number>;
  /** Place id → times reached on a trail. */
  known: Record<string, number>;
  catches: number;
  settings: {
    /** 'auto' picks by the player's age. */
    difficulty: Difficulty | 'auto';
    /** Witnesses read their clues aloud. */
    voice: boolean;
    days: number;
  };
}

export const SAVE_VERSION = 1;
export const MAX_STARS = REGIONS.length * MM.casesPerRegion * 3;

export function emptySave(): MagpieSave {
  return {
    solved: {},
    stars: {},
    passport: [],
    misses: {},
    known: {},
    catches: 0,
    settings: { difficulty: 'auto', voice: true, days: MM.days },
  };
}

export function resetSave(save: MagpieSave): MagpieSave {
  return { ...emptySave(), settings: save.settings };
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null;
const REGION_IDS = new Set<string>(REGIONS.map((r) => r.id));
const isCount = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v) && v >= 0;

/** Reads whatever was stored, dropping anything that doesn't make sense. */
export function migrateSave(raw: unknown): MagpieSave {
  const out = emptySave();
  if (!isObj(raw)) return out;
  if (isObj(raw.solved)) {
    for (const [k, v] of Object.entries(raw.solved))
      if (REGION_IDS.has(k) && isCount(v))
        out.solved[k as RegionId] = Math.min(v, MM.casesPerRegion);
  }
  if (isObj(raw.stars)) {
    for (const [k, v] of Object.entries(raw.stars))
      if (/^[a-zA-Z]+-\d+$/.test(k) && isCount(v) && v <= 3) out.stars[k] = v;
  }
  if (Array.isArray(raw.passport))
    out.passport = raw.passport.filter(
      (p): p is string => typeof p === 'string' && PLACE_BY_ID.has(p),
    );
  for (const key of ['misses', 'known'] as const) {
    const src = raw[key];
    if (isObj(src))
      for (const [k, v] of Object.entries(src))
        if (PLACE_BY_ID.has(k) && isCount(v)) out[key][k] = v;
  }
  if (isCount(raw.catches)) out.catches = raw.catches;
  if (isObj(raw.settings)) {
    const s = raw.settings;
    if (s.difficulty === 'auto' || DIFFICULTIES.includes(s.difficulty as Difficulty))
      out.settings.difficulty = s.difficulty as Difficulty | 'auto';
    else if (BANDS.includes(s.band as Band))
      // Before Dec 2026 the setting was an age band (6–7, 8–9, 10–12).
      out.settings.difficulty = BAND_DIFFICULTY[s.band as Band];
    if (typeof s.voice === 'boolean') out.settings.voice = s.voice;
    if ((MM.dayOptions as readonly unknown[]).includes(s.days))
      out.settings.days = s.days as number;
  }
  return out;
}

const BAND_DIFFICULTY: Record<Band, Difficulty> = {
  young: 'easy',
  middle: 'medium',
  older: 'hard',
};

/** The difficulty 'auto' picks: Easy for 6–7, Medium for 8–9 (or no age), Hard for 10–12. */
export function difficultyForAge(age: number | null): Difficulty {
  if (age === null) return 'medium';
  if (age <= 7) return 'easy';
  if (age <= 9) return 'medium';
  return 'hard';
}

export function difficultyFor(save: MagpieSave, age: number | null): Difficulty {
  return save.settings.difficulty === 'auto' ? difficultyForAge(age) : save.settings.difficulty;
}

/** The clue band a case is planned with. */
export function bandFor(save: MagpieSave, age: number | null): Band {
  return DIFFICULTY_BAND[difficultyFor(save, age)];
}

/** The case a region plays next: 1..casesPerRegion, or the last again once all are caught. */
export function nextCase(save: MagpieSave, region: RegionId): number {
  return Math.min((save.solved[region] ?? 0) + 1, MM.casesPerRegion);
}

export function regionDone(save: MagpieSave, region: RegionId): boolean {
  return (save.solved[region] ?? 0) >= MM.casesPerRegion;
}

export function rankFor(catches: number): string {
  let name: string = MM.ranks[0].name;
  for (const r of MM.ranks) if (catches >= r.from) name = r.name;
  return name;
}

/** The save after a case ends, caught or not (misses and the passport count either way). */
export function afterCase(save: MagpieSave, s: CaseState): MagpieSave {
  const { region, caseNo } = s.plan;
  const misses = { ...save.misses };
  for (const p of s.missed) misses[p] = Math.min(MM.missCap, (misses[p] ?? 0) + 1);
  const known = { ...save.known };
  for (const p of s.visited.slice(1)) {
    known[p] = (known[p] ?? 0) + 1;
    if (!s.missed.includes(p) && misses[p]) misses[p] = misses[p] - 1;
    if (misses[p] === 0) delete misses[p];
  }
  const passport = [...save.passport];
  for (const p of s.visited) if (!passport.includes(p)) passport.push(p);
  const next: MagpieSave = { ...save, misses, known, passport };
  if (s.ending !== 'caught') return next;
  const key = `${region}-${caseNo}`;
  const stars = caseStars(s);
  return {
    ...next,
    catches: save.catches + 1,
    solved: {
      ...save.solved,
      [region]: Math.max(save.solved[region] ?? 0, caseNo),
    },
    stars: { ...save.stars, [key]: Math.max(save.stars[key] ?? 0, stars) },
  };
}

export function summary(save: MagpieSave): { stars: number; maxStars: number } {
  const stars = Object.values(save.stars).reduce((a, b) => a + b, 0);
  return { stars: Math.min(stars, MAX_STARS), maxStars: MAX_STARS };
}
