import type { Level, Skill } from '../../../board/config';
import { fileOf, rankOf } from '../../../board/rules';
import type { Thinker } from '../../../board/search';
import { jumps, KING, moves, sideOf, typeOf, type CheckersPos } from './rules';

export const CHECKERS_SKILL: Record<Level, Skill> = {
  easy: { depth: 1, slack: 40, wild: 0.35 },
  medium: { depth: 3, slack: 15, wild: 0.08 },
  hard: { depth: 9, slack: 3, wild: 0 },
};

const MAN_POINTS = 100;
const KING_POINTS = 150;

function evaluate(p: CheckersPos): number {
  let score = 0;
  const counts = [0, 0];
  const kings: number[][] = [[], []];
  for (let sq = 0; sq < 64; sq++) {
    const code = p.b[sq]!;
    if (code === 0) continue;
    const side = sideOf(code);
    const up = side === 0 ? rankOf(sq) : 7 - rankOf(sq);
    const file = fileOf(sq);
    const middle = file >= 2 && file <= 5 ? 4 : 0;
    let v: number;
    if (typeOf(code) === KING) {
      kings[side]!.push(sq);
      v = KING_POINTS + middle * 2;
    } else {
      // Men at home keep the other side from getting kings.
      v = MAN_POINTS + up * 2 + middle + (up === 0 ? 8 : 0);
    }
    counts[side]!++;
    score += side === 0 ? v : -v;
  }
  const lead = counts[0]! - counts[1]!;
  if (lead !== 0) {
    // Ahead: trade pieces off, and send the kings after what's left.
    const ahead = lead > 0 ? 0 : 1;
    let push = (24 - counts[0]! - counts[1]!) * 3;
    for (const k of kings[ahead]!) {
      let near = 14;
      for (let sq = 0; sq < 64; sq++) {
        const code = p.b[sq]!;
        if (code === 0 || sideOf(code) === ahead) continue;
        near = Math.min(
          near,
          Math.max(Math.abs(fileOf(k) - fileOf(sq)), Math.abs(rankOf(k) - rankOf(sq))),
        );
      }
      push -= near * 2;
    }
    score += ahead === 0 ? push : -push;
  }
  return p.turn === 0 ? score : -score;
}

export const checkersThinker: Thinker<CheckersPos> = {
  tries: moves,
  illegal: () => false,
  noisy: jumps,
  mustTake: true,
  stuckLoses: () => true,
  evaluate,
  promise: (_, m) => m.takes.length,
};
