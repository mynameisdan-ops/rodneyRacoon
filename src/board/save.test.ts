import { describe, expect, it } from 'vitest';
import { BOARD } from './config';
import { afterMove, emptySave, gameCoins, migrateSave, summary, type BoardSave } from './save';

const save: BoardSave = {
  friendGames: 3,
  rodney: {
    easy: { won: 2, lost: 1, tied: 0 },
    medium: { won: 0, lost: 4, tied: 1 },
    hard: { won: 0, lost: 0, tied: 0 },
  },
  side: 1,
  current: { moves: ['e2e4'], foe: { level: 'medium', side: 1 } },
};
const long = Array.from({ length: 40 }, () => 'x');
const end = (winner: 0 | 1 | null, moves = long) => ({ moves, outcome: { winner, reason: 'x' } });

describe('board game saves', () => {
  it('keeps a good save', () => expect(migrateSave(save)).toEqual(save));

  it('cleans up a damaged one', () => {
    expect(migrateSave(null)).toEqual(emptySave());
    expect(migrateSave({ friendGames: -2, current: { moves: ['e2e4', 7] } })).toEqual(emptySave());
    expect(migrateSave({ rodney: { easy: 5 }, side: 4, current: { moves: [] } })).toEqual(
      emptySave(),
    );
    // A game against a level that doesn't exist can't go on.
    const odd = { moves: ['e2e4'], foe: { level: 'genius', side: 0 } };
    expect(migrateSave({ ...save, current: odd })).toEqual({ ...save, current: null });
  });

  it('keeps the game after a move, and counts it at the end', () => {
    const foe = { level: 'hard', side: 0 } as const;
    expect(afterMove(save, foe, { moves: ['a'], outcome: null }).current).toEqual({
      moves: ['a'],
      foe,
    });
    // Taken all the way back: nothing to pick up.
    expect(afterMove(save, foe, { moves: [], outcome: null }).current).toBeNull();
    expect(afterMove(save, foe, end(0))).toMatchObject({
      current: null,
      rodney: { hard: { won: 1, lost: 0, tied: 0 }, easy: save.rodney.easy },
    });
    expect(afterMove(save, foe, end(1)).rodney.hard.lost).toBe(1);
    expect(afterMove(save, foe, end(null)).rodney.hard.tied).toBe(1);
    expect(afterMove(save, null, end(1))).toMatchObject({ friendGames: 4, current: null });
  });

  it('gives a star for each level beaten', () =>
    expect(summary(save)).toEqual({ stars: 1, maxStars: 3 }));

  it('pays for playing Rodney, more for winning, nothing for a friend or a quick loss', () => {
    const foe = { level: 'easy', side: 0 } as const;
    const { played, won } = BOARD.coins;
    expect(gameCoins(foe, end(0))).toBe(won.easy + played);
    expect(gameCoins(foe, end(1))).toBe(played);
    expect(gameCoins(foe, end(1, ['a', 'b', 'c', 'd']))).toBe(0);
    expect(gameCoins(null, end(0))).toBe(0);
  });
});
