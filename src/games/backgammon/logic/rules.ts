import { other, type Outcome, type Side } from '../../../board/rules';

/**
 * Backgammon without the doubling cube: hits, the bar, bearing off, doubles played four times,
 * and as many of the dice as can be played must be (the bigger one, if only one can).
 *
 * The 24 points are numbered 0 to 23 as side 0 counts them, home at 0 to 5. Side 0 moves down and
 * side 1 up. Each side also counts by *distance*: how far a checker has to go, 1 to 24, with 25
 * for the bar and 0 for off the board.
 */

export const BAR = 25;
export const OFF = 0;
export const MEN = 15;

export interface Pos {
  /** Checkers per point: above zero side 0's, below zero side 1's. */
  pts: Int8Array;
  bar: readonly [number, number];
  off: readonly [number, number];
}

/** One checker moved by one die, in its side's distances. */
export interface Step {
  from: number;
  to: number;
  die: number;
}

/** The point at a side's distance (1 to 24). */
export const pointAt = (side: Side, distance: number): number =>
  side === 0 ? distance - 1 : 24 - distance;

/** How many of a side's checkers stand at a distance. */
export function menAt(p: Pos, side: Side, distance: number): number {
  if (distance === BAR) return p.bar[side];
  if (distance === OFF) return p.off[side];
  const n = p.pts[pointAt(side, distance)]!;
  return Math.max(0, side === 0 ? n : -n);
}

export function startPos(): Pos {
  const pts = new Int8Array(24);
  for (const [distance, n] of [
    [24, 2],
    [13, 5],
    [8, 3],
    [6, 5],
  ] as const) {
    pts[pointAt(0, distance)] = n;
    pts[pointAt(1, distance)] = -n;
  }
  return { pts, bar: [0, 0], off: [0, 0] };
}

/** The farthest checker a side has, by distance. */
export function farthest(p: Pos, side: Side): number {
  for (let d = BAR; d > 0; d--) if (menAt(p, side, d) > 0) return d;
  return 0;
}

/** Every step a side can make with one die, whatever the other die could do. */
export function stepsWith(p: Pos, side: Side, die: number): Step[] {
  const foe = other(side);
  const far = farthest(p, side);
  const out: Step[] = [];
  // Checkers on the bar come in first.
  for (let from = far; from > (far === BAR ? BAR - 1 : 0); from--) {
    if (menAt(p, side, from) === 0) continue;
    const to = from - die;
    if (to > 0) {
      if (menAt(p, foe, BAR - to) < 2) out.push({ from, to, die });
    } else if (far <= 6 && (to === 0 || from === far)) {
      // Off with the exact number, or with a bigger one from the farthest point.
      out.push({ from, to: OFF, die });
    }
  }
  return out;
}

export function step(p: Pos, side: Side, { from, to }: Step): Pos {
  const pts = p.pts.slice();
  const bar: [number, number] = [p.bar[0], p.bar[1]];
  const off: [number, number] = [p.off[0], p.off[1]];
  const one = side === 0 ? 1 : -1;
  if (from === BAR) bar[side]--;
  else pts[pointAt(side, from)]! -= one;
  if (to === OFF) off[side]++;
  else {
    const i = pointAt(side, to);
    if (pts[i] === -one) {
      pts[i] = 0;
      bar[other(side)]++;
    }
    pts[i]! += one;
  }
  return { pts, bar, off };
}

const without = (dice: readonly number[], die: number): number[] => {
  const i = dice.indexOf(die);
  return dice.filter((_, j) => j !== i);
};

/** The most dice that can be played from here. */
function mostDice(p: Pos, side: Side, dice: readonly number[]): number {
  let best = 0;
  for (const die of new Set(dice)) {
    const rest = without(dice, die);
    for (const s of stepsWith(p, side, die)) {
      best = Math.max(best, 1 + (rest.length > 0 ? mostDice(step(p, side, s), side, rest) : 0));
      if (best === dice.length) return best;
    }
  }
  return best;
}

/** The steps the rules allow next: the ones that still let the most dice be played. */
export function legalSteps(p: Pos, side: Side, dice: readonly number[]): Step[] {
  const most = mostDice(p, side, dice);
  if (most === 0) return [];
  const out: Step[] = [];
  for (const die of [...new Set(dice)].sort((a, b) => b - a)) {
    const rest = without(dice, die);
    for (const s of stepsWith(p, side, die))
      if (1 + mostDice(step(p, side, s), side, rest) === most) out.push(s);
    // Two different dice and only one can be played: it must be the bigger if it can.
    if (most === 1 && dice.length === 2 && out.length > 0) break;
  }
  return out;
}

export const posKey = (p: Pos): string => `${p.pts.join()}/${p.bar[0]}/${p.bar[1]}`;

export const diceOf = (a: number, b: number): number[] => (a === b ? [a, a, a, a] : [a, b]);

/** Every way to play a whole roll, one per position it can lead to. */
export function turns(
  start: Pos,
  side: Side,
  dice: readonly number[],
): { steps: Step[]; pos: Pos }[] {
  let level = [{ steps: [] as Step[], pos: start, dice }];
  for (;;) {
    const next = new Map<string, (typeof level)[number]>();
    for (const t of level)
      for (const die of new Set(t.dice))
        for (const s of stepsWith(t.pos, side, die)) {
          const pos = step(t.pos, side, s);
          const rest = without(t.dice, die);
          const key = `${posKey(pos)}/${rest.join()}`;
          if (!next.has(key)) next.set(key, { steps: [...t.steps, s], pos, dice: rest });
        }
    if (next.size === 0) break;
    level = [...next.values()];
  }
  if (dice.length === 2 && level[0]!.steps.length === 1) {
    const big = Math.max(...level.map((t) => t.steps[0]!.die));
    level = level.filter((t) => t.steps[0]!.die === big);
  }
  return level;
}

/** Won once all are off; a gammon if the other side hasn't got one off. */
export function outcomeOf(p: Pos): Outcome | null {
  for (const side of [0, 1] as const)
    if (p.off[side] === MEN)
      return { winner: side, reason: p.off[other(side)] === 0 ? 'gammon' : 'home' };
  return null;
}

/** The pips a side still has to go. */
export function pips(p: Pos, side: Side): number {
  let n = 0;
  for (let d = 1; d <= BAR; d++) n += d * menAt(p, side, d);
  return n;
}
