import {
  fileOf,
  isDark,
  other,
  rankOf,
  type BoardRules,
  type Move,
  type Outcome,
  type Side,
} from '../../../board/rules';

/**
 * Chess, complete: castling, en passant, promotion, checkmate, stalemate, the fifty-move rule and
 * not enough pieces to win. (The same position three times is a tie too: `board/match.ts`.)
 */

export const PAWN = 1;
export const KNIGHT = 2;
export const BISHOP = 3;
export const ROOK = 4;
export const QUEEN = 5;
export const KING = 6;
/** Added to a black piece's code. */
const BLACK = 8;

const KINDS = ['', 'pawn', 'knight', 'bishop', 'rook', 'queen', 'king'] as const;
export type ChessKind = Exclude<(typeof KINDS)[number], ''>;
/** In the order the picker shows them. */
const PROMOTIONS = ['queen', 'rook', 'bishop', 'knight'] as const;

export interface ChessPos {
  /** A piece code per square: 0 empty, 1 to 6 white, 9 to 14 black. */
  b: Int8Array;
  turn: Side;
  /** Castling still allowed: 1 white short, 2 white long, 4 black short, 8 black long. */
  castle: number;
  /** The square a pawn just skipped, if an enemy pawn stands ready to take there; else -1. */
  ep: number;
  /** Half moves since a pawn moved or a piece was taken. */
  quiet: number;
  kings: readonly [number, number];
}

export const typeOf = (code: number): number => code & 7;
export const sideOf = (code: number): Side => (code >> 3) as Side;

const DIAGONAL = [
  [1, 1],
  [1, -1],
  [-1, 1],
  [-1, -1],
] as const;
const STRAIGHT = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
] as const;
const KNIGHT_STEPS = [
  [1, 2],
  [2, 1],
  [-1, 2],
  [-2, 1],
  [1, -2],
  [2, -1],
  [-1, -2],
  [-2, -1],
] as const;

type Steps = readonly (readonly [number, number])[];
const squares = Array.from({ length: 64 }, (_, sq) => sq);

/** Per square, a list per direction of the squares reached by stepping up to `far` times. */
function rays(steps: Steps, far: number): number[][][] {
  return squares.map((sq) =>
    steps
      .map(([df, dr]) => {
        const ray: number[] = [];
        for (let i = 1; i <= far; i++) {
          const f = fileOf(sq) + df * i;
          const r = rankOf(sq) + dr * i;
          if (f < 0 || f > 7 || r < 0 || r > 7) break;
          ray.push(r * 8 + f);
        }
        return ray;
      })
      .filter((ray) => ray.length > 0),
  );
}

const DIAGONAL_RAYS = rays(DIAGONAL, 7);
const STRAIGHT_RAYS = rays(STRAIGHT, 7);
const QUEEN_RAYS = squares.map((sq) => [...DIAGONAL_RAYS[sq]!, ...STRAIGHT_RAYS[sq]!]);
const KNIGHT_RAYS = rays(KNIGHT_STEPS, 1);
const KING_RAYS = rays([...DIAGONAL, ...STRAIGHT], 1);
/** Where a pawn of a side takes. */
const PAWN_TAKES = ([1, -1] as const).map((up) =>
  rays(
    [
      [-1, up],
      [1, up],
    ],
    1,
  ).map((r) => r.flat()),
);
const RAYS = [[], [], KNIGHT_RAYS, DIAGONAL_RAYS, STRAIGHT_RAYS, QUEEN_RAYS, KING_RAYS];

function seesAlong(b: Int8Array, sliders: number[][], by: number, slider: number): boolean {
  for (const ray of sliders) {
    for (const sq of ray) {
      const code = b[sq]!;
      if (code === 0) continue;
      if (code === by + slider || code === by + QUEEN) return true;
      break;
    }
  }
  return false;
}

/** Is `sq` attacked by `side`? */
export function attacked(b: Int8Array, sq: number, side: Side): boolean {
  const by = side * BLACK;
  // A pawn attacks `sq` from where the other side's pawn on `sq` would take.
  for (const from of PAWN_TAKES[other(side)]![sq]!) if (b[from] === by + PAWN) return true;
  for (const ray of KNIGHT_RAYS[sq]!) if (b[ray[0]!] === by + KNIGHT) return true;
  for (const ray of KING_RAYS[sq]!) if (b[ray[0]!] === by + KING) return true;
  return seesAlong(b, STRAIGHT_RAYS[sq]!, by, ROOK) || seesAlong(b, DIAGONAL_RAYS[sq]!, by, BISHOP);
}

export const inCheck = (p: ChessPos): boolean => attacked(p.b, p.kings[p.turn], other(p.turn));

const NONE: readonly number[] = [];

/** Every move by how the pieces go, some of which may leave the king in check. */
export function pseudoMoves(p: ChessPos, takesOnly = false): Move[] {
  const { b, turn } = p;
  const out: Move[] = [];
  const up = turn === 0 ? 8 : -8;
  const homeRank = turn === 0 ? 1 : 6;
  const lastRank = turn === 0 ? 7 : 0;

  const pawnTo = (from: number, to: number, takes: readonly number[]) => {
    if (rankOf(to) === lastRank)
      for (const promo of PROMOTIONS) out.push({ from, path: [to], takes, promo });
    else out.push({ from, path: [to], takes });
  };

  for (let from = 0; from < 64; from++) {
    const code = b[from]!;
    if (code === 0 || sideOf(code) !== turn) continue;
    const type = typeOf(code);

    if (type === PAWN) {
      for (const to of PAWN_TAKES[turn]![from]!) {
        const at = b[to]!;
        if (at !== 0 && sideOf(at) !== turn) pawnTo(from, to, [to]);
        else if (to === p.ep) out.push({ from, path: [to], takes: [to - up] });
      }
      const one = from + up;
      // A quiet pawn move still counts as noisy when it makes a queen.
      if (b[one] === 0 && (!takesOnly || rankOf(one) === lastRank)) {
        pawnTo(from, one, NONE);
        const two = one + up;
        if (rankOf(from) === homeRank && b[two] === 0) out.push({ from, path: [two], takes: NONE });
      }
      continue;
    }

    for (const ray of RAYS[type]![from]!) {
      for (const to of ray) {
        const at = b[to]!;
        if (at === 0) {
          if (!takesOnly) out.push({ from, path: [to], takes: NONE });
          continue;
        }
        if (sideOf(at) !== turn) out.push({ from, path: [to], takes: [to] });
        break;
      }
    }
  }

  if (!takesOnly) castles(p, out);
  return out;
}

