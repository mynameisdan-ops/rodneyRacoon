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
 * American checkers: men step and jump forward, a jump must be taken and a chain of jumps
 * finished, and a man that reaches the far row becomes a king and stops. No moves left loses.
 */

export const MAN = 1;
export const KING = 2;
/** Added to the second side's codes. */
const SECOND = 8;

/** Half moves with no jump and no man moving before it's a tie (40 moves each). */
const QUIET_LIMIT = 80;

export interface CheckersPos {
  /** A piece code per square: 0 empty, 1 and 2 the first side's man and king, 9 and 10 the second's. */
  b: Int8Array;
  turn: Side;
  /** Half moves since a jump or a man's move. */
  quiet: number;
}

export const typeOf = (code: number): number => code & 7;
export const sideOf = (code: number): Side => (code >> 3) as Side;
export const kingRow = (side: Side): number => (side === 0 ? 7 : 0);

interface Way {
  /** One step diagonally, and the square beyond it (-1 when off the board). */
  next: number;
  beyond: number;
}

const at = (f: number, r: number): number => (f < 0 || f > 7 || r < 0 || r > 7 ? -1 : r * 8 + f);

function ways(up: 1 | -1): Way[][] {
  return Array.from({ length: 64 }, (_, sq) =>
    [-1, 1]
      .map((df) => ({
        next: at(fileOf(sq) + df, rankOf(sq) + up),
        beyond: at(fileOf(sq) + df * 2, rankOf(sq) + up * 2),
      }))
      .filter((w) => w.next >= 0),
  );
}

const UP = ways(1);
const DOWN = ways(-1);
const BOTH = UP.map((w, sq) => [...w, ...DOWN[sq]!]);

/** The ways a piece on a square goes. */
const waysOf = (code: number): Way[][] =>
  typeOf(code) === KING ? BOTH : sideOf(code) === 0 ? UP : DOWN;

function jumpsFrom(b: Int8Array, from: number, out: Move[]): void {
  const code = b[from]!;
  const dirs = waysOf(code);
  const side = sideOf(code);
  const path: number[] = [];
  const takes: number[] = [];
  const search = (sq: number) => {
    let further = false;
    for (const { next, beyond } of dirs[sq]!) {
      const over = b[next]!;
      if (beyond < 0 || over === 0 || sideOf(over) === side || takes.includes(next)) continue;
      // The jumper has left its own square, so it may land there again.
      if (b[beyond] !== 0 && beyond !== from) continue;
      further = true;
      path.push(beyond);
      takes.push(next);
      search(beyond);
      path.pop();
      takes.pop();
    }
    if (!further && path.length > 0) out.push({ from, path: [...path], takes: [...takes] });
  };
  search(from);
}

export function jumps(p: CheckersPos): Move[] {
  const out: Move[] = [];
  for (let sq = 0; sq < 64; sq++) {
    const code = p.b[sq]!;
    if (code !== 0 && sideOf(code) === p.turn) jumpsFrom(p.b, sq, out);
  }
  return out;
}

const NONE: readonly number[] = [];

function steps(p: CheckersPos): Move[] {
  const out: Move[] = [];
  for (let from = 0; from < 64; from++) {
    const code = p.b[from]!;
    if (code === 0 || sideOf(code) !== p.turn) continue;
    for (const { next } of waysOf(code)[from]!)
      if (p.b[next] === 0) out.push({ from, path: [next], takes: NONE });
  }
  return out;
}

export function moves(p: CheckersPos): Move[] {
  const must = jumps(p);
  return must.length > 0 ? must : steps(p);
}

export function play(p: CheckersPos, m: Move): CheckersPos {
  const b = p.b.slice();
  const code = b[m.from]!;
  const to = m.path[m.path.length - 1]!;
  const isMan = typeOf(code) === MAN;
  b[m.from] = 0;
  for (const sq of m.takes) b[sq] = 0;
  b[to] = isMan && rankOf(to) === kingRow(p.turn) ? code - MAN + KING : code;
  return { b, turn: other(p.turn), quiet: isMan || m.takes.length > 0 ? 0 : p.quiet + 1 };
}

export const checkersRules: BoardRules<CheckersPos> = {
  start() {
    const b = new Int8Array(64);
    for (let sq = 0; sq < 64; sq++) {
      if (!isDark(sq)) continue;
      if (rankOf(sq) < 3) b[sq] = MAN;
      else if (rankOf(sq) > 4) b[sq] = SECOND + MAN;
    }
    return { b, turn: 0, quiet: 0 };
  },
  turn: (p) => p.turn,
  pieceAt(p, sq) {
    const code = p.b[sq]!;
    return code === 0 ? null : { side: sideOf(code), kind: typeOf(code) === KING ? 'king' : 'man' };
  },
  moves,
  play,
  key: (p) => `${p.b.join()}/${p.turn}`,
  outcome(p, legal): Outcome | null {
    if (legal.length === 0) {
      const any = p.b.some((code) => code !== 0 && sideOf(code) === p.turn);
      return { winner: other(p.turn), reason: any ? 'stuck' : 'captured' };
    }
    if (p.quiet >= QUIET_LIMIT) return { winner: null, reason: 'quiet' };
    return null;
  },
};
