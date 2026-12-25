import type { Level, Skill } from '../../../board/config';
import { fileOf, rankOf } from '../../../board/rules';
import type { Thinker } from '../../../board/search';
import {
  BISHOP,
  inCheck,
  KING,
  KNIGHT,
  leavesCheck,
  PAWN,
  pseudoMoves,
  QUEEN,
  ROOK,
  sideOf,
  typeOf,
  type ChessPos,
} from './rules';

export const CHESS_SKILL: Record<Level, Skill> = {
  easy: { depth: 1, slack: 60, wild: 0.4 },
  medium: { depth: 2, slack: 25, wild: 0.08 },
  hard: { depth: 5, slack: 8, wild: 0 },
};

/** Points by piece code (pawn 1 ... king 6). */
const VALUE = [0, 100, 320, 330, 500, 900, 0];
const PROMO: Record<string, number> = { queen: 800, rook: 400, bishop: 230, knight: 220 };

/** 0 on the edge, 3 in the middle four. */
const CENTER = Array.from({ length: 64 }, (_, sq) =>
  Math.min(fileOf(sq), 7 - fileOf(sq), rankOf(sq), 7 - rankOf(sq)),
);

/** Where a piece likes to stand; `up` is how far it has come from its own back row. */
function placeBonus(type: number, sq: number, up: number, late: boolean): number {
  const file = fileOf(sq);
  switch (type) {
    case PAWN:
      if (late) return up * up * 3;
      // Middle pawns first; the ones in front of a castled king stay home.
      return up * 3 + (file === 3 || file === 4 ? Math.min(up, 4) * 8 : 0);
    case KNIGHT:
      return CENTER[sq]! * 12 - 20;
    case BISHOP:
      return CENTER[sq]! * 6 - (up === 0 ? 12 : 0);
    case ROOK:
      return up === 6 ? 20 : file === 3 || file === 4 ? 6 : 0;
    case QUEEN:
      return CENTER[sq]! * 2;
    case KING:
      if (late) return CENTER[sq]! * 12;
      return up > 0 ? -25 * up : file === 6 || file === 2 || file === 1 ? 30 : 0;
    default:
      return 0;
  }
}

/** Big pieces left, both sides, below which kings should come out. */
const LATE = 2600;

function evaluate(p: ChessPos): number {
  let big = 0;
  const material = [0, 0];
  for (let sq = 0; sq < 64; sq++) {
    const code = p.b[sq]!;
    if (code === 0) continue;
    const v = VALUE[typeOf(code)]!;
    material[sideOf(code)]! += v;
    if (v > 100) big += v;
  }
  const late = big < LATE;
  let score = material[0]! - material[1]!;
  for (let sq = 0; sq < 64; sq++) {
    const code = p.b[sq]!;
    if (code === 0) continue;
    const rank = rankOf(sq);
    if (sideOf(code) === 0) score += placeBonus(typeOf(code), sq, rank, late);
    else score -= placeBonus(typeOf(code), sq, 7 - rank, late);
  }
  // A lone king: drive it to the edge and bring ours close, or the win never comes.
  if (material[0] === 0 || material[1] === 0) {
    const winner = material[0]! > 0 ? 0 : 1;
    const [a, b] = p.kings;
    const apart = Math.abs(fileOf(a) - fileOf(b)) + Math.abs(rankOf(a) - rankOf(b));
    const push = (3 - CENTER[p.kings[1 - winner]!]!) * 30 + (14 - apart) * 8;
    score += winner === 0 ? push : -push;
  }
  return p.turn === 0 ? score : -score;
}

export const chessThinker: Thinker<ChessPos> = {
  tries: (p) => pseudoMoves(p),
  illegal: leavesCheck,
  noisy: (p) => pseudoMoves(p, true),
  mustTake: false,
  stuckLoses: inCheck,
  evaluate,
  promise(p, m) {
    // Take the biggest piece with the smallest one first.
    const taken = m.takes.length > 0 ? VALUE[typeOf(p.b[m.takes[0]!]!)]! * 10 : 0;
    const mover = taken > 0 ? VALUE[typeOf(p.b[m.from]!)]! : 0;
    const quiet = CENTER[m.path[0]!]! - CENTER[m.from]!;
    return taken - mover + (m.promo ? PROMO[m.promo]! * 5 : 0) + quiet;
  },
};
