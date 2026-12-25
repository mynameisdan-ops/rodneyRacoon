import { other, type Outcome, type Side } from '../../../board/rules';
import type { Rng } from '../../../game/rng';
import {
  BAR,
  diceOf,
  legalSteps,
  OFF,
  outcomeOf,
  pointAt,
  startPos,
  step,
  type Pos,
  type Step,
} from './rules';

/** Where a checker is: a point (0 to 23), or its side's bar or tray. */
export type Place = number | 'bar' | 'off';

/** A checker; `id` stays the same all game, so it can slide. */
export interface Man {
  id: number;
  side: Side;
  place: Place;
  /** Its height in the stack there, from 0. */
  n: number;
}

/** A game so far, worked out from its log. Never changed in place. */
export interface Table {
  /**
   * What has happened, as saved: a roll ("52"), a step ("13.5": from a distance, with a die), or
   * "end" of a turn. The first roll is one die each, and the higher one starts with both.
   */
  log: readonly string[];
  pos: Pos;
  turn: Side;
  /** The dice as they fell this turn; null before the roll. */
  rolled: readonly [number, number] | null;
  /** The dice still to play. */
  dice: readonly number[];
  legal: readonly Step[];
  /** Steps made since the roll: they can be taken back until the turn ends. */
  made: number;
  men: readonly Man[];
  outcome: Outcome | null;
  /** Finished turns, by side. */
  turns: readonly [number, number];
}

export const stepKey = (s: Step): string => `${s.from}.${s.die}`;
export const placeOf = (side: Side, distance: number): Place =>
  distance === BAR ? 'bar' : distance === OFF ? 'off' : pointAt(side, distance);

export function newTable(): Table {
  const pos = startPos();
  const men: Man[] = [];
  pos.pts.forEach((count, place) => {
    for (let n = 0; n < Math.abs(count); n++)
      men.push({ id: men.length, side: count > 0 ? 0 : 1, place, n });
  });
  return {
    log: [],
    pos,
    turn: 0,
    rolled: null,
    dice: [],
    legal: [],
    made: 0,
    men,
    outcome: null,
    turns: [0, 0],
  };
}

function moveMan(men: readonly Man[], side: Side, from: Place, to: Place): Man[] {
  const foe = other(side);
  const height = (s: Side, place: Place) =>
    men.filter((m) => m.side === s && m.place === place).length;
  const top = height(side, from) - 1;
  const landed = height(side, to);
  const bar = height(foe, 'bar');
  return men.map((m) => {
    if (m.side === side && m.place === from && m.n === top) return { ...m, place: to, n: landed };
    // A lone checker there is hit.
    if (m.side === foe && m.place === to && typeof to === 'number')
      return { ...m, place: 'bar', n: bar };
    return m;
  });
}

/** The table after one more thing in the log; null if it isn't allowed. */
export function act(t: Table, action: string): Table | null {
  if (t.outcome) return null;
  const log = [...t.log, action];

  if (action === 'end') {
    if (!t.rolled || t.legal.length > 0) return null;
    const turns: [number, number] = [t.turns[0], t.turns[1]];
    turns[t.turn]++;
    return { ...t, log, turn: other(t.turn), rolled: null, dice: [], made: 0, turns };
  }

  if (/^[1-6][1-6]$/.test(action)) {
    if (t.rolled) return null;
    const a = Number(action[0]);
    const b = Number(action[1]);
    const opening = t.log.length === 0;
    if (opening && a === b) return null;
    const turn = opening ? (a > b ? 0 : 1) : t.turn;
    const dice = diceOf(a, b);
    return { ...t, log, turn, rolled: [a, b], dice, legal: legalSteps(t.pos, turn, dice), made: 0 };
  }

  const s = t.legal.find((x) => stepKey(x) === action);
  if (!s) return null;
  const pos = step(t.pos, t.turn, s);
  const used = t.dice.indexOf(s.die);
  const dice = t.dice.filter((_, i) => i !== used);
  const outcome = outcomeOf(pos);
  return {
    ...t,
    log,
    pos,
    dice,
    legal: outcome ? [] : legalSteps(pos, t.turn, dice),
    made: t.made + 1,
    men: moveMan(t.men, t.turn, placeOf(t.turn, s.from), placeOf(t.turn, s.to)),
    outcome,
  };
}

/** Plays a saved log from the start; null if it can't be followed (a damaged save). */
export function replayLog(log: readonly string[]): Table | null {
  let t: Table | null = newTable();
  for (const action of log) {
    t = act(t, action);
    if (!t) return null;
  }
  return t;
}

/** A fair roll; the first one of a game is never a double, so someone starts. */
export function roll(t: Table, rng: Rng): string {
  for (;;) {
    const a = rng.int(1, 6);
    const b = rng.int(1, 6);
    if (t.log.length > 0 || a !== b) return `${a}${b}`;
  }
}
