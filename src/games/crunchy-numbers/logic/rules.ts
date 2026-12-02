import type { Rng } from '../../../game/rng';

/**
 * The rules a board can have ("Multiples of 3", "= 10"), the snacks that go on its squares, and
 * the picture that explains a wrong crunch. Pure: no React, no DOM.
 */

/** Age bands: 6–7, 8–9 and 10–12. */
export type Band = 'young' | 'middle' | 'older';

/** A family of rules, rated separately for difficulty and reported to the parent's stats. */
export type Family =
  | 'make' // = N with + and −, up to 20 (bonds to 10 at the easy end)
  | 'evenOdd'
  | 'compare' // bigger or smaller than N
  | 'multiples' // of 2, 3, 4, 5, 10
  | 'timesDivide' // = N with × and ÷, up to 10×10
  | 'bigAdd' // = N with + and −, up to 100
  | 'multiplesBig' // of 6 to 12
  | 'factors'
  | 'primes'
  | 'mixed' // = N with all four operations
  | 'fractions';

export const BAND_FAMILIES: Record<Band, readonly Family[]> = {
  young: ['make', 'evenOdd', 'compare'],
  middle: ['multiples', 'timesDivide', 'bigAdd'],
  older: ['multiplesBig', 'factors', 'primes', 'mixed', 'fractions'],
};

/** The age a band starts at (for the starting difficulty). */
export const BAND_START_AGE: Record<Band, number> = { young: 6, middle: 8, older: 10 };

export function bandForAge(age: number | null): Band {
  if (age === null) return 'middle';
  if (age <= 7) return 'young';
  if (age <= 9) return 'middle';
  return 'older';
}

export type Op = '+' | '−' | '×' | '÷';

export interface Expr {
  a: number;
  op: Op;
  b: number;
}

export type Rule =
  | { kind: 'equals'; family: Family; n: number; ops: readonly Op[] }
  | { kind: 'parity'; family: Family; even: boolean; max: number }
  | { kind: 'compare'; family: Family; n: number; bigger: boolean; max: number }
  | { kind: 'multiples'; family: Family; m: number; max: number }
  | { kind: 'factors'; family: Family; n: number }
  | { kind: 'primes'; family: Family; max: number }
  | { kind: 'fraction'; family: Family; num: number; den: number };

/** What is printed on one snack. */
export interface Snack {
  /** "3+4", "24", "3/6" (a fraction is drawn stacked). */
  text: string;
  /** The number it stands for (a fraction's value is num/den). */
  value: number;
  expr?: Expr;
  frac?: { num: number; den: number };
}

// ---------------------------------------------------------------- arithmetic helpers

export function evalExpr({ a, op, b }: Expr): number {
  switch (op) {
    case '+':
      return a + b;
    case '−':
      return a - b;
    case '×':
      return a * b;
    case '÷':
      return a / b;
  }
}

export function exprText({ a, op, b }: Expr): string {
  return `${a}${op}${b}`;
}

export function isPrime(n: number): boolean {
  if (n < 2 || !Number.isInteger(n)) return false;
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return false;
  return true;
}

/** Operand limits for each family's expressions. */
interface Limits {
  /** Largest operand or result for + and −. */
  addMax: number;
  /** Largest factor for × and largest divisor and quotient for ÷. */
  mulMax: number;
  /** Smallest operand (keeps 0 and 1 out once a child is past them). */
  min: number;
}

/** Every expression with this value that the limits allow. */
export function expressionsFor(v: number, ops: readonly Op[], lim: Limits): Expr[] {
  const out: Expr[] = [];
  for (const op of ops) {
    if (op === '+') {
      for (let a = Math.max(lim.min, 0); a <= v - lim.min; a++) out.push({ a, op, b: v - a });
    } else if (op === '−') {
      for (let b = Math.max(lim.min, 1); v + b <= lim.addMax; b++) out.push({ a: v + b, op, b });
    } else if (op === '×') {
      for (let a = Math.max(lim.min, 1); a <= lim.mulMax; a++) {
        if (v % a === 0 && v / a >= lim.min && v / a <= lim.mulMax) out.push({ a, op, b: v / a });
      }
    } else {
      if (v < 1 || v > lim.mulMax) continue;
      for (let b = Math.max(lim.min, 2); b <= lim.mulMax; b++) out.push({ a: v * b, op, b });
    }
  }
  return out;
}

