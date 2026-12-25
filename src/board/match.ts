import {
  landing,
  moveKey,
  type BoardRules,
  type Move,
  type Outcome,
  type Piece,
  type Side,
} from './rules';

/** A piece on the board; `id` (its starting square) stays the same all game, so it can slide. */
export interface Placed extends Piece {
  id: number;
  sq: number;
}

/** A game so far: everything the screen shows, worked out from its moves. Never changed in place. */
export interface Match<P> {
  /** The moves as saved (`moveKey`). */
  moves: readonly string[];
  pos: P;
  turn: Side;
  legal: readonly Move[];
  last: Move | null;
  /** In id order. */
  pieces: readonly Placed[];
  /** What each side has taken, in order. */
  taken: readonly [readonly Piece[], readonly Piece[]];
  outcome: Outcome | null;
  danger: number | null;
  /** Every position's key so far, for the repetition rule. */
  seen: readonly string[];
}

/** The same position this many times is a tie. */
const REPEATS = 3;

function settle<P>(
  rules: BoardRules<P>,
  pos: P,
  rest: Pick<Match<P>, 'moves' | 'last' | 'pieces' | 'taken' | 'seen'>,
): Match<P> {
  const legal = rules.moves(pos);
  const key = rules.key(pos);
  const seen = [...rest.seen, key];
  const repeated = seen.filter((k) => k === key).length >= REPEATS;
  return {
    ...rest,
    pos,
    seen,
    legal,
    turn: rules.turn(pos),
    danger: rules.danger?.(pos) ?? null,
    outcome:
      rules.outcome(pos, legal) ?? (repeated ? { winner: null, reason: 'repetition' } : null),
  };
}

export function newMatch<P>(rules: BoardRules<P>): Match<P> {
  const pos = rules.start();
  const pieces: Placed[] = [];
  for (let sq = 0; sq < 64; sq++) {
    const piece = rules.pieceAt(pos, sq);
    if (piece) pieces.push({ ...piece, id: sq, sq });
  }
  return settle(rules, pos, { moves: [], last: null, pieces, taken: [[], []], seen: [] });
}

/** The match after a legal move. */
export function advance<P>(rules: BoardRules<P>, match: Match<P>, move: Move): Match<P> {
  const pos = rules.play(match.pos, move);
  const gone = match.pieces.filter((p) => move.takes.includes(p.sq));
  const pieces = match.pieces
    .filter((p) => !move.takes.includes(p.sq))
    .map((p) => {
      const sq =
        p.sq === move.from ? landing(move) : p.sq === move.also?.from ? move.also.to : p.sq;
      // A piece can turn into another kind where it lands.
      return sq === p.sq ? p : { ...p, ...rules.pieceAt(pos, sq)!, sq };
    });
  const taken: [readonly Piece[], readonly Piece[]] = [match.taken[0], match.taken[1]];
  taken[match.turn] = [...taken[match.turn], ...gone.map(({ side, kind }) => ({ side, kind }))];
  return settle(rules, pos, {
    moves: [...match.moves, moveKey(move)],
    last: move,
    pieces,
    taken,
    seen: match.seen,
  });
}

/** Plays saved moves from the start; null if one isn't legal (a damaged save). */
export function replay<P>(rules: BoardRules<P>, moves: readonly string[]): Match<P> | null {
  let match = newMatch(rules);
  for (const key of moves) {
    const move = match.outcome ? undefined : match.legal.find((m) => moveKey(m) === key);
    if (!move) return null;
    match = advance(rules, match, move);
  }
  return match;
}

/** What a tap on `sq` does while the piece on `from` has already stepped through `steps`. */
export type Tap =
  | { kind: 'none' }
  /** Play this move (from the step it has reached). */
  | { kind: 'play'; move: Move }
  /** Step on; more than one way to go from here. */
  | { kind: 'step'; steps: number[] }
  /** The same squares, but the piece can turn into different things. */
  | { kind: 'choose'; moves: Move[] };

/** The moves still open to a picked-up piece. */
export function openMoves(
  legal: readonly Move[],
  from: number,
  steps: readonly number[],
): readonly Move[] {
  return legal.filter((m) => m.from === from && steps.every((s, i) => m.path[i] === s));
}

/** The squares worth lighting up: each next step, and each final landing. */
export function targets(open: readonly Move[], steps: readonly number[]): ReadonlySet<number> {
  return new Set(open.flatMap((m) => [m.path[steps.length]!, landing(m)]));
}

export function tap(
  legal: readonly Move[],
  from: number,
  steps: readonly number[],
  sq: number,
): Tap {
  const open = openMoves(legal, from, steps);
  const next = open.filter((m) => m.path[steps.length] === sq);
  // Tapping the end of a chain of jumps plays the whole chain, if only one chain ends there.
  const ways = next.length > 0 ? next : open.filter((m) => landing(m) === sq);
  if (ways.length === 0) return { kind: 'none' };
  if (ways.length === 1) return { kind: 'play', move: ways[0]! };
  if (next.length === 0) return { kind: 'none' };
  if (next.every((m) => m.promo && m.path.length === steps.length + 1))
    return { kind: 'choose', moves: next };
  return { kind: 'step', steps: [...steps, sq] };
}
