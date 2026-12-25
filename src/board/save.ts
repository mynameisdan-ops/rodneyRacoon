/** A player's save for a board game; chess and checkers use the same shape. */
export interface BoardSave {
  /** Games finished with a friend on the same device. */
  friendGames: number;
  /** The game being played, so it can be picked up again. */
  current: SavedGame | null;
}

export interface SavedGame {
  /** Every move so far (`moveKey`). */
  moves: string[];
}

export const SAVE_VERSION = 1;

export const emptySave = (): BoardSave => ({ friendGames: 0, current: null });

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null;
const count = (v: unknown): number =>
  typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.round(v)) : 0;

/** Checks only the shape: the game replays the moves and drops a game it can't follow. */
function readGame(raw: unknown): SavedGame | null {
  if (!isObj(raw) || !Array.isArray(raw.moves) || raw.moves.length === 0) return null;
  if (!raw.moves.every((m): m is string => typeof m === 'string')) return null;
  return { moves: raw.moves };
}

export function migrateSave(raw: unknown): BoardSave {
  if (!isObj(raw)) return emptySave();
  return { friendGames: count(raw.friendGames), current: readGame(raw.current) };
}
