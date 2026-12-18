import { CONFIG } from '../game/config';
import type { FactAnswer, FactFamily } from './contract';

/**
 * The shared math stats every game feeds through `logFacts`: answers by family and the facts
 * missed most, for the parent's Math tab. Pure, no React.
 */

export interface FamilyStats {
  answered: number;
  right: number;
  firstTry: number;
  ms: number;
}

export interface MissedFact {
  family: FactFamily;
  misses: number;
  lastSeen: number;
}

export interface FactStats {
  families: Record<string, FamilyStats>;
  /** By the fact as written ("7×8"); at most `CONFIG.suite.missedKept`. */
  missed: Record<string, MissedFact>;
}

/** The families a parent sees, in teaching order, with their labels. */
export const FAMILY_LABEL: Record<string, string> = {
  add: 'Adding',
  sub: 'Taking away',
  mul: 'Times',
  div: 'Sharing (÷)',
  fractions: 'Fractions of a number',
  'even-odd': 'Even and odd',
  multiples: 'Multiples',
  factors: 'Factors',
  primes: 'Primes',
};

export function emptyFacts(): FactStats {
  return { families: {}, missed: {} };
}

export function logFacts(stats: FactStats, answers: readonly FactAnswer[], now: number): FactStats {
  if (answers.length === 0) return stats;
  const families = { ...stats.families };
  const missed = { ...stats.missed };
  for (const a of answers) {
    const f = families[a.family] ?? { answered: 0, right: 0, firstTry: 0, ms: 0 };
    families[a.family] = {
      answered: f.answered + 1,
      right: f.right + (a.right ? 1 : 0),
      firstTry: f.firstTry + (a.right && a.firstTry ? 1 : 0),
      ms: f.ms + Math.max(0, a.ms),
    };
    if (a.fact && !(a.right && a.firstTry)) {
      const m = missed[a.fact];
      missed[a.fact] = { family: a.family, misses: (m?.misses ?? 0) + 1, lastSeen: now };
    }
  }
  return { families, missed: trim(missed) };
}

/** Keeps the most-missed (then most recent) facts. */
function trim(missed: Record<string, MissedFact>): Record<string, MissedFact> {
  const keys = Object.keys(missed);
  if (keys.length <= CONFIG.suite.missedKept) return missed;
  return Object.fromEntries(
    mostMissed({ families: {}, missed }, CONFIG.suite.missedKept).map((m) => [m.fact, m]),
  );
}

export interface FamilyRow {
  family: string;
  label: string;
  answered: number;
  /** Share right (either try) and right first try, 0..1. */
  right: number;
  firstTry: number;
  seconds: number;
}

/** A row per family played: known families in teaching order, then any others. */
export function familyRows(stats: FactStats): FamilyRow[] {
  const known = Object.keys(FAMILY_LABEL);
  const order = [...known, ...Object.keys(stats.families).filter((f) => !known.includes(f))];
  return order.flatMap((family) => {
    const s = stats.families[family];
    if (!s || s.answered === 0) return [];
    return [
      {
        family,
        label: FAMILY_LABEL[family] ?? family,
        answered: s.answered,
        right: s.right / s.answered,
        firstTry: s.firstTry / s.answered,
        seconds: s.ms / s.answered / 1000,
      },
    ];
  });
}

export function mostMissed(stats: FactStats, count = 10): (MissedFact & { fact: string })[] {
  return Object.entries(stats.missed)
    .map(([fact, m]) => ({ fact, ...m }))
    .sort((a, b) => b.misses - a.misses || b.lastSeen - a.lastSeen)
    .slice(0, count);
}

const n = (v: unknown) =>
  typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0;
const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

export function sanitizeFacts(raw: unknown): FactStats {
  if (!isObject(raw)) return emptyFacts();
  const families: Record<string, FamilyStats> = {};
  if (isObject(raw.families)) {
    for (const [family, s] of Object.entries(raw.families)) {
      if (!isObject(s)) continue;
      const answered = n(s.answered);
      const right = Math.min(answered, n(s.right));
      if (answered > 0) {
        families[family] = {
          answered,
          right,
          firstTry: Math.min(right, n(s.firstTry)),
          ms: n(s.ms),
        };
      }
    }
  }
  const missed: Record<string, MissedFact> = {};
  if (isObject(raw.missed)) {
    for (const [fact, m] of Object.entries(raw.missed)) {
      if (!isObject(m) || typeof m.family !== 'string' || n(m.misses) === 0) continue;
      missed[fact] = { family: m.family, misses: n(m.misses), lastSeen: n(m.lastSeen) };
    }
  }
  return { families, missed: trim(missed) };
}
