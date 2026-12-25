import {
  count,
  countGame,
  emptyMatches,
  isObj,
  readFoe,
  readMatches,
  summary as levelStars,
  type Foe,
  type MatchSave,
} from '../../../board/save';
import { getLayout, LAYOUTS } from './layouts';
import { cleared, NONE, points, starsFor, type Pile, type Taken } from './pile';
import { FACES, matches } from './tiles';

/** Alone, or in turns with a friend (null) or Rodney. */
export type Mode = 'solo' | { foe: Foe };

export interface SavedPile {
  mode: Mode;
  layout: string;
  faces: number[];
  taken: Taken[];
  fixed: number;
  hints: number;
  shuffles: number;
}

export interface MahjongSave extends MatchSave {
  /** Boards cleared alone, by layout: the most stars, and how many times. */
  boards: Record<string, { stars: number; clears: number }>;
  current: SavedPile | null;
}

export const SAVE_VERSION = 1;

export const emptySave = (): MahjongSave => ({ ...emptyMatches(), boards: {}, current: null });

const isInt = (v: unknown, min: number, max: number): v is number =>
  Number.isInteger(v) && (v as number) >= min && (v as number) <= max;

function readTaken(raw: unknown, slots: number): Taken | null {
  if (!isObj(raw) || !Array.isArray(raw.slots) || !Array.isArray(raw.faces)) return null;
  const [a, b] = raw.slots as unknown[];
  const [fa, fb] = raw.faces as unknown[];
  if (!isInt(a, 0, slots - 1) || !isInt(b, 0, slots - 1)) return null;
  if (!isInt(fa, 0, FACES - 1) || !isInt(fb, 0, FACES - 1) || !matches(fa, fb)) return null;
  return { slots: [a, b], faces: [fa, fb] };
}

function readPile(raw: unknown): SavedPile | null {
  if (!isObj(raw)) return null;
  const layout = getLayout(String(raw.layout));
  if (!layout || !Array.isArray(raw.faces) || !Array.isArray(raw.taken)) return null;
  const size = layout.slots.length;
  const faces = raw.faces.filter((f): f is number => isInt(f, NONE, FACES - 1));
  const taken = raw.taken.map((t) => readTaken(t, size));
  if (faces.length !== size || taken.includes(null)) return null;
  // Every tile is either on the board or taken.
  if (faces.filter((f) => f !== NONE).length + taken.length * 2 !== size) return null;
  const foe = isObj(raw.mode) ? readFoe(raw.mode.foe) : null;
  if (foe === undefined) return null;
  return {
    mode: isObj(raw.mode) ? { foe } : 'solo',
    layout: layout.id,
    faces,
    taken: taken as Taken[],
    fixed: Math.min(taken.length, count(raw.fixed)),
    hints: count(raw.hints),
    shuffles: count(raw.shuffles),
  };
}

export function migrateSave(raw: unknown): MahjongSave {
  const out = emptySave();
  if (!isObj(raw)) return out;
  Object.assign(out, readMatches(raw));
  if (isObj(raw.boards))
    for (const { id } of LAYOUTS) {
      const b = raw.boards[id];
      if (isObj(b) && count(b.clears) > 0)
        out.boards[id] = {
          stars: Math.min(3, Math.max(1, count(b.stars))),
          clears: count(b.clears),
        };
    }
  out.current = readPile(raw.current);
  return out;
}

export const toSaved = ({ layout, ...p }: Pile, mode: Mode): SavedPile => ({
  mode,
  layout: layout.id,
  faces: [...p.faces],
  taken: [...p.taken],
  fixed: p.fixed,
  hints: p.hints,
  shuffles: p.shuffles,
});

export const fromSaved = (s: SavedPile): Pile => ({
  layout: getLayout(s.layout)!,
  faces: s.faces,
  taken: s.taken,
  fixed: s.fixed,
  hints: s.hints,
  shuffles: s.shuffles,
});

/** Who has more points when the board is clear; null for a tie. */
export function winnerOf(p: Pile): 0 | 1 | null {
  const [a, b] = points(p);
  return a === b ? null : a > b ? 0 : 1;
}

/** The save after a pair, a take-back, a shuffle or a cleared board. */
export function afterPile(save: MahjongSave, p: Pile, mode: Mode): MahjongSave {
  if (!cleared(p)) return { ...save, current: toSaved(p, mode) };
  if (mode !== 'solo') return { ...countGame(save, mode.foe, winnerOf(p)), current: null };
  const was = save.boards[p.layout.id];
  return {
    ...save,
    current: null,
    boards: {
      ...save.boards,
      [p.layout.id]: {
        stars: Math.max(was?.stars ?? 0, starsFor(p)),
        clears: (was?.clears ?? 0) + 1,
      },
    },
  };
}

/** Three stars a board, and one for each of Rodney's levels beaten. */
export function summary(save: MahjongSave): { stars: number; maxStars: number } {
  const levels = levelStars(save);
  return {
    stars: levels.stars + LAYOUTS.reduce((n, l) => n + (save.boards[l.id]?.stars ?? 0), 0),
    maxStars: levels.maxStars + LAYOUTS.length * 3,
  };
}