function castles(p: ChessPos, out: Move[]): void {
  const { b, turn } = p;
  const king = p.kings[turn];
  const foe = other(turn);
  const short = p.castle & (turn === 0 ? 1 : 4);
  const long = p.castle & (turn === 0 ? 2 : 8);
  if ((!short && !long) || attacked(b, king, foe)) return;
  // The king may not pass through an attacked square; landing on one is checked like any move.
  if (short && !b[king + 1] && !b[king + 2] && !attacked(b, king + 1, foe))
    out.push({
      from: king,
      path: [king + 2],
      takes: NONE,
      also: { from: king + 3, to: king + 1 },
    });
  if (long && !b[king - 1] && !b[king - 2] && !b[king - 3] && !attacked(b, king - 1, foe))
    out.push({
      from: king,
      path: [king - 2],
      takes: NONE,
      also: { from: king - 4, to: king - 1 },
    });
}

/** Castling rights lost when something leaves or lands on a corner or a king's square. */
const RIGHTS = new Uint8Array(64).fill(15);
RIGHTS[0] = 15 & ~2;
RIGHTS[7] = 15 & ~1;
RIGHTS[4] = 15 & ~3;
RIGHTS[56] = 15 & ~8;
RIGHTS[63] = 15 & ~4;
RIGHTS[60] = 15 & ~12;

export function play(p: ChessPos, m: Move): ChessPos {
  const b = p.b.slice();
  const { turn } = p;
  const { from } = m;
  const to = m.path[0]!;
  const code = b[from]!;
  const type = typeOf(code);
  for (const sq of m.takes) b[sq] = 0;
  b[from] = 0;
  b[to] = m.promo ? turn * BLACK + KINDS.indexOf(m.promo as ChessKind) : code;
  if (m.also) {
    b[m.also.to] = b[m.also.from]!;
    b[m.also.from] = 0;
  }
  let ep = -1;
  if (type === PAWN && Math.abs(to - from) === 16) {
    const skipped = (from + to) / 2;
    // Pawns that could take there stand where ours would take from.
    const foePawn = other(turn) * BLACK + PAWN;
    if (PAWN_TAKES[turn]![skipped]!.some((sq) => b[sq] === foePawn)) ep = skipped;
  }
  return {
    b,
    turn: other(turn),
    castle: p.castle & RIGHTS[from]! & RIGHTS[to]!,
    ep,
    quiet: type === PAWN || m.takes.length > 0 ? 0 : p.quiet + 1,
    kings: type !== KING ? p.kings : turn === 0 ? [to, p.kings[1]] : [p.kings[0], to],
  };
}

/** Did the side that just moved leave its king in check? */
export const leavesCheck = (next: ChessPos): boolean =>
  attacked(next.b, next.kings[other(next.turn)], next.turn);

/** Kings alone, or with one knight, or with bishops all on one color: nobody can win. */
function tooFewPieces(b: Int8Array): boolean {
  let knights = 0;
  let lightBishops = 0;
  let darkBishops = 0;
  for (let sq = 0; sq < 64; sq++) {
    const type = typeOf(b[sq]!);
    if (type === 0 || type === KING) continue;
    if (type === KNIGHT) knights++;
    else if (type !== BISHOP) return false;
    else if (isDark(sq)) darkBishops++;
    else lightBishops++;
  }
  if (knights > 0) return knights === 1 && lightBishops + darkBishops === 0;
  return lightBishops === 0 || darkBishops === 0;
}

const BACK_RANK = [ROOK, KNIGHT, BISHOP, QUEEN, KING, BISHOP, KNIGHT, ROOK];

export const chessRules: BoardRules<ChessPos> = {
  start() {
    const b = new Int8Array(64);
    BACK_RANK.forEach((type, f) => {
      b[f] = type;
      b[8 + f] = PAWN;
      b[48 + f] = BLACK + PAWN;
      b[56 + f] = BLACK + type;
    });
    return { b, turn: 0, castle: 15, ep: -1, quiet: 0, kings: [4, 60] };
  },
  turn: (p) => p.turn,
  pieceAt(p, sq) {
    const code = p.b[sq]!;
    return code === 0 ? null : { side: sideOf(code), kind: KINDS[typeOf(code)]! };
  },
  moves: (p) => pseudoMoves(p).filter((m) => !leavesCheck(play(p, m))),
  play,
  key: (p) => `${p.b.join()}/${p.turn}/${p.castle}/${p.ep}`,
  outcome(p, legal): Outcome | null {
    if (legal.length === 0)
      return inCheck(p)
        ? { winner: other(p.turn), reason: 'checkmate' }
        : { winner: null, reason: 'stalemate' };
    if (tooFewPieces(p.b)) return { winner: null, reason: 'material' };
    if (p.quiet >= 100) return { winner: null, reason: 'quiet' };
    return null;
  },
  danger: (p) => (inCheck(p) ? p.kings[p.turn] : null),
};
