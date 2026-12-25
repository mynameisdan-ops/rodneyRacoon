import { describe, expect, it } from 'vitest';
import { emptySave, migrateSave } from './save';

describe('board game saves', () => {
  it('keeps a good save', () => {
    const save = { friendGames: 3, current: { moves: ['e2e4'] } };
    expect(migrateSave(save)).toEqual(save);
  });

  it('cleans up a damaged one', () => {
    expect(migrateSave(null)).toEqual(emptySave());
    expect(migrateSave({ friendGames: -2, current: { moves: ['e2e4', 7] } })).toEqual(emptySave());
    expect(migrateSave({ friendGames: 'x', current: { moves: [] } })).toEqual(emptySave());
  });
});
