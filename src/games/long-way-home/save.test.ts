import { describe, expect, it } from 'vitest';
import { generateProblem } from '../../game/problems';
import { createRng } from '../../game/rng';
import { FAMILY_LABEL } from '../../suite/facts';
import {
  emptyLwhSave,
  factAnswers,
  factText,
  opensWithStory,
  resetLwhSave,
  skillFamily,
} from './save';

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

describe('the story opening', () => {
  it('plays once, before level 1 of the first trip home', () => {
    const fresh = emptyLwhSave({ age: 6 });
    expect(fresh.seenOpening).toBe(false);
    expect(opensWithStory(fresh, 1, 0)).toBe(true);
    // Not before other levels, and not on the harder trails.
    expect(opensWithStory(fresh, 2, 0)).toBe(false);
    expect(opensWithStory(fresh, 1, 1)).toBe(false);
    // Once seen, never again on its own (the map can replay it).
    expect(opensWithStory({ ...fresh, seenOpening: true }, 1, 0)).toBe(false);
  });

  it('starting over plays it again', () => {
    const seen = { ...emptyLwhSave({ age: 9 }), seenOpening: true };
    expect(resetLwhSave(seen).seenOpening).toBe(false);
  });
});
