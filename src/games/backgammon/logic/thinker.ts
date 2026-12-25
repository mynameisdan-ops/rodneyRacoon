import type { Answer } from '../../../board/brain';
import type { Level } from '../../../board/config';
import { other, type Side } from '../../../board/rules';
import { createRng, randomSeed, type Rng } from '../../../game/rng';
import { BAR, diceOf, farthest, menAt, outcomeOf, pips, turns, type Pos, type Step } from './rules';
import { replayLog, stepKey } from './table';

export interface BackgammonSkill {
  /** How often he plays any old move, 0 to 1. */
  wild: number;
  /** He picks any play this close to the best, in pips. */
  slack: number;
  /** For this many of his best plays, he also weighs every answer to every roll (0 = none). */
  careful: number;
}

export const BACKGAMMON_SKILL: Record<Level, BackgammonSkill> = {
  easy: { wild: 0.5, slack: 12, careful: 0 },
  medium: { wild: 0.12, slack: 3, careful: 0 },
  hard: { wild: 0, slack: 0.3, careful: 5 },
};

/** Rolls out of 36 that hit from this far away, with nothing in the way. */
const HITS = [0, 11, 12, 14, 15, 15, 17, 6, 6, 5, 3, 2, 3, 0, 0, 1, 1, 0, 1, 0, 1, 0, 0, 0, 1];
/** Every roll and how many of the 36 it is. */
export const ROLLS: readonly { dice: number[]; weight: number }[] = [1, 2, 3, 4, 5, 6].flatMap(
  (a) =>
    [1, 2, 3, 4, 5, 6]
      .filter((b) => b >= a)
      .map((b) => ({ dice: diceOf(a, b), weight: a === b ? 1 : 2 })),
);

/** How good a position is for `side`, just after its turn, in pips. */
export function evaluate(p: Pos, side: Side): number {
  const end = outcomeOf(p);
  if (end) return (end.winner === side ? 1 : -1) * (end.reason === 'gammon' ? 300 : 200);
  const foe = other(side);
  let score = pips(p, foe) - pips(p, side) + (p.off[side] - p.off[foe]) * 2;
  // Past each other, it's only a race.
  if (farthest(p, side) + farthest(p, foe) < BAR) return score;
  score += shape(p, side) - shape(p, foe);
  score -= danger(p, side);
  return score;
}

/** Points held (home ones most), a run of them in a row, and checkers not piled too high. */
function shape(p: Pos, side: Side): number {
  let score = 0;
  let run = 0;
  let home = 0;
  for (let d = 1; d <= 24; d++) {
    const n = menAt(p, side, d);
    if (n >= 2) {
      run++;
      if (d <= 6) {
        home++;
        score += d >= 4 ? 7 : 3;
      } else if (d <= 11) score += 3;
      else if (d >= 19) score += d <= 21 ? 6 : 2;
      if (run >= 3) score += run * 1.5;
    } else run = 0;
    if (n > 3) score -= (n - 3) * 1.5;
  }
  // The other side on the bar, facing a closed home.
  return score + menAt(p, other(side), BAR) * (6 + home * home);
}

/** What the lone checkers stand to lose to the other side's next roll. */
function danger(p: Pos, side: Side): number {
  const foe = other(side);
  let cost = 0;
  let home = 0;
  for (let d = 1; d <= 6; d++) if (menAt(p, foe, d) >= 2) home++;
  for (let d = 1; d <= 24; d++) {
    if (menAt(p, side, d) !== 1) continue;
    let rolls = 0;
    for (let away = 1; away <= 24; away++) {
      const from = BAR - d + away;
      if (from <= BAR && menAt(p, foe, from) > 0) rolls += HITS[away]!;
    }
    cost += (Math.min(rolls, 32) / 36) * (BAR - d + 4 + home * 4);
  }
  return cost;
}

/** The average, over the other side's rolls, once it has played each as well as it can. */
function weigh(p: Pos, side: Side): number {
  const foe = other(side);
  let total = 0;
  for (const { dice, weight } of ROLLS) {
    let best = -Infinity;
    for (const t of turns(p, foe, dice)) best = Math.max(best, evaluate(t.pos, foe));
    total -= best * weight;
  }
  return total / 36;
}

/** Picks how to play the dice left. */
export function plan(
  p: Pos,
  side: Side,
  dice: readonly number[],
  skill: BackgammonSkill,
  rng: Rng,
): Step[] {
  const ways = turns(p, side, dice);
  if (ways.length === 1) return ways[0]!.steps;
  if (rng.next() < skill.wild) return rng.pick(ways).steps;
  let ranked = ways
    .map((w) => ({ ...w, score: evaluate(w.pos, side) }))
    .sort((a, b) => b.score - a.score);
  if (skill.careful > 0 && !outcomeOf(ranked[0]!.pos))
    ranked = ranked
      .slice(0, skill.careful)
      .map((w) => ({ ...w, score: weigh(w.pos, side) }))
      .sort((a, b) => b.score - a.score);
  return rng.pick(ranked.filter((w) => w.score >= ranked[0]!.score - skill.slack)).steps;
}

/** The computer's whole turn after this log: its steps, with spaces between. */
export const answer: Answer = ({ moves, level }) => {
  const t = replayLog(moves)!;
  return plan(t.pos, t.turn, t.dice, BACKGAMMON_SKILL[level], createRng(randomSeed()))
    .map(stepKey)
    .join(' ');
};
