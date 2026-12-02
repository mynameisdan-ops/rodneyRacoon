import { evalExpr, isPrime, type Expr, type Rule, type Snack } from './rules';

/**
 * The picture shown after a wrong crunch: why that snack doesn't fit the rule. Data only; the
 * board draws it (`ui/WhyCard.tsx`). Each kind is drawn mostly with numbers and dots, so it
 * works without reading.
 */
export type Why =
  /** "3 + 5 = 8", and 8 is not the target. */
  | { kind: 'sum'; expr: Expr; value: number; target: number }
  /** Dots in pairs; an odd number has one left over. */
  | { kind: 'pairs'; n: number; wantEven: boolean }
  /** A number line with the rule's number and the snack's. */
  | { kind: 'line'; n: number; value: number; bigger: boolean }
  /** The times track around the number: 6, [8], 9. */
  | { kind: 'track'; m: number; value: number; below: number; above: number }
  /** 24 ÷ 5 = 4 r 4: it doesn't share evenly. */
  | { kind: 'share'; n: number; d: number; q: number; r: number }
  /** 15 = 3 × 5: it has other factors, so it isn't prime. */
  | { kind: 'product'; n: number; a: number; b: number }
  /** 1 is not a prime (it has only one factor). */
  | { kind: 'one' }
  /** Half of 8 is 4, not 3 (a bar split into eighths). */
  | { kind: 'fraction'; num: number; den: number; want: number; ruleNum: number; ruleDen: number };

/** Why `snack` doesn't fit `rule` (call only for a snack that doesn't). */
export function explain(rule: Rule, snack: Snack): Why {
  switch (rule.kind) {
    case 'equals':
      return snack.expr
        ? { kind: 'sum', expr: snack.expr, value: evalExpr(snack.expr), target: rule.n }
        : { kind: 'line', n: rule.n, value: snack.value, bigger: snack.value > rule.n };
    case 'parity':
      return { kind: 'pairs', n: snack.value, wantEven: rule.even };
    case 'compare':
      return { kind: 'line', n: rule.n, value: snack.value, bigger: rule.bigger };
    case 'multiples': {
      const below = Math.floor(snack.value / rule.m) * rule.m;
      return { kind: 'track', m: rule.m, value: snack.value, below, above: below + rule.m };
    }
    case 'factors':
      return {
        kind: 'share',
        n: rule.n,
        d: snack.value,
        q: Math.floor(rule.n / snack.value),
        r: rule.n % snack.value,
      };
    case 'primes': {
      if (snack.value < 2 || isPrime(snack.value)) return { kind: 'one' };
      let a = 2;
      while (snack.value % a !== 0) a++;
      return { kind: 'product', n: snack.value, a, b: snack.value / a };
    }
    case 'fraction': {
      const f = snack.frac ?? { num: 0, den: 1 };
      return {
        kind: 'fraction',
        num: f.num,
        den: f.den,
        want: (f.den * rule.num) / rule.den,
        ruleNum: rule.num,
        ruleDen: rule.den,
      };
    }
  }
}
