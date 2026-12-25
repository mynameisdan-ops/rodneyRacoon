import { BOARD, LEVELS, type Level } from './config';
import type { Match } from './match';
import type { Side } from './rules';

/** A player's save for a board game; chess and checkers use the same shape. */
export interface BoardSave {
  /** Games finished with a friend on the same device. */
  friendGames: number;
  /** Games finished against Rodney (the computer), by level. */
  rodney: Record<Level, Tally>;
  /** The side the player last picked against Rodney. */
  side: Side;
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

export const emptySave = (): BoardSave => ({
  friendGames: 0,
  rodney: { easy: noGames(), medium: noGames(), hard: noGames() },
  side: 0,
  current: null,
});

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null;
const count = (v: unknown): number =>
  typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.round(v)) : 0;
const isSide = (v: unknown): v is Side => v === 0 || v === 1;

/** Checks only the shape: the game replays the moves and drops a game it can't follow. */
function readGame(raw: unknown): SavedGame | null {
  if (!isObj(raw) || !Array.isArray(raw.moves) || raw.moves.length === 0) return null;
  if (!raw.moves.every((m): m is string => typeof m === 'string')) return null;
  const { moves, foe } = raw;
  if (!isObj(foe)) return { moves, foe: null };
  const level = LEVELS.find((l) => l === foe.level);
  return level && isSide(foe.side) ? { moves, foe: { level, side: foe.side } } : null;
}

export function migrateSave(raw: unknown): BoardSave {
  const out = emptySave();
  if (!isObj(raw)) return out;
  out.friendGames = count(raw.friendGames);
  if (isObj(raw.rodney))
    for (const level of LEVELS) {
      const t = raw.rodney[level];
      if (isObj(t))
        out.rodney[level] = { won: count(t.won), lost: count(t.lost), tied: count(t.tied) };
    }
  if (isSide(raw.side)) out.side = raw.side;
  out.current = readGame(raw.current);
  return out;
}

/** The save after a move, a take-back or the end of a game. */
export function afterMove(
  save: BoardSave,
  foe: Foe,
  match: Pick<Match<unknown>, 'moves' | 'outcome'>,
): BoardSave {
  const { outcome, moves } = match;
  if (!outcome) return { ...save, current: moves.length > 0 ? { moves: [...moves], foe } : null };
  if (!foe) return { ...save, friendGames: save.friendGames + 1, current: null };
  const how = outcome.winner === null ? 'tied' : outcome.winner === foe.side ? 'won' : 'lost';
  const tally = save.rodney[foe.level];
  return {
    ...save,
    current: null,
    rodney: { ...save.rodney, [foe.level]: { ...tally, [how]: tally[how] + 1 } },
  };
}

/** Coins for a finished game; none with a friend, or for a game over in a few moves. */
export function gameCoins(foe: Foe, match: Pick<Match<unknown>, 'moves' | 'outcome'>): number {
  if (!foe || !match.outcome) return 0;
  const won = match.outcome.winner === foe.side ? BOARD.coins.won[foe.level] : 0;
  const mine = match.moves.filter((_, i) => i % 2 === foe.side).length;
  return won + (mine >= BOARD.coins.minMoves ? BOARD.coins.played : 0);
}

/** A star for each level the player has beaten. */
export const summary = (save: BoardSave): { stars: number; maxStars: number } => ({
  stars: LEVELS.filter((l) => save.rodney[l].won > 0).length,
  maxStars: LEVELS.length,
});
