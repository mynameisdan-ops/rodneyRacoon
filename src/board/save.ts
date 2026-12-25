import { BOARD, LEVELS, type Level } from './config';
import type { Outcome, Side } from './rules';

/** What every two-sided game keeps about a player. */
export interface MatchSave {
  /** Games finished with a friend on the same device. */
  friendGames: number;
  /** Games finished against Rodney (the computer), by level. */
  rodney: Record<Level, Tally>;
  /** The side the player last picked against Rodney. */
  side: Side;
}

/** A player's save for a board game: chess, checkers and backgammon use the same shape. */
export interface BoardSave extends MatchSave {
  /** The game being played, so it can be picked up again. */
  current: SavedGame | null;
}

export interface Tally {
  won: number;
  lost: number;
  tied: number;
}

/** Who sits across: Rodney at a level, with the player on `side`; null is a friend. */
export type Foe = { level: Level; side: Side } | null;

export interface SavedGame {
  /** Every move so far (`moveKey`). */
  moves: string[];
  foe: Foe;
}

export const SAVE_VERSION = 1;

const noGames = (): Tally => ({ won: 0, lost: 0, tied: 0 });

export const emptyMatches = (): MatchSave => ({
  friendGames: 0,
  rodney: { easy: noGames(), medium: noGames(), hard: noGames() },
  side: 0,
});

export const emptySave = (): BoardSave => ({ ...emptyMatches(), current: null });

export const isObj = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null;
export const count = (v: unknown): number =>
  typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.round(v)) : 0;
const isSide = (v: unknown): v is Side => v === 0 || v === 1;

/** Who sat across in a saved game; undefined if it can't be read. */
export function readFoe(raw: unknown): Foe | undefined {
  if (!isObj(raw)) return null;
  const level = LEVELS.find((l) => l === raw.level);
  return level && isSide(raw.side) ? { level, side: raw.side } : undefined;
}

/** Checks only the shape: the game replays the moves and drops a game it can't follow. */
function readGame(raw: unknown): SavedGame | null {
  if (!isObj(raw) || !Array.isArray(raw.moves) || raw.moves.length === 0) return null;
  if (!raw.moves.every((m): m is string => typeof m === 'string')) return null;
  const foe = readFoe(raw.foe);
  return foe === undefined ? null : { moves: raw.moves, foe };
}

export function readMatches(raw: Record<string, unknown>): MatchSave {
  const out = emptyMatches();
  out.friendGames = count(raw.friendGames);
  if (isObj(raw.rodney))
    for (const level of LEVELS) {
      const t = raw.rodney[level];
      if (isObj(t))
        out.rodney[level] = { won: count(t.won), lost: count(t.lost), tied: count(t.tied) };
    }
  if (isSide(raw.side)) out.side = raw.side;
  return out;
}

export const migrateSave = (raw: unknown): BoardSave =>
  isObj(raw) ? { ...readMatches(raw), current: readGame(raw.current) } : emptySave();

/** Counts a finished game. */
export function countGame<S extends MatchSave>(save: S, foe: Foe, winner: Side | null): S {
  if (!foe) return { ...save, friendGames: save.friendGames + 1 };
  const how = winner === null ? 'tied' : winner === foe.side ? 'won' : 'lost';
  const tally = save.rodney[foe.level];
  return {
    ...save,
    rodney: { ...save.rodney, [foe.level]: { ...tally, [how]: tally[how] + 1 } },
  };
}

/** The save after a move, a take-back or the end of a game. */
export function afterMove(
  save: BoardSave,
  foe: Foe,
  { outcome, moves }: { outcome: Outcome | null; moves: readonly string[] },
): BoardSave {
  if (outcome) return { ...countGame(save, foe, outcome.winner), current: null };
  return { ...save, current: moves.length > 0 ? { moves: [...moves], foe } : null };
}

/**
 * Coins for a finished game in which the player made `mine` moves (or turns); none with a
 * friend, and only a win pays if it was over in a few moves.
 */
export function gameCoins(foe: Foe, winner: Side | null, mine: number): number {
  if (!foe) return 0;
  const won = winner === foe.side ? BOARD.coins.won[foe.level] : 0;
  return won + (mine >= BOARD.coins.minMoves ? BOARD.coins.played : 0);
}

/** A star for each level the player has beaten. */
export const summary = (save: MatchSave): { stars: number; maxStars: number } => ({
  stars: LEVELS.filter((l) => save.rodney[l].won > 0).length,
  maxStars: LEVELS.length,
});
