import { describe, expect, it } from 'vitest';
import { createRng } from '../../../game/rng';
import { STOPS } from '../content/stops';
import { EVENTS, pickEvent } from './events';
import { animalX, hitTest, huntPlan, huntResult } from './hunt';
import { emptySave, finishTrip, migrateSave, summary, withTrip } from './progress';
import { cross, crossingOptions, riverDepth } from './river';
import { dateText } from './route';
import { buy, questionsFor } from './store';
import { JULY_4, leaveStop, newTrip, travelDay, tripStars } from './trip';

describe('dates', () => {
  it('counts from Jan 1, 1849', () => {
    expect(dateText(0)).toBe('January 1, 1849');
    expect(dateText(120)).toBe('May 1, 1849');
    expect(dateText(JULY_4)).toBe('July 4, 1849');
    expect(dateText(455)).toBe('April 1, 1850');
  });
});

describe('route', () => {
  it('runs east to west, miles rising', () => {
    for (let i = 1; i < STOPS.length; i++) {
      expect(STOPS[i]!.mile).toBeGreaterThan(STOPS[i - 1]!.mile);
      expect(STOPS[i]!.at[0]).toBeLessThan(STOPS[i - 1]!.at[0] + 0.5);
    }
  });
  it('every card cites a source', () => {
    for (const s of STOPS) expect(s.card.sources.length).toBeGreaterThan(0);
  });
});

describe('store', () => {
  it('easy asks only the cost, drawn as adding', () => {
    const q = questionsFor('easy', 3, 4, 40);
    expect(q).toHaveLength(1);
    expect(q[0]).toMatchObject({ answer: 12, family: 'add', fact: '4+4+4' });
  });
  it('medium and hard also ask what is left', () => {
    const q = questionsFor('medium', 3, 9, 150);
    expect(q.map((x) => x.answer)).toEqual([27, 123]);
    expect(q[1]!.fact).toBe('150−27');
  });
  it('buying adds units and takes money; never overspends', () => {
    let t = newTrip('medium', 1);
    t = buy(t, 'oxen', 2, 9);
    expect(t.oxen).toBe(4);
    expect(t.money).toBe(132);
    expect(buy(t, 'food', 100, 4)).toBe(t);
  });
});

describe('travel', () => {
  it('waits at Independence until the family leaves', () => {
    const t = newTrip('easy', 1);
    expect(travelDay(t)).toBe(t);
  });
  it('stops at the next stop, then goes on', () => {
    let t = { ...buy(buy(newTrip('easy', 3), 'oxen', 3, 4), 'food', 5, 2), started: true };
    for (let i = 0; i < 40 && t.pending?.kind !== 'arrive'; i++) {
      t = travelDay(t);
      if (t.pending && t.pending.kind !== 'arrive') t = { ...t, pending: null };
    }
    expect(t.pending).toEqual({ kind: 'arrive', stop: 1 });
    expect(t.mile).toBe(STOPS[1]!.mile);
    t = leaveStop(t);
    expect(t.next).toBe(2);
    expect(t.seen).toContain('kansas');
  });
  it('stars: wintering is one, late is two', () => {
    const t = newTrip('easy', 1);
    expect(tripStars({ ...t, wintered: true })).toBe(1);
    expect(tripStars({ ...t, day: 300 })).toBe(2);
    expect(tripStars({ ...t, day: 260, energy: 80 })).toBe(3);
  });
});

describe('events', () => {
  it('only offers what can happen', () => {
    const t = { ...newTrip('easy', 1), started: true };
    const rng = createRng(1);
    for (let i = 0; i < 50; i++) {
      const id = pickEvent(t, rng);
      expect(id).not.toBeNull();
      expect(EVENTS[id!].when(t)).toBe(true);
    }
  });
  it('a broken wheel uses a spare if there is one', () => {
    const t = { ...newTrip('medium', 1), parts: 1 };
    expect(EVENTS.wheel.choices(t).map((c) => c.id)).toEqual(['spare', 'fix']);
    expect(EVENTS.wheel.resolve(t, 'spare', createRng(1)).trip.parts).toBe(0);
    expect(EVENTS.wheel.choices({ ...t, parts: 0 }).map((c) => c.id)).toEqual(['fix']);
  });
});

describe('rivers', () => {
  const kansas = STOPS[1]!.river!;
  it('easy has two choices', () => {
    expect(crossingOptions(newTrip('easy', 1), kansas).map((o) => o.id)).toEqual(['ford', 'ferry']);
  });
  it('waiting lowers the river', () => {
    const t = newTrip('medium', 5);
    expect(riverDepth(t, 1, kansas, 2)).toBeLessThan(riverDepth(t, 1, kansas, 0));
  });
  it('the ferry is always safe and costs the fare', () => {
    const t = { ...newTrip('medium', 1), food: 500 };
    const ferry = crossingOptions(t, kansas).find((o) => o.id === 'ferry')!;
    for (let s = 0; s < 20; s++) {
      const r = cross(t, ferry, 6, createRng(s));
      expect(r.outcome).toBe('safe');
      expect(r.trip.money).toBe(t.money - 1);
      expect(r.trip.food).toBeGreaterThanOrEqual(500 - 2 * 12);
    }
  });
  it('fording deep water sometimes tips supplies, never anything worse', () => {
    const t = { ...newTrip('medium', 1), food: 500 };
    const ford = crossingOptions(t, kansas)[0]!;
    const outcomes = new Set(
      Array.from({ length: 60 }, (_, s) => cross(t, ford, 5, createRng(s)).outcome),
    );
    expect(outcomes.has('tipped')).toBe(true);
    expect([...outcomes].every((o) => ['safe', 'wet', 'tipped'].includes(o))).toBe(true);
  });
});

describe('hunting', () => {
  it('animals cross the field and can be tapped', () => {
    const plan = huntPlan('plains', 9, 0);
    expect(plan.length).toBeGreaterThan(8);
    const a = plan[0]!;
    const t = a.at + 1500;
    const x = animalX(a, t)!;
    expect(hitTest(plan, t, x, a.y - 30, new Set())?.id).toBe(a.id);
    expect(hitTest(plan, t, x, a.y - 30, new Set([a.id]))?.id).not.toBe(a.id);
  });
  it('hunting again thins the animals', () => {
    expect(huntPlan('plains', 9, 2).length).toBeLessThan(huntPlan('plains', 9, 0).length);
  });
  it('only 100 pounds come back to the wagon', () => {
    const plan = huntPlan('plains', 9, 0);
    const buffalo = plan.find((a) => a.kind === 'buffalo')!;
    const r = huntResult(plan, new Set([buffalo.id]), 1);
    expect(r.pounds).toBe(400);
    expect(r.carried).toBe(100);
  });
});

describe('save', () => {
  it('round-trips and survives junk', () => {
    const t = { ...newTrip('hard', 7), started: true, seen: ['independence', 'kansas'] as const };
    const s = withTrip(emptySave(), { ...t, seen: [...t.seen] });
    expect(migrateSave(JSON.parse(JSON.stringify(s)))).toEqual(s);
    expect(migrateSave(null)).toEqual(emptySave());
    expect(migrateSave({ trip: { difficulty: 'x' }, best: { easy: 9 } }).best.easy).toBe(3);
  });
  it('finishing keeps the best stars', () => {
    const t = { ...newTrip('easy', 1), day: 260, energy: 90 };
    const s = finishTrip(emptySave(), t);
    expect(s.trip).toBeNull();
    expect(summary(s)).toEqual({ stars: 3, maxStars: 9 });
  });
});
