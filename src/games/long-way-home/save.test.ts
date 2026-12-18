import { describe, expect, it } from 'vitest';
import { generateProblem } from '../../game/problems';
import { createRng } from '../../game/rng';
import { FAMILY_LABEL } from '../../suite/facts';
import { factAnswers, factText, skillFamily } from './save';

describe('fractions of a number in the shared math stats', () => {
  const p = generateProblem('part-of', createRng(7), 0);

  it('writes the fact the way a parent reads it', () => {
    expect(factText(p)).toBe(`${p.a}/${p.den} of ${p.b} = ${p.result}`);
    expect(factText({ ...p, a: 3, den: 4, b: 12, result: 9 })).toBe('3/4 of 12 = 9');
  });

  it('counts them in their own family, with a label', () => {
    const [answer] = factAnswers([{ problem: p, correct: true, tries: 1, ms: 2000 }]);
    expect(answer!.family).toBe('fractions');
    expect(FAMILY_LABEL.fractions).toBe('Fractions of a number');
    for (const skill of ['half-of', 'quarter-of', 'third-of', 'fifth-tenth-of', 'part-of'] as const)
      expect(skillFamily(skill)).toBe('fractions');
    expect(skillFamily('div-3-4')).toBe('div');
  });
});
