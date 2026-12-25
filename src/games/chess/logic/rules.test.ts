import { describe, expect, it } from 'vitest';
import { replay } from '../../../board/match';
import { perft } from '../../../board/perft';
import { moveKey } from '../../../board/rules';
import { fromFen } from './fen';
import { chessRules as rules } from './rules';

const outcomeOf = (fen: string) => {
  const p = fromFen(fen);
  return rules.outcome(p, rules.moves(p));
};
const keysOf = (fen: string) => rules.moves(fromFen(fen)).map(moveKey);

describe('chess move generation (published perft counts)', () => {
  const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  it('starts from the usual position', () => expect(rules.start()).toEqual(fromFen(START)));

  it.each([
    ['the start', START, [20, 400, 8902]],
    [
      'castling, pins and en passant',
      'r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1',
      [48, 2039, 97862],
    ],
    ['a bare endgame', '8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1', [14, 191, 2812, 43238]],
    [
      'promotions',
      'r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq - 0 1',
      [6, 264, 9467],
    ],
    [
      'a discovered mess',
      'rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ - 1 8',
      [44, 1486, 62379],
    ],
  ])('%s', (_, fen, counts) => {
    const pos = fromFen(fen);
    expect(counts.map((__, i) => perft(rules, pos, i + 1))).toEqual(counts);
  });
});

describe('chess special moves', () => {
  it('castles only when the king is safe all the way', () => {
    expect(keysOf('4k3/8/8/8/8/8/8/R3K2R w KQ - 0 1')).toEqual(
      expect.arrayContaining(['e1g1', 'e1c1']),
    );
    // A rook on f8 watches f1; one on b8 watches only the rook's path, which is fine.
    expect(keysOf('1r2kr2/8/8/8/8/8/8/R3K2R w KQ - 0 1')).not.toContain('e1g1');
    expect(keysOf('1r2kr2/8/8/8/8/8/8/R3K2R w KQ - 0 1')).toContain('e1c1');
    // Not out of check.
    expect(keysOf('4kr2/4r3/8/8/8/8/8/R3K2R w KQ - 0 1')).not.toContain('e1c1');
  });

  it('loses castling when a rook is taken at home', () => {
    const p = fromFen('4k3/8/8/8/8/8/6b1/R3K2R b KQ - 0 1');
    const take = rules.moves(p).find((m) => moveKey(m) === 'g2h1')!;
    expect(rules.play(p, take).castle).toBe(2);
  });

  it('takes en passant only right away', () => {
    const now = replay(rules, ['e2e4', 'a7a6', 'e4e5', 'd7d5'])!;
    expect(now.legal.map(moveKey)).toContain('e5d6');
    const after = replay(rules, ['e2e4', 'a7a6', 'e4e5', 'd7d5', 'e5d6'])!;
    expect(after.taken[0]).toEqual([{ side: 1, kind: 'pawn' }]);
    const later = replay(rules, ['e2e4', 'a7a6', 'e4e5', 'd7d5', 'h2h3', 'h7h6'])!;
    expect(later.legal.map(moveKey)).not.toContain('e5d6');
  });

  it('offers four pieces on the last row', () => {
    const p = fromFen('8/P6k/8/8/8/8/8/K7 w - - 0 1');
    const m = rules.moves(p).find((x) => moveKey(x) === 'a7a8=knight')!;
    expect(rules.pieceAt(rules.play(p, m), 56)).toEqual({ side: 0, kind: 'knight' });
    expect(rules.moves(p).filter((x) => x.promo)).toHaveLength(4);
  });
});

describe('how chess ends', () => {
  it('checkmate', () => {
    const m = replay(rules, ['f2f3', 'e7e5', 'g2g4', 'd8h4'])!;
    expect(m.outcome).toEqual({ winner: 1, reason: 'checkmate' });
    expect(m.danger).toBe(4);
  });
  it('stalemate', () =>
    expect(outcomeOf('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1')).toEqual({
      winner: null,
      reason: 'stalemate',
    }));
  it('too few pieces to win', () => {
    const few = { winner: null, reason: 'material' };
    expect(outcomeOf('k7/8/8/8/8/8/8/K7 w - - 0 1')).toEqual(few);
    expect(outcomeOf('k7/8/8/8/8/8/8/KN6 w - - 0 1')).toEqual(few);
    expect(outcomeOf('kb6/8/8/8/8/8/8/B1K5 w - - 0 1')).toEqual(few);
    // One bishop on each color, two knights, or a pawn can still win.
    expect(outcomeOf('kb6/8/8/8/8/8/8/1BK5 w - - 0 1')).toBeNull();
    expect(outcomeOf('k7/8/8/8/8/8/8/KNN5 w - - 0 1')).toBeNull();
    expect(outcomeOf('k7/8/8/8/8/8/P7/K7 w - - 0 1')).toBeNull();
  });
  it('fifty quiet moves each', () =>
    expect(outcomeOf('k7/8/8/8/8/8/8/KR6 w - - 100 90')?.reason).toBe('quiet'));
  it('the same position three times', () => {
    const shuffle = ['g1f3', 'g8f6', 'f3g1', 'f6g8'];
    expect(replay(rules, shuffle)!.outcome).toBeNull();
    expect(replay(rules, [...shuffle, ...shuffle])!.outcome).toEqual({
      winner: null,
      reason: 'repetition',
    });
  });
});
