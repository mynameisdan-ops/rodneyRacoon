import { describe, expect, it } from 'vitest';
import { CONFIG } from '../game/config';
import { emptyFacts, familyRows, logFacts, mostMissed } from './facts';

describe('shared math stats', () => {
  it('adds answers by family and counts misses by fact', () => {
    let s = emptyFacts();
    s = logFacts(
      s,
      [
        { family: 'mul', fact: '7 × 8 = 56', right: true, firstTry: false, ms: 3000 },
        { family: 'mul', fact: '6 × 6 = 36', right: true, firstTry: true, ms: 1000 },
        { family: 'primes', fact: 'prime: 9', right: false, firstTry: false, ms: 0 },
      ],
      10,
    );
    s = logFacts(
      s,
      [{ family: 'mul', fact: '7 × 8 = 56', right: false, firstTry: false, ms: 2000 }],
      20,
    );
    expect(s.families.mul).toEqual({ answered: 3, right: 2, firstTry: 1, ms: 6000 });
    expect(mostMissed(s)[0]).toEqual({
      fact: '7 × 8 = 56',
      family: 'mul',
      misses: 2,
      lastSeen: 20,
    });
    expect(familyRows(s).map((r) => r.label)).toEqual(['Times', 'Primes']);
  });

  it('lists a family it does not know after the known ones', () => {
    const s = logFacts(
      emptyFacts(),
      [
        { family: 'fractions', right: true, firstTry: true, ms: 0 },
        { family: 'add', right: true, firstTry: true, ms: 0 },
      ],
      1,
    );
    expect(familyRows(s).map((r) => r.family)).toEqual(['add', 'fractions']);
  });

  it('keeps only the most-missed facts', () => {
    const answers = Array.from({ length: CONFIG.suite.missedKept + 5 }, (_, i) => ({
      family: 'add',
      fact: `${i} + 1 = ${i + 1}`,
      right: false,
      firstTry: false,
      ms: 0,
    }));
    const s = logFacts(emptyFacts(), answers, 1);
    expect(Object.keys(s.missed)).toHaveLength(CONFIG.suite.missedKept);
  });
});
