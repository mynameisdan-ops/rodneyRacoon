import { describe, expect, it } from 'vitest';
import type { Level } from '../../../board/config';
import { other, type Side } from '../../../board/rules';
import { createRng } from '../../../game/rng';
import {
  BAR,
  diceOf,
  legalSteps,
  MEN,
  menAt,
  outcomeOf,
  pips,
  pointAt,
  posKey,
  startPos,
  step,
  turns,
  type Pos,
} from './rules';
import { act, newTable, placeOf, replayLog, roll, stepKey, type Table } from './table';
import { BACKGAMMON_SKILL, plan, ROLLS } from './thinker';

/** A position from each side's checkers by distance (25 the bar); the rest are off. */
function pos(a: Record<number, number>, b: Record<number, number>): Pos {
  const pts = new Int8Array(24);
  const bar: [number, number] = [0, 0];
  const off: [number, number] = [MEN, MEN];
  for (const [side, men] of [a, b].entries())
    for (const [d, n] of Object.entries(men)) {
      if (Number(d) === BAR) bar[side as Side] = n;
      else pts[pointAt(side as Side, Number(d))] = side === 0 ? n : -n;
      off[side as Side] -= n;
    }
  return { pts, bar, off };
}
const keys = (p: Pos, side: Side, dice: number[]) => legalSteps(p, side, dice).map(stepKey).sort();

describe('backgammon rules', () => {
  it('sets up 15 a side, 167 pips each', () => {
    const p = startPos();
    expect([pips(p, 0), pips(p, 1)]).toEqual([167, 167]);
    expect([...p.pts].filter((n) => n > 0).reduce((a, b) => a + b)).toBe(MEN);
  });

  it('has the known number of opening plays', () => {
    // Different positions reachable from the start with 3-1, 6-5 and double 1s.
    expect(turns(startPos(), 0, diceOf(3, 1))).toHaveLength(16);
    expect(turns(startPos(), 1, diceOf(3, 1))).toHaveLength(16);
  });

  it('brings a checker in from the bar first, and not onto a held point', () => {
    const p = pos({ 25: 1, 6: 5 }, { 6: 2, 13: 3 });
    // Side 1's six point is side 0's distance 19: a 6 can't come in, a 5 can.
    expect(keys(p, 0, [6, 5])).toEqual(['25.5']);
    expect(keys(p, 0, diceOf(6, 6))).toEqual([]);
  });

  it('hits a lone checker', () => {
    const p = step(pos({ 8: 1 }, { 20: 1 }), 0, { from: 8, to: 5, die: 3 });
    expect(menAt(p, 1, BAR)).toBe(1);
    expect(menAt(p, 0, 5)).toBe(1);
  });

  it('makes you play both dice when you can', () => {
    // 10/4 with the 6 blocks nothing; 10/9 first would strand the 6 on a held point.
    const p = pos({ 10: 1, 2: 2 }, { 22: 2 });
    expect(keys(p, 0, [6, 1])).toEqual(['10.6', '2.1']);
    // Side 1 holds distance 3 (22 for it), so after 10-1=9 the 6 can't be played.
    expect(keys(p, 0, [6, 1])).not.toContain('10.1');
  });

  it('makes you play the bigger die when only one fits', () => {
    // From 14: a 6 lands on 8, a 5 on 9; then nothing fits (3 is held).
    const p = pos({ 14: 1 }, { 22: 2 });
    expect(keys(p, 0, [6, 5])).toEqual(['14.6']);
    expect(turns(p, 0, [6, 5]).map((t) => t.steps.map(stepKey))).toEqual([['14.6']]);
  });

  it('bears off with the exact number, or a bigger one from the farthest point', () => {
    expect(keys(pos({ 5: 1, 3: 1 }, { 1: 1 }), 0, [3])).toEqual(['3.3', '5.3']);
    expect(keys(pos({ 4: 1, 3: 1 }, { 1: 1 }), 0, [6])).toEqual(['4.6']);
    // Not while one is still outside home.
    expect(keys(pos({ 7: 1, 3: 1 }, { 1: 1 }), 0, [3])).toEqual(['7.3']);
  });

  it('ends when all are off, double if the other side has none off', () => {
    expect(outcomeOf(pos({}, { 3: 2 }))).toEqual({ winner: 0, reason: 'home' });
    expect(outcomeOf(pos({ 3: 15 }, {}))).toEqual({ winner: 1, reason: 'gammon' });
    expect(outcomeOf(startPos())).toBeNull();
  });

  it('agrees on what is legal, a step or a whole turn at a time', () => {
    const rng = createRng(9);
    let t = act(newTable(), '31')!;
    for (let i = 0; i < 400 && !t.outcome; i++) {
      if (!t.rolled) {
        t = act(t, roll(t, rng))!;
        const first = new Set<string>();
        const ends = turns(t.pos, t.turn, t.dice);
        for (const w of ends) if (w.steps[0]) first.add(stepKey(w.steps[0]));
        const legal = new Set(t.legal.map(stepKey));
        for (const k of first) expect(legal).toContain(k);
        // Every legal first step leads to one of the whole turns.
        const known = new Set(ends.map((w) => posKey(w.pos)));
        for (const s of t.legal) {
          const rest = [...t.dice];
          rest.splice(rest.indexOf(s.die), 1);
          const after = turns(step(t.pos, t.turn, s), t.turn, rest);
          expect(after.some((w) => known.has(posKey(w.pos)))).toBe(true);
        }
      }
      t = act(t, t.legal.length > 0 ? stepKey(rng.pick(t.legal)) : 'end')!;
    }
  });
});

