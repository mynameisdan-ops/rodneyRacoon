import { describe, expect, it } from 'vitest';
import { newMatch } from '../../../board/match';
import { perft } from '../../../board/perft';
import { moveKey, type Side } from '../../../board/rules';
import { checkersRules as rules, type CheckersPos } from './rules';

/** `{ a1: 'r' }`: r/w for a man, R/W for a king; red (r) is the first side. */
function board(pieces: Record<string, 'r' | 'R' | 'w' | 'W'>, turn: Side = 0): CheckersPos {
  const b = new Int8Array(64);
  for (const [name, c] of Object.entries(pieces)) {
    const sq = 'abcdefgh'.indexOf(name[0]!) + (Number(name[1]) - 1) * 8;
    b[sq] = { r: 1, R: 2, w: 9, W: 10 }[c];
  }
  return { b, turn, quiet: 0 };
}
const keys = (p: CheckersPos) => rules.moves(p).map(moveKey).sort();
const playKey = (p: CheckersPos, key: string) =>
  rules.play(
    p,
    rules.moves(p).find((m) => moveKey(m) === key)!,
  );

describe('checkers', () => {
  it('matches the published perft counts', () => {
    const counts = [7, 49, 302, 1469, 7361, 36768];
    expect(counts.map((_, i) => perft(rules, rules.start(), i + 1))).toEqual(counts);
  });

  it('must jump when it can', () => {
    expect(keys(board({ c3: 'r', d4: 'w', g3: 'r' }))).toEqual(['c3e5']);
  });

  it('must finish a chain, and takes every piece on the way', () => {
    const p = board({ a1: 'r', b2: 'w', d4: 'w', h8: 'w' });
    expect(keys(p)).toEqual(['a1c3e5']);
    const next = playKey(p, 'a1c3e5');
    expect([...next.b].filter((c) => c !== 0)).toEqual([1, 9]);
  });

  it('lets only kings go backward', () => {
    expect(keys(board({ d4: 'r', h8: 'w' }))).toEqual(['d4c5', 'd4e5']);
    expect(keys(board({ d4: 'R', h8: 'w' }))).toEqual(['d4c3', 'd4c5', 'd4e3', 'd4e5']);
    expect(keys(board({ e5: 'r', d4: 'w' }))).toEqual(['e5d6', 'e5f6']);
  });

  it('crowns a man on the far row and ends its move there', () => {
    const p = board({ a5: 'r', b6: 'w', e7: 'w' });
    const next = playKey(p, 'a5c7');
    expect(rules.turn(next)).toBe(1);
    // c7 is not the far row yet; from c7 it would jump on only if it could.
    expect(rules.pieceAt(next, 50)?.kind).toBe('man');
    // Landing on d8 next to e7, a king could jump on, but a new king stops.
    const crown = board({ b6: 'r', c7: 'w', e7: 'w' });
    expect(keys(crown)).toEqual(['b6d8']);
    expect(rules.pieceAt(playKey(crown, 'b6d8'), 59)?.kind).toBe('king');
  });

  it('lets a king jump in a ring back to where it started', () => {
    const p = board({ c3: 'R', d4: 'w', d6: 'w', b6: 'w', b4: 'w' });
    expect(keys(p)).toEqual(['c3a5c7e5c3', 'c3e5c7a5c3']);
    const next = playKey(p, 'c3a5c7e5c3');
    expect(rules.pieceAt(next, 18)).toEqual({ side: 0, kind: 'king' });
    expect(rules.outcome(next, rules.moves(next))).toEqual({ winner: 0, reason: 'captured' });
  });

  it('is lost with no way to move', () => {
    const p = board({ a7: 'w', b8: 'w', a1: 'R', b6: 'R', c5: 'R' }, 1);
    // b8 is blocked by nothing on c7, so it can still go.
    expect(rules.outcome(p, rules.moves(p))).toBeNull();
    const stuck = board({ a3: 'w', b2: 'r', c1: 'r' }, 1);
    expect(rules.outcome(stuck, rules.moves(stuck))).toEqual({ winner: 0, reason: 'stuck' });
  });

  it('is a tie after 40 quiet moves each', () => {
    const p = { ...board({ a1: 'R', h8: 'W' }), quiet: 80 };
    expect(rules.outcome(p, rules.moves(p))?.reason).toBe('quiet');
  });

  it('starts with 12 men a side', () => expect(newMatch(rules).pieces).toHaveLength(24));
});