// ---------------------------------------------------------------- choosing a rule

const lerp = (a: number, b: number, t: number) => Math.round(a + (b - a) * t);

function limitsFor(family: Family, d: number): Limits {
  switch (family) {
    case 'make':
      return { addMax: 20, mulMax: 0, min: d < 0.3 ? 0 : 1 };
    case 'timesDivide':
      return { addMax: 0, mulMax: 10, min: d < 0.4 ? 1 : 2 };
    case 'bigAdd':
      return { addMax: 100, mulMax: 0, min: d < 0.5 ? 3 : 8 };
    default:
      return { addMax: 60, mulMax: 12, min: 2 };
  }
}

/** Picks a rule from a family at difficulty `d` (0 easiest, 1 hardest). */
export function makeRule(family: Family, d: number, rng: Rng): Rule {
  switch (family) {
    case 'make': {
      // Bonds to 10 (adding only) at the easy end; then + and − up to 20.
      if (d < 0.25)
        return { kind: 'equals', family, n: rng.pick([5, 6, 7, 8, 9, 10, 10]), ops: ['+'] };
      if (d < 0.5) return { kind: 'equals', family, n: rng.int(6, 12), ops: ['+', '−'] };
      return { kind: 'equals', family, n: rng.int(9, lerp(14, 20, d)), ops: ['+', '−'] };
    }
    case 'evenOdd':
      return { kind: 'parity', family, even: rng.next() < 0.5, max: lerp(12, 30, d) };
    case 'compare': {
      const n = rng.int(lerp(4, 10, d), lerp(8, 18, d));
      return {
        kind: 'compare',
        family,
        n,
        bigger: d < 0.4 || rng.next() < 0.5,
        max: Math.min(30, n * 2 + 4),
      };
    }
    case 'multiples': {
      const pool = d < 0.35 ? [2, 5, 10] : d < 0.7 ? [2, 3, 4, 5, 10] : [3, 4, 3, 4, 5];
      const m = rng.pick(pool);
      return { kind: 'multiples', family, m, max: m * 10 };
    }
    case 'timesDivide': {
      const n = d < 0.5 ? rng.int(lerp(4, 6, d), 10) : rng.pick([12, 16, 18, 20, 24, 30, 36]);
      return { kind: 'equals', family, n, ops: ['×', '÷'] };
    }
    case 'bigAdd':
      return {
        kind: 'equals',
        family,
        n: rng.int(lerp(20, 50, d), lerp(50, 95, d)),
        ops: ['+', '−'],
      };
    case 'multiplesBig': {
      const pool = d < 0.4 ? [6, 9, 11] : d < 0.7 ? [6, 7, 8, 9, 11, 12] : [7, 8, 12];
      const m = rng.pick(pool);
      return { kind: 'multiples', family, m, max: m * 12 };
    }
    case 'factors': {
      const pool =
        d < 0.4 ? [12, 16, 18, 20] : d < 0.7 ? [24, 28, 30, 32, 36] : [40, 42, 45, 48, 54, 56, 60];
      return { kind: 'factors', family, n: rng.pick(pool) };
    }
    case 'primes':
      return { kind: 'primes', family, max: lerp(30, 50, d) };
    case 'mixed':
      return {
        kind: 'equals',
        family,
        n: rng.int(lerp(6, 18, d), lerp(20, 48, d)),
        ops: ['+', '−', '×', '÷'],
      };
    case 'fractions': {
      const pool: [number, number][] =
        d < 0.4
          ? [[1, 2]]
          : d < 0.7
            ? [
                [1, 2],
                [1, 4],
              ]
            : [
                [1, 2],
                [1, 4],
                [1, 3],
                [3, 4],
              ];
      const [num, den] = rng.pick(pool);
      return { kind: 'fraction', family, num, den };
    }
  }
}

