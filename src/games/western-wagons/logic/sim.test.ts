import { describe, expect, it } from 'vitest';
import { createRng } from '../../../game/rng';
import { STOPS } from '../content/stops';
import { DIFFICULTIES, PRICES, type Difficulty, type Pace } from './config';
import { EVENTS, resolveEvent } from './events';
import { cross, crossingOptions, dalles, riverDepth } from './river';
import { buy, foodSacksNeeded, priceAt } from './store';
import { TRAIL_MILES } from './route';
import {
  foodPerDay,
  leaveStop,
  newTrip,
  restWornOut,
  travelDay,
  tripStars,
  winter,
  type Trip,
} from './trip';

/** Plays a whole trip with a sensible shopper and the first choice everywhere. */
export function playTrip(d: Difficulty, seed: number, pace: Pace = 'steady'): Trip {
  let t = newTrip(d, seed);
  const p = (id: 'oxen' | 'food' | 'parts' | 'clothes' | 'shot') => priceAt(d, id);
  const want = foodSacksNeeded(d);
  t = buy(t, 'oxen', 3, p('oxen'));
  let sacks = 0;
  while (sacks < want && t.money >= p('food')) {
    t = buy(t, 'food', 1, p('food'));
    sacks++;
  }
  if (PRICES[d].parts) t = buy(t, 'parts', 2, p('parts'));
  if (PRICES[d].clothes) t = buy(t, 'clothes', 4, p('clothes'));
  if (PRICES[d].shot) t = buy(t, 'shot', 2, p('shot'));
  t = { ...t, started: true, pace };
  const rng = createRng(seed);
  for (let guard = 0; guard < 2000 && t.next < STOPS.length; guard++) {
    t = travelDay(t);
    const pd = t.pending;
    if (!pd) continue;
    if (pd.kind === 'arrive') {
      const stop = STOPS[pd.stop]!;
      if (stop.river) {
        const opts = crossingOptions(t, stop.river).filter((o) => o.ok && o.id !== 'wait');
        const o = opts[opts.length - 1]!;
        t = cross(t, o, riverDepth(t, pd.stop, stop.river, 0), rng).trip;
      } else if (stop.kind === 'choice') t = dalles(t, 'barlow', rng).trip;
      else if (stop.prices && stop.kind === 'fort') {
        // Top up food for the rest of the way at fort prices.
        const price = priceAt(d, 'food', stop.prices);
        const need = Math.ceil((((TRAIL_MILES - stop.mile) / 12) * foodPerDay(t)) / 100);
        let have = Math.floor(t.food / 100);
        while (have < need && t.money >= price) {
          t = buy(t, 'food', 1, price);
          have++;
        }
      }
      t = leaveStop(t);
    } else if (pd.kind === 'event') {
      const c = EVENTS[pd.id].choices(t)[0]!;
      t = resolveEvent(t, pd.id, c.id, rng).trip;
      if (c.id === 'hunt') t = { ...t, food: t.food + 80, day: t.day + 1 };
    } else if (pd.kind === 'wornOut') t = restWornOut(t);
    else t = winter(t);
  }
  return t;
}

describe('a whole trip', () => {
  it.each(DIFFICULTIES)('%s: a sensible family reaches Oregon City', (d) => {
    for (let seed = 1; seed <= 20; seed++) {
      const t = playTrip(d, seed);
      expect(t.next).toBe(STOPS.length);
    }
  });

  it('steady pace usually arrives before snow, slow pace arrives later', () => {
    const days = (pace: Pace) =>
      Array.from({ length: 20 }, (_, i) => playTrip('medium', i + 1, pace));
    const steady = days('steady');
    expect(steady.filter((t) => !t.wintered).length).toBeGreaterThanOrEqual(16);
    expect(steady.some((t) => tripStars(t) === 3)).toBe(true);
    const avg = (ts: Trip[]) => ts.reduce((a, t) => a + t.day, 0) / ts.length;
    expect(avg(days('slow'))).toBeGreaterThan(avg(steady) + 20);
  });
});
