/**
 * What a two-sided 8×8 board game must provide (chess, checkers). Everything here is pure; the
 * shared match, screens and board only know a game through `BoardRules`.
 *
 * Squares are 0 to 63: `rank * 8 + file`, with a1 = 0 at the bottom left as the first side sees
 * it. Side 0 always moves first and starts at the bottom.
 */
export type Side = 0 | 1;

export const other = (side: Side): Side => (side === 0 ? 1 : 0);

export interface Piece {
  side: Side;
  /** The game's own name for it: 'king', 'man'... */
  kind: string;
}

export interface Move {
  from: number;
  /** Every square it lands on, in order; the last one is where it stops. */
  path: readonly number[];
  /** Squares of the pieces it takes; in a chain of jumps, one per step of `path`. */
  takes: readonly number[];
  /** A second piece that moves along (the rook, when castling). */
  also?: { from: number; to: number };
  /** What the piece turns into, if the player chose. */
  promo?: string;
}

export interface Outcome {
  /** Null for a tie. */
  winner: Side | null;
  /** The game's own word for how it ended ('checkmate'), or 'repetition'. */
  reason: string;
}

export interface BoardRules<P> {
  start(): P;
  turn(p: P): Side;
  pieceAt(p: P, sq: number): Piece | null;
  /** Every legal move for the side to move. */
  moves(p: P): Move[];
  play(p: P, m: Move): P;
  /** Two positions with the same key count as the same for the repetition rule. */
  key(p: P): string;
  /** How the game stands once `legal` (all of `moves(p)`) is known; null while it goes on. */
  outcome(p: P, legal: readonly Move[]): Outcome | null;
  /** The square of a king under attack, to light up. */
  danger?(p: P): number | null;
}

export const fileOf = (sq: number): number => sq & 7;
export const rankOf = (sq: number): number => sq >> 3;
export const isDark = (sq: number): boolean => (fileOf(sq) + rankOf(sq)) % 2 === 0;
export const landing = (m: Move): number => m.path[m.path.length - 1]!;

/** "e4" for a square. */
export const squareName = (sq: number): string => 'abcdefgh'[fileOf(sq)]! + (rankOf(sq) + 1);

/** A move as it is saved: its squares in order, plus the promotion ("e2e4", "a3c5e7", "e7e8=queen"). */
export const moveKey = (m: Move): string =>
  squareName(m.from) + m.path.map(squareName).join('') + (m.promo ? `=${m.promo}` : '');
