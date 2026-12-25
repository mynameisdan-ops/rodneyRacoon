import { describe, expect, it } from 'vitest';
import { checkersBrain } from '../games/checkers/logic/brain';
import { chessBrain } from '../games/chess/logic/brain';
import { fromFen } from '../games/chess/logic/fen';
import { createRng } from '../game/rng';
import type { Brain } from './brain';
import type { Level, Skill } from './config';
import { advance, newMatch } from './match';
import { moveKey } from './rules';
import { think } from './search';

const steady = (skill: Skill, depth = skill.depth): Skill => ({ ...skill, depth, wild: 0 });
const best = (fen: string, depth: number, seed = 1) =>
  moveKey(
    think(chessBrain.rules, chessBrain.mind, fromFen(fen), {
      skill: steady(chessBrain.skill.hard, depth),
      rng: createRng(seed),
    })!,
  );

describe('the computer at chess', () => {
  it('finds a mate in one, and in two', () => {
    expect(best('6k1/5ppp/8/8/8/8/8/K3R3 w - - 0 1', 1)).toBe('e1e8');
    // Two rooks walk the king down: either check now, mate next.
    expect(best('7k/8/R7/1R6/8/8/8/K7 w - - 0 1', 3)).toBe('b5b7');
  });
  it('takes a free queen, and leaves a guarded one', () => {
    expect(best('4k3/8/8/3q4/8/2N5/8/4K3 w - - 0 1', 1)).toBe('c3d5');
    expect(best('4k3/8/2p5/3p4/8/8/3Q4/4K3 w - - 0 1', 1)).not.toBe('d2d5');
  });
  it('never throws a win away by stalemate', () => {
    for (let seed = 0; seed < 20; seed++)
      expect(best('7k/8/6K1/8/8/8/8/5Q2 w - - 0 1', 1, seed)).toBe('f1f8');
  });
  it('stops when time is up, with a legal move', () => {
    let asked = 0;
    const move = think(chessBrain.rules, chessBrain.mind, chessBrain.rules.start(), {
      skill: steady(chessBrain.skill.hard, 30),
      rng: createRng(1),
      late: () => ++asked > 20,
    });
    expect(chessBrain.rules.moves(chessBrain.rules.start()).map(moveKey)).toContain(moveKey(move!));
  });
  it('wins with a queen against a lone king', () => {
    const { rules, mind, skill } = chessBrain;
    let pos = fromFen('8/8/8/4k3/8/8/8/KQ6 w - - 0 1');
    const rng = createRng(3);
    const seen: string[] = [];
    for (let i = 0; i < 80 && !rules.outcome(pos, rules.moves(pos)); i++) {
      seen.push(rules.key(pos));
      pos = rules.play(pos, think(rules, mind, pos, { skill: steady(skill.hard, 3), rng, seen })!);
    }
    expect(rules.outcome(pos, rules.moves(pos))).toEqual({ winner: 0, reason: 'checkmate' });
  });
});

/** Wins for `a` against `b` over a few seeded games, taking turns to start. */
function wins<P>({ rules, mind, skill }: Brain<P>, a: Level, b: Level, games: number): number {
  let won = 0;
  for (let g = 0; g < games; g++) {
    const rng = createRng(g + 1);
    const side = g % 2;
    let m = newMatch(rules);
    while (!m.outcome) {
      const s = skill[m.turn === side ? a : b];
      m = advance(rules, m, think(rules, mind, m.pos, { skill: s, rng, seen: m.seen })!);
    }
    if (m.outcome.winner === side) won++;
  }
  return won;
}

describe('each level plays better than the one below', () => {
  it('chess', () => expect(wins(chessBrain, 'medium', 'easy', 4)).toBeGreaterThanOrEqual(3));
  it('checkers', () => expect(wins(checkersBrain, 'medium', 'easy', 8)).toBeGreaterThan(5));
});
