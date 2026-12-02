import { describe, expect, it } from 'vitest';
import { createRng } from '../../../game/rng';
import {
  BAND_FAMILIES,
  bandForAge,
  evalExpr,
  expressionsFor,
  fits,
  isPrime,
  makeRule,
  makeSnack,
  ruleSign,
  ruleWords,
  type Family,
} from './rules';
import { explain } from './why';

const FAMILIES = Object.values(BAND_FAMILIES).flat() as Family[];
const LEVELS = [0, 0.3, 0.6, 1];

describe('bands', () => {
  it('maps ages to bands', () => {
    expect(bandForAge(5)).toBe('young');
    expect(bandForAge(7)).toBe('young');
    expect(bandForAge(8)).toBe('middle');
    expect(bandForAge(9)).toBe('middle');
    expect(bandForAge(10)).toBe('older');
    expect(bandForAge(null)).toBe('middle');
  });
});

describe('snacks', () => {
  for (const family of FAMILIES) {
    it(`${family}: wanted snacks fit, others don't, at every difficulty`, () => {
      for (const d of LEVELS) {
        for (let seed = 1; seed <= 40; seed++) {
          const rng = createRng(seed * 7919 + Math.round(d * 100));
          const rule = makeRule(family, d, rng);
          expect(rule.family).toBe(family);
          expect(ruleWords(rule).length).toBeGreaterThan(0);
          expect(ruleSign(rule).length).toBeGreaterThan(0);
          for (let i = 0; i < 12; i++) {
            const yes = makeSnack(rule, true, d, rng);
            const no = makeSnack(rule, false, d, rng);
            expect(fits(rule, yes), `${ruleWords(rule)}: ${yes.text}`).toBe(true);
            expect(fits(rule, no), `${ruleWords(rule)}: ${no.text}`).toBe(false);
            for (const s of [yes, no]) {
              expect(s.text.length).toBeLessThanOrEqual(6);
              if (s.expr) {
                expect(evalExpr(s.expr)).toBe(s.value);
                expect(Number.isInteger(s.value)).toBe(true);
                expect(s.value).toBeGreaterThanOrEqual(0);
                expect(s.expr.a).toBeGreaterThanOrEqual(0);
                expect(s.expr.b).toBeGreaterThanOrEqual(0);
              }
              if (s.frac) {
                expect(s.frac.num).toBeGreaterThan(0);
                expect(s.frac.num).toBeLessThan(s.frac.den);
              }
            }
          }
        }
      }
    });
  }

  it('keeps young sums within 20 and times tables within 10×10', () => {
    for (let seed = 1; seed < 60; seed++) {
      const rng = createRng(seed);
      const young = makeRule('make', 1, rng);
      const s = makeSnack(young, seed % 2 === 0, 1, rng);
      expect(Math.max(s.expr!.a, s.expr!.b, s.value)).toBeLessThanOrEqual(20);
      const mid = makeRule('timesDivide', 0.2, rng);
      const t = makeSnack(mid, seed % 2 === 0, 0.2, rng);
      if (t.expr!.op === '×') expect(Math.max(t.expr!.a, t.expr!.b)).toBeLessThanOrEqual(10);
      else expect(t.expr!.b).toBeLessThanOrEqual(10);
    }
  });

  it('mixes the operations on a board instead of letting one crowd out the rest', () => {
    const rng = createRng(11);
    const rule = makeRule('timesDivide', 0.2, rng);
    const ops = new Set(Array.from({ length: 40 }, () => makeSnack(rule, true, 0.2, rng).expr!.op));
    expect(ops).toEqual(new Set(['×', '÷']));
  });

  it('starts with bonds to 10 (adding only) at the easy end', () => {
    const rule = makeRule('make', 0, createRng(3));
    expect(rule.kind === 'equals' && rule.ops).toEqual(['+']);
  });

  it('lists expressions for a value', () => {
    const lim = { addMax: 20, mulMax: 10, min: 1 };
    expect(expressionsFor(4, ['+'], lim).map((e) => `${e.a}+${e.b}`)).toEqual([
      '1+3',
      '2+2',
      '3+1',
    ]);
    expect(expressionsFor(12, ['×'], lim).map((e) => `${e.a}×${e.b}`)).toEqual([
      '2×6',
      '3×4',
      '4×3',
      '6×2',
    ]);
    expect(expressionsFor(3, ['÷'], lim)[0]).toEqual({ a: 6, op: '÷', b: 2 });
  });

  it('knows its primes', () => {
    expect([1, 2, 3, 4, 9, 11, 15, 49, 47].map(isPrime)).toEqual([
      false,
      true,
      true,
      false,
      false,
      true,
      false,
      false,
      true,
    ]);
  });
});

describe('why pictures', () => {
  it('explains each kind of wrong crunch', () => {
    const rng = createRng(1);
    expect(
      explain(
        { kind: 'equals', family: 'make', n: 7, ops: ['+'] },
        makeSnackOf('3+5', { a: 3, op: '+', b: 5 }),
      ),
    ).toEqual({ kind: 'sum', expr: { a: 3, op: '+', b: 5 }, value: 8, target: 7 });
    expect(
      explain({ kind: 'multiples', family: 'multiples', m: 3, max: 30 }, { text: '8', value: 8 }),
    ).toEqual({
      kind: 'track',
      m: 3,
      value: 8,
      below: 6,
      above: 9,
    });
    expect(explain({ kind: 'factors', family: 'factors', n: 24 }, { text: '5', value: 5 })).toEqual(
      {
        kind: 'share',
        n: 24,
        d: 5,
        q: 4,
        r: 4,
      },
    );
    expect(
      explain({ kind: 'primes', family: 'primes', max: 50 }, { text: '15', value: 15 }),
    ).toEqual({
      kind: 'product',
      n: 15,
      a: 3,
      b: 5,
    });
    expect(explain({ kind: 'primes', family: 'primes', max: 50 }, { text: '1', value: 1 })).toEqual(
      { kind: 'one' },
    );
    const frac = makeSnack(
      { kind: 'fraction', family: 'fractions', num: 1, den: 2 },
      false,
      0,
      rng,
    );
    const why = explain({ kind: 'fraction', family: 'fractions', num: 1, den: 2 }, frac);
    expect(why.kind === 'fraction' && why.want).toBe(frac.frac!.den / 2);
  });
});

function makeSnackOf(text: string, expr: { a: number; op: '+'; b: number }) {
  return { text, value: evalExpr(expr), expr };
}