describe('the table', () => {
  it('gives the first turn to the higher die, and never rolls a tie for it', () => {
    expect(act(newTable(), '52')!.turn).toBe(0);
    expect(act(newTable(), '25')!.turn).toBe(1);
    expect(act(newTable(), '33')).toBeNull();
    for (let seed = 0; seed < 50; seed++) {
      const r = roll(newTable(), createRng(seed));
      expect(r[0]).not.toBe(r[1]);
    }
  });

  it('won’t end a turn with dice to play, or roll twice', () => {
    const t = act(newTable(), '31')!;
    expect(act(t, 'end')).toBeNull();
    expect(act(t, '66')).toBeNull();
    expect(replayLog(['31', '8.3', '6.1', 'end', '64'])!.turn).toBe(1);
    expect(replayLog(['31', '8.2'])).toBeNull();
  });

  it('keeps the drawn checkers in step with the position all game', () => {
    const t = playOut('medium', 'medium', 4);
    for (let i = 0; i <= t.log.length; i += 7) {
      const at = replayLog(t.log.slice(0, i))!;
      for (const side of [0, 1] as const)
        for (let d = 0; d <= BAR; d++) {
          const here = at.men.filter((m) => m.side === side && m.place === placeOf(side, d));
          expect(here.map((m) => m.n).sort((a, b) => a - b)).toEqual(
            Array.from({ length: menAt(at.pos, side, d) }, (_, n) => n),
          );
        }
    }
    expect(t.outcome).not.toBeNull();
  });
});

function playOut(a: Level, b: Level, seed: number): Table {
  const rng = createRng(seed);
  let t = act(newTable(), roll(newTable(), rng))!;
  while (!t.outcome) {
    if (!t.rolled) t = act(t, roll(t, rng))!;
    const skill = BACKGAMMON_SKILL[t.turn === 0 ? a : b];
    for (const s of plan(t.pos, t.turn, t.dice, skill, rng)) t = act(t, stepKey(s))!;
    if (!t.outcome) t = act(t, 'end')!;
  }
  return t;
}

describe('Rodney at backgammon', () => {
  it('counts all 36 rolls', () => expect(ROLLS.reduce((n, r) => n + r.weight, 0)).toBe(36));

  it('makes the five point with a 3-1', () => {
    const steps = plan(startPos(), 0, diceOf(3, 1), BACKGAMMON_SKILL.hard, createRng(1));
    expect(steps.map((s) => s.to)).toEqual([5, 5]);
  });

  it('mostly beats a lower level (the dice have a say)', () => {
    let won = 0;
    for (let seed = 0; seed < 60; seed++) {
      const side = (seed % 2) as Side;
      const t = side === 0 ? playOut('medium', 'easy', seed) : playOut('easy', 'medium', seed);
      if (t.outcome!.winner === side) won++;
      expect(t.outcome!.winner).not.toBe(t.pos.off[side] === MEN ? other(side) : side);
    }
    expect(won).toBeGreaterThan(36);
  });
});
