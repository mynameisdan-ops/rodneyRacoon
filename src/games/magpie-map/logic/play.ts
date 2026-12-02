import { getPlace } from '../content/places';
import { MM } from './config';
import type { CasePlan, Said } from './plan';

/**
 * A case being played: where the detective is, the week's clock, what the witnesses have said,
 * and how it ends. Pure: each action returns a new state.
 */

export type Where =
  /** On the trail, at trail[index]. */
  | { kind: 'trail'; index: number }
  /** In a city the thief never visited, flown to from trail[from]. */
  | { kind: 'wrong'; place: string; from: number };

export type Ending = 'caught' | 'outOfTime' | 'wrongThief' | null;

export interface CaseState {
  plan: CasePlan;
  where: Where;
  /** Hours used of the week. */
  hours: number;
  budget: number;
  /** Witnesses already asked, as `${placeId}:${witness}`. */
  asked: string[];
  /** Everything heard on the trail, newest last (the notebook). */
  notes: { place: string; said: Said }[];
  wrongFlights: number;
  /** Places flown to by mistake (for the save's misses: the right answer counts as missed). */
  missed: string[];
  /** Places reached on the trail, in order (the passport and the postcard). */
  visited: string[];
  accused: string | null;
  ending: Ending;
}

export function startCase(plan: CasePlan, days: number): CaseState {
  return {
    plan,
    where: { kind: 'trail', index: 0 },
    hours: 0,
    budget: days * MM.hoursPerDay,
    asked: [],
    notes: [],
    wrongFlights: 0,
    missed: [],
    visited: [plan.trail[0]!],
    accused: null,
    ending: null,
  };
}

export function currentPlace(s: CaseState): string {
  return s.where.kind === 'trail' ? s.plan.trail[s.where.index]! : s.where.place;
}

/** True in the last city, where the thief hides. */
export function atHideout(s: CaseState): boolean {
  return s.where.kind === 'trail' && s.where.index === s.plan.trail.length - 1;
}

export function hoursLeft(s: CaseState): number {
  return Math.max(0, s.budget - s.hours);
}

/** Great-circle distance in km. */
export function distanceKm(a: string, b: string): number {
  const p = getPlace(a);
  const q = getPlace(b);
  const r = Math.PI / 180;
  const dLat = (q.lat - p.lat) * r;
  const dLon = (q.lon - p.lon) * r;
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(p.lat * r) * Math.cos(q.lat * r) * Math.sin(dLon / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function flightHours(a: string, b: string): number {
  return Math.min(
    MM.flightMaxHours,
    MM.flightBaseHours + Math.round(distanceKm(a, b) / MM.kmPerHour),
  );
}

function spend(s: CaseState, hours: number): CaseState {
  const next = { ...s, hours: s.hours + hours };
  return next.hours > next.budget && !next.ending ? { ...next, ending: 'outOfTime' } : next;
}

/**
 * Asks witness `w` (0..2) in the current city. On the trail (not the hideout) it's a clue; in a
 * wrong city, or the hideout, there's nothing to note. Asking again is free.
 */
export function ask(s: CaseState, w: number): CaseState {
  if (s.ending) return s;
  const place = currentPlace(s);
  const key = `${place}:${w}`;
  if (s.asked.includes(key)) return s;
  let next: CaseState = { ...s, asked: [...s.asked, key] };
  if (s.where.kind === 'trail' && !atHideout(s)) {
    const said = s.plan.hops[s.where.index]!.witnesses[w]!;
    next = { ...next, notes: [...next.notes, { place, said }] };
  }
  return spend(next, MM.askHours);
}

/** What witness `w` says now: a clue, or null for a shrug (wrong city) or the hideout line. */
export function witnessSays(s: CaseState, w: number): Said | null {
  if (s.where.kind !== 'trail' || atHideout(s)) return null;
  return s.plan.hops[s.where.index]!.witnesses[w] ?? null;
}

/** The places offered on the map from here. In a wrong city, the only way is back. */
export function flightChoices(s: CaseState): string[] {
  if (s.where.kind === 'wrong') return [s.plan.trail[s.where.from]!];
  if (atHideout(s)) return [];
  return s.plan.hops[s.where.index]!.choices;
}

export function fly(s: CaseState, to: string): CaseState {
  if (s.ending) return s;
  const from = currentPlace(s);
  const hours = flightHours(from, to);
  if (s.where.kind === 'wrong') {
    if (to !== s.plan.trail[s.where.from]) return s;
    return spend({ ...s, where: { kind: 'trail', index: s.where.from } }, hours);
  }
  const i = s.where.index;
  if (!s.plan.hops[i]?.choices.includes(to)) return s;
  const right = s.plan.trail[i + 1];
  if (to === right) {
    return spend(
      {
        ...s,
        where: { kind: 'trail', index: i + 1 },
        visited: s.visited.includes(to) ? s.visited : [...s.visited, to],
      },
      hours,
    );
  }
  return spend(
    {
      ...s,
      where: { kind: 'wrong', place: to, from: i },
      wrongFlights: s.wrongFlights + 1,
      missed: s.missed.includes(right!) ? s.missed : [...s.missed, right!],
    },
    hours,
  );
}

/** The lineup, in the hideout: the right suspect is caught; anyone else and the thief gets away. */
export function accuse(s: CaseState, suspect: string): CaseState {
  if (s.ending || !atHideout(s)) return s;
  return {
    ...s,
    accused: suspect,
    ending: suspect === s.plan.thief ? 'caught' : 'wrongThief',
  };
}

export function caseStars(s: CaseState): 0 | 1 | 2 | 3 {
  if (s.ending !== 'caught') return 0;
  if (s.wrongFlights > 0) return 1;
  return hoursLeft(s) >= MM.spareHours ? 3 : 2;
}

export function caseCoins(stars: number): number {
  return stars > 0 ? MM.coins.perCase + MM.coins.perStar * stars : 0;
}