// ---------------------------------------------------------------- the rule as shown

/** The rule in words, for readers and for the parent. */
export function ruleWords(rule: Rule): string {
  switch (rule.kind) {
    case 'equals':
      return rule.ops.length === 1 && rule.ops[0] === '+' ? `Makes ${rule.n}` : `Equals ${rule.n}`;
    case 'parity':
      return rule.even ? 'Even numbers' : 'Odd numbers';
    case 'compare':
      return rule.bigger ? `Bigger than ${rule.n}` : `Smaller than ${rule.n}`;
    case 'multiples':
      return `Multiples of ${rule.m}`;
    case 'factors':
      return `Factors of ${rule.n}`;
    case 'primes':
      return 'Prime numbers';
    case 'fraction':
      return `Same as ${fractionWord(rule.num, rule.den)}`;
  }
}

function fractionWord(num: number, den: number): string {
  const names: Record<string, string> = {
    '1/2': 'one half',
    '1/4': 'one quarter',
    '1/3': 'one third',
    '3/4': 'three quarters',
  };
  return names[`${num}/${den}`] ?? `${num}/${den}`;
}

/** The rule as a big sign a non-reader can follow: "= 7", "3, 6, 9 …", "> 8". */
export function ruleSign(rule: Rule): string {
  switch (rule.kind) {
    case 'equals':
      return `= ${rule.n}`;
    case 'parity':
      return rule.even ? '2, 4, 6, 8 …' : '1, 3, 5, 7 …';
    case 'compare':
      return rule.bigger ? `> ${rule.n}` : `< ${rule.n}`;
    case 'multiples':
      return `${rule.m}, ${rule.m * 2}, ${rule.m * 3} …`;
    case 'factors':
      return `${rule.n} ÷ ? = whole`;
    case 'primes':
      return '2, 3, 5, 7, 11 …';
    case 'fraction':
      return `= ${rule.num}/${rule.den}`;
  }
}

/** A short id for the rule, used for stats ("multiple of 3", "= 7"). */
export function ruleFact(rule: Rule, snack: Snack): string {
  switch (rule.kind) {
    case 'equals':
      return snack.expr ? `${snack.expr.a}${snack.expr.op}${snack.expr.b}` : snack.text;
    case 'parity':
      return `${rule.even ? 'even' : 'odd'}: ${snack.text}`;
    case 'compare':
      return `${rule.bigger ? '>' : '<'} ${rule.n}: ${snack.text}`;
    case 'multiples':
      return `multiple of ${rule.m}: ${snack.text}`;
    case 'factors':
      return `factor of ${rule.n}: ${snack.text}`;
    case 'primes':
      return `prime: ${snack.text}`;
    case 'fraction':
      return `= ${rule.num}/${rule.den}: ${snack.text}`;
  }
}

/** The family the parent's Math tab files an answer under (+ − × ÷ for sums, else the rule's). */
export function factFamily(rule: Rule, snack: Snack): string {
  switch (rule.kind) {
    case 'equals': {
      const op = snack.expr?.op ?? '+';
      return op === '+' ? 'add' : op === '−' ? 'sub' : op === '×' ? 'mul' : 'div';
    }
    case 'parity':
      return 'even-odd';
    case 'compare':
      return 'compare';
    case 'multiples':
      return 'multiples';
    case 'factors':
      return 'factors';
    case 'primes':
      return 'primes';
    case 'fraction':
      return 'fractions';
  }
}

// ---------------------------------------------------------------- fitting and making snacks

