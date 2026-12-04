import { DIFFICULTIES, type Difficulty } from './config';
import { nightStars, type Night } from './night';

/** A player's Library After Dark save. A night is short, so only finished nights are kept. */
export interface LibrarySave {
  nights: number;
  catches: number;
  best: Record<Difficulty, number>;
  /** Passages answered right at least once (new ones come first next night). */
  seen: string[];
  /** Reading answers: right, and wrong tries. */
  right: number;
  wrong: number;
  settings: { difficulty: Difficulty | 'auto' };
}

export const SAVE_VERSION = 1;

export function emptySave(): LibrarySave {
  return {
    nights: 0,
    catches: 0,
    best: { easy: 0, medium: 0, hard: 0 },
    seen: [],
    right: 0,
    wrong: 0,
    settings: { difficulty: 'auto' },
  };
}

export function resetSave(save: LibrarySave): LibrarySave {
  return { ...emptySave(), settings: save.settings };
}

export function difficultyFor(save: LibrarySave, age: number | null): Difficulty {
  if (save.settings.difficulty !== 'auto') return save.settings.difficulty;
  if (age === null || age <= 7) return 'easy';
  if (age <= 9) return 'medium';
  return 'hard';
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null;
const count = (v: unknown): number =>
  typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.round(v)) : 0;

export function migrateSave(raw: unknown): LibrarySave {
  const out = emptySave();
  if (!isObj(raw)) return out;
  out.nights = count(raw.nights);
  out.catches = Math.min(out.nights, count(raw.catches));
  out.right = count(raw.right);
  out.wrong = count(raw.wrong);
  if (isObj(raw.best)) for (const d of DIFFICULTIES) out.best[d] = Math.min(3, count(raw.best[d]));
  if (Array.isArray(raw.seen))
    out.seen = raw.seen.filter((s): s is string => typeof s === 'string');
  if (isObj(raw.settings)) {
    const d = raw.settings.difficulty;
    if (d === 'auto' || DIFFICULTIES.includes(d as Difficulty))
      out.settings.difficulty = d as Difficulty | 'auto';
  }
  return out;
}

/** The save after a night ends (caught or midnight). */
export function afterNight(save: LibrarySave, n: Night, read: readonly string[]): LibrarySave {
  const stars = nightStars(n);
  return {
    ...save,
    nights: save.nights + 1,
    catches: save.catches + (n.won ? 1 : 0),
    best: { ...save.best, [n.difficulty]: Math.max(save.best[n.difficulty], stars) },
    seen: [...new Set([...save.seen, ...read])],
    right: save.right + n.right,
    wrong: save.wrong + n.wrong,
  };
}

export function summary(save: LibrarySave): { stars: number; maxStars: number } {
  return {
    stars: DIFFICULTIES.reduce((a, d) => a + save.best[d], 0),
    maxStars: DIFFICULTIES.length * 3,
  };
}
