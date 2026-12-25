import type { Rng } from '../game/rng';
import type { Skill } from './config';
import type { BoardRules, Move } from './rules';

/** What the computer opponent needs to know about a game, on top of its rules. */
export interface Thinker<P> {
  /** Moves to try; ones that turn out to be against the rules are caught by `illegal`. */
  tries(p: P): Move[];
  /** Was the move that led here against the rules (it left the king in check)? */
  illegal(next: P): boolean;
  /** Takes and promotions: followed past the search depth, so it never stops mid-exchange. */
  noisy(p: P): Move[];
  /** Noisy moves must be played when there are any (checkers), so there's no standing still. */
  mustTake: boolean;
  /** With no moves left, is it a loss (else a tie)? */
  stuckLoses(p: P): boolean;
  /** Points for the side to move; 100 is a pawn or a man. */
  evaluate(p: P): number;
  /** Bigger is tried sooner; good guesses make the search faster. */
  promise(p: P, m: Move): number;
}

const WIN = 1_000_000;
/** Scores past this are a forced win or loss. */
const SURE = WIN - 1000;
/** Clock checks are slow, so look only every so many positions. */
const CLOCK_EVERY = 256;

class OutOfTime extends Error {}

export interface ThinkOptions {
  skill: Skill;
  rng: Rng;
  /** Keys of the positions so far: going back to one counts as a tie. */
  seen?: readonly string[];
  /** True once time is up. Left out, it always finishes (tests). */
  late?: () => boolean;
}

/** Picks a move for the side to move, or null if there is none. Alpha-beta, a level deeper each time. */
export function think<P>(
  rules: BoardRules<P>,
  mind: Thinker<P>,
  pos: P,
  { skill, rng, seen = [], late }: ThinkOptions,
): Move | null {
  const legal = rules.moves(pos);
  if (legal.length <= 1) return legal[0] ?? null;
  if (rng.next() < skill.wild) return legal[Math.floor(rng.next() * legal.length)]!;

  let count = 0;
  const tick = () => {
    if (late && ++count % CLOCK_EVERY === 0 && late()) throw new OutOfTime();
  };

  const ordered = (p: P, moves: Move[]): Move[] =>
    moves
      .map((m) => ({ m, s: mind.promise(p, m) }))
      .sort((a, b) => b.s - a.s)
      .map(({ m }) => m);

  /** Follows takes until things are quiet. */
  const settle = (p: P, alpha: number, beta: number, ply: number): number => {
    tick();
    const moves = mind.noisy(p);
    if (moves.length === 0 || !mind.mustTake) {
      const still = mind.evaluate(p);
      if (moves.length === 0 || still >= beta) return still;
      if (still > alpha) alpha = still;
    }
    let best = mind.mustTake ? -WIN : alpha;
    for (const m of ordered(p, moves)) {
      const next = rules.play(p, m);
      if (mind.illegal(next)) continue;
      const score = -settle(next, -beta, -alpha, ply + 1);
      if (score > best) best = score;
      if (score > alpha) alpha = score;
      if (alpha >= beta) break;
    }
    return best;
  };

  const search = (p: P, depth: number, alpha: number, beta: number, ply: number): number => {
    if (depth <= 0) return settle(p, alpha, beta, ply);
    tick();
    let best = -Infinity;
    for (const m of ordered(p, mind.tries(p))) {
      const next = rules.play(p, m);
      if (mind.illegal(next)) continue;
      const score = -search(next, depth - 1, -beta, -alpha, ply + 1);
      if (score > best) best = score;
      if (score > alpha) alpha = score;
      if (alpha >= beta) break;
    }
    // No legal move: a sooner loss is worse, so it plays for the quickest win.
    if (best === -Infinity) return mind.stuckLoses(p) ? -(WIN - ply) : 0;
    return best;
  };

  const been = new Set(seen);
  let ranked = ordered(pos, legal).map((move) => {
    const next = rules.play(pos, move);
    // The rules say at once if a move ends the game; a shallow search would miss a stalemate.
    const end = rules.outcome(next, rules.moves(next));
    const tie = end ? end.winner === null : been.has(rules.key(next));
    const known = tie ? 0 : end ? (end.winner === rules.turn(pos) ? WIN - 1 : 1 - WIN) : null;
    return { move, next, known, score: 0 };
  });
  for (let depth = 1; depth <= skill.depth; depth++) {
    try {
      let best = -Infinity;
      const scored = ranked.map((r) => {
        // Search a bit below the best, so every move within `slack` of it gets a true score.
        const alpha = best === -Infinity ? -Infinity : best - skill.slack - 1;
        const score = r.known ?? -search(r.next, depth - 1, -Infinity, -alpha, 1);
        if (score > best) best = score;
        return { ...r, score };
      });
      ranked = scored.sort((a, b) => b.score - a.score);
    } catch (e) {
      if (!(e instanceof OutOfTime)) throw e;
      break;
    }
    if (Math.abs(ranked[0]!.score) > SURE) break;
  }

  const best = ranked[0]!.score;
  const slack = best > SURE ? 0 : skill.slack;
  const good = ranked.filter((r) => r.score >= best - slack);
  return good[Math.floor(rng.next() * good.length)]!.move;
}
