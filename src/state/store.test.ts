import { beforeEach, describe, expect, it } from 'vitest';
import type { LwhSave } from '../games/long-way-home/save';
import { migrate } from './schema';
import { useSuite } from './store';

const lwh = (id: string) => useSuite.getState().data.games['long-way-home']!.players[id] as LwhSave;

describe('the suite store', () => {
  beforeEach(() => {
    useSuite.setState({
      status: 'ready',
      persist: false,
      data: migrate(undefined),
      activePlayerId: null,
    });
  });

  it('gives a new player a save in every game, and deleting them removes it', () => {
    const id = useSuite.getState().createPlayer({ name: ' Kim ', color: '#123456', age: 6 });
    expect(useSuite.getState().data.players[0]).toMatchObject({ name: 'Kim', age: 6, coins: 0 });
    expect(lwh(id)).toMatchObject({ ratedAge: 6, progress: {} });
    useSuite.getState().deletePlayer(id);
    expect(useSuite.getState().data.players).toEqual([]);
    expect(useSuite.getState().data.games['long-way-home']!.players).toEqual({});
    expect(useSuite.getState().data.facts).toEqual({});
  });

  it('adds earned coins to the shared wallet and logs facts', () => {
    const id = useSuite.getState().createPlayer({ name: 'Kim', color: '#123456', age: 6 });
    expect(useSuite.getState().earn('long-way-home', id, 12)).toBe(12);
    useSuite.getState().logFacts(id, [{ family: 'add', right: true, firstTry: true, ms: 900 }]);
    const { data } = useSuite.getState();
    expect(data.players[0]!.coins).toBe(12);
    expect(data.facts[id]!.families.add).toEqual({ answered: 1, right: 1, firstTry: 1, ms: 900 });
  });

  it('starts one game over, keeping its settings, the coins and the math stats', () => {
    const id = useSuite.getState().createPlayer({ name: 'Kim', color: '#123456', age: 6 });
    const s = useSuite.getState();
    s.updateGameSave('long-way-home', id, {
      ...lwh(id),
      pageSeconds: 90,
      progress: { 1: { bestStars: 3, plays: 1, passes: 1, lastPlayedAt: 1 } },
    });
    s.earn('long-way-home', id, 5);
    s.resetGame('long-way-home', id);
    expect(lwh(id)).toMatchObject({ pageSeconds: 90, progress: {} });
    expect(useSuite.getState().data.players[0]!.coins).toBe(5);
  });
});
