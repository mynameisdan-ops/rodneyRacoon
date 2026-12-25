import { describe, expect, it } from 'vitest';
import { checkersRules } from '../games/checkers/logic/rules';
import { chessRules } from '../games/chess/logic/rules';
import { newMatch, openMoves, replay, tap, targets } from './match';
import type { Move } from './rules';

const sq = (name: string) => 'abcdefgh'.indexOf(name[0]!) + (Number(name[1]) - 1) * 8;
const chain = (...names: string[]): Move => ({
  from: sq(names[0]!),
  path: names.slice(1).map(sq),
  takes: names.slice(1).map(() => 0),
});

describe('replay', () => {
  it('keeps each piece’s id as it moves, castling rook and all', () => {
    const m = replay(chessRules, ['g1f3', 'a7a6', 'g2g3', 'b7b6', 'f1g2', 'c7c6', 'e1g1'])!;
    const where = Object.fromEntries(m.pieces.map((p) => [p.id, p.sq]));
    expect(where[4]).toBe(sq('g1'));
    expect(where[7]).toBe(sq('f1'));
    expect(where[6]).toBe(sq('f3'));
  });

  it('refuses a move that isn’t legal, or one after the end', () => {
    expect(replay(chessRules, ['e2e5'])).toBeNull();
    expect(replay(chessRules, ['f2f3', 'e7e5', 'g2g4', 'd8h4', 'a2a3'])).toBeNull();
    expect(replay(checkersRules, [])!.moves).toEqual([]);
  });
});

describe('tap', () => {
  const { legal } = newMatch(chessRules);
  it('plays a plain move, and ignores a square it can’t reach', () => {
    expect(tap(legal, sq('e2'), [], sq('e4'))).toMatchObject({ kind: 'play' });
    expect(tap(legal, sq('e2'), [], sq('e5'))).toEqual({ kind: 'none' });
    expect([...targets(openMoves(legal, sq('g1'), []), [])].sort()).toEqual([sq('f3'), sq('h3')]);
  });

  it('steps through a fork in a chain, or jumps to an end only one chain reaches', () => {
    const fork = [chain('a1', 'c3', 'e5'), chain('a1', 'c3', 'a5')];
    expect(tap(fork, sq('a1'), [], sq('c3'))).toEqual({ kind: 'step', steps: [sq('c3')] });
    expect(tap(fork, sq('a1'), [], sq('a5'))).toEqual({ kind: 'play', move: fork[1] });
    expect(tap(fork, sq('a1'), [sq('c3')], sq('e5'))).toEqual({ kind: 'play', move: fork[0] });
    const ring = [chain('c3', 'a5', 'c7'), chain('c3', 'e5', 'c7')];
    expect(tap(ring, sq('c3'), [], sq('c7'))).toEqual({ kind: 'none' });
  });

  it('asks what a pawn becomes', () => {
    const promos = ['queen', 'rook'].map((promo) => ({ ...chain('a7', 'a8'), promo }));
    expect(tap(promos, sq('a7'), [], sq('a8'))).toEqual({ kind: 'choose', moves: promos });
  });
});