export function fits(rule: Rule, s: Snack): boolean {
  switch (rule.kind) {
    case 'equals':
      return s.value === rule.n;
    case 'parity':
      return Number.isInteger(s.value) && (s.value % 2 === 0) === rule.even;
    case 'compare':
      return rule.bigger ? s.value > rule.n : s.value < rule.n;
    case 'multiples':
      return s.value > 0 && s.value % rule.m === 0;
    case 'factors':
      return s.value > 0 && rule.n % s.value === 0;
    case 'primes':
      return isPrime(s.value);
    case 'fraction':
      return !!s.frac && s.frac.num * rule.den === rule.num * s.frac.den;
  }
}

const num = (v: number): Snack => ({ text: String(v), value: v });

function exprSnack(e: Expr): Snack {
  return { text: exprText(e), value: evalExpr(e), expr: e };
}

function fracSnack(n: number, d: number): Snack {
  return { text: `${n}/${d}`, value: n / d, frac: { num: n, den: d } };
}

/** The numbers that fit or don't, for the rules whose snacks are plain numbers. */
function numberPools(rule: Rule): { yes: number[]; no: number[] } | null {
  const range = (lo: number, hi: number) => Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
  switch (rule.kind) {
    case 'parity':
    case 'compare': {
      const all = range(1, rule.max).map(num);
      return {
        yes: all.filter((s) => fits(rule, s)).map((s) => s.value),
        no: all.filter((s) => !fits(rule, s)).map((s) => s.value),
      };
    }
    case 'multiples': {
      const yes = range(1, rule.max / rule.m).map((k) => k * rule.m);
      // Near misses teach more than far ones: numbers next to a multiple.
      const no = range(1, rule.max + 2).filter(
        (v) =>
          v % rule.m !== 0 && (rule.m <= 3 || [1, 2, rule.m - 1, rule.m - 2].includes(v % rule.m)),
      );
      return { yes, no };
    }
    case 'factors': {
      const yes = range(1, rule.n).filter((v) => rule.n % v === 0);
      const no = range(2, rule.n - 1).filter((v) => rule.n % v !== 0);
      return { yes, no };
    }
    case 'primes': {
      const all = range(1, rule.max);
      const yes = all.filter(isPrime);
      // Mostly odd numbers that aren't prime (the tricky ones), a few evens and 1.
      const oddNo = all.filter((v) => v % 2 === 1 && !isPrime(v));
      const evenNo = all.filter((v) => v % 2 === 0 && v > 2);
      return { yes, no: [...oddNo, ...oddNo, ...evenNo] };
    }
    default:
      return null;
  }
}

/** A snack that fits the rule (`want` true) or doesn't. */
export function makeSnack(rule: Rule, want: boolean, d: number, rng: Rng): Snack {
  if (rule.kind === 'equals') {
    const lim = limitsFor(rule.family, d);
    let v = rule.n;
    if (!want) {
      // A value near the target that some expression can make.
      const near: number[] = [];
      for (let spread = 3; near.length === 0 && spread < 40; spread += 3) {
        for (let x = rule.n - spread; x <= rule.n + spread; x++) {
          if (x !== rule.n && x >= 0 && expressionsFor(x, rule.ops, lim).length > 0) near.push(x);
        }
      }
      v = rng.pick(near);
    }
    // Pick the operation first, so one with many expressions (÷) doesn't crowd out the rest.
    const ops = rule.ops.filter((op) => expressionsFor(v, [op], lim).length > 0);
    if (ops.length === 0) return num(v);
    return exprSnack(rng.pick(expressionsFor(v, [rng.pick(ops)], lim)));
  }
  if (rule.kind === 'fraction') {
    const k = rng.int(want ? 1 : 2, rule.den === 2 ? 10 : 6);
    const den = rule.den * k;
    if (want) return fracSnack(rule.num * k, den);
    let n = rng.int(1, den - 1);
    if (n * rule.den === rule.num * den) n = n + 1 < den ? n + 1 : n - 1;
    return fracSnack(n, den);
  }
  const pools = numberPools(rule)!;
  return num(rng.pick(want ? pools.yes : pools.no));
}
