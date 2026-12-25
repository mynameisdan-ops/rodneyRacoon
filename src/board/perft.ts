import type { BoardRules } from './rules';

/** Counts the ways a game can go for `depth` moves: the standard check of a move generator. */
export function perft<P>(rules: BoardRules<P>, pos: P, depth: number): number {
  const moves = rules.moves(pos);
  if (depth === 1) return moves.length;
  return moves.reduce((n, m) => n + perft(rules, rules.play(pos, m), depth - 1), 0);
}
