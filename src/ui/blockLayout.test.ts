import { describe, expect, it } from 'vitest';
import { generateProblem, BASE_SKILL_IDS, type Op, type Problem } from '../game/problems';
import { createRng } from '../game/rng';
import { BLOCK_BOX, blockPicture, type Block, type BlockPicture } from './blockLayout';

const make = (a: number, op: Op, b: number, unknown: Problem['unknown'] = 'result'): Problem => {
  const result = op === '+' ? a + b : op === '−' ? a - b : op === '×' ? a * b : a / b;
  return {
    a,
    op,
    b: unknown === 'b' ? result - a : b,
    result: unknown === 'b' ? b : result,
    unknown,
    answer: unknown === 'b' ? b - a : result,
    key: `${a}${op}${b}`,
    skill: 'add-within-20',
  };
};

/** How many ones a set of blocks is worth (a rod is ten). */
const worth = (blocks: readonly Block[]) => blocks.reduce((n, k) => n + (k.rod ? 10 : 1), 0);
const solid = (pic: BlockPicture) => pic.blocks.filter((k) => !k.ghost && !k.taken);

const inside = (x: number, y: number, w: number, h: number) =>
  x >= -0.01 && y >= -0.01 && x + w <= BLOCK_BOX.w + 0.01 && y + h <= BLOCK_BOX.h + 0.01;

describe('blockPicture', () => {
  it('adds: two groups that join into the total', () => {
    const pic = blockPicture(make(2, '+', 2))!;
    expect(pic.blocks).toHaveLength(4);
    expect(pic.blocks.filter((k) => k.tone === 'a')).toHaveLength(2);
    expect(pic.blocks.every((k) => k.from)).toBe(true);
  });

  it('shows a missing addend as empty places to count', () => {
    const pic = blockPicture(make(3, '+', 10, 'b'))!;
    expect(pic.blocks).toHaveLength(10);
    expect(pic.blocks.filter((k) => k.ghost)).toHaveLength(7);
  });

  it('takes away: all of the first number stays, the second turns gray in place', () => {
    const pic = blockPicture(make(9, '−', 4))!;
    expect(pic.blocks).toHaveLength(9);
    expect(solid(pic)).toHaveLength(5);
    expect(pic.blocks.filter((k) => k.taken)).toHaveLength(4);
    expect(pic.blocks.every((k) => !k.from)).toBe(true); // nothing moves
  });

  it('takes away with borrowing, drawn already regrouped', () => {
    const pic = blockPicture(make(52, '−', 17))!;
    expect(worth(pic.blocks)).toBe(52);
    expect(worth(solid(pic))).toBe(35);
    expect(pic.blocks.filter((k) => k.rod)).toHaveLength(4); // 4 tens and 12 ones
  });

  it('adds past 20 with rods: the total, with a carried ten as a full column', () => {
    const pic = blockPicture(make(38, '+', 47))!;
    expect(worth(pic.blocks)).toBe(85);
    expect(pic.blocks.filter((k) => !k.rod)).toHaveLength(15);
  });

  it('multiplies: a framed groups of b, one color, arriving one after another', () => {
    const pic = blockPicture(make(3, '×', 4))!;
    expect(pic.blocks).toHaveLength(12);
    expect(pic.frames).toHaveLength(3);
    expect(new Set(pic.blocks.map((k) => k.tone))).toEqual(new Set(['a']));
    expect(new Set(pic.blocks.map((k) => k.y)).size).toBe(3); // 3 rows of 4
    expect(new Set(pic.blocks.map((k) => k.delay)).size).toBe(3); // a group at a time
    expect(pic.blocks.every((k) => k.enters && k.from)).toBe(true);
  });

  it('multiplies: more groups than blocks in each are columns', () => {
    const pic = blockPicture(make(6, '×', 2))!;
    expect(new Set(pic.blocks.map((k) => k.x)).size).toBe(6); // 6 columns of 2
    expect(new Set(pic.blocks.map((k) => k.y)).size).toBe(2);
    for (const f of pic.frames) expect(f.h).toBeGreaterThan(f.w);
  });

  it('shares: b groups, each the size of the answer', () => {
    const pic = blockPicture(make(12, '÷', 3))!;
    expect(pic.blocks).toHaveLength(12);
    expect(pic.frames).toHaveLength(3);
    const byRow = new Map<number, number>();
    for (const k of pic.blocks) byRow.set(k.y, (byRow.get(k.y) ?? 0) + 1);
    expect([...byRow.values()]).toEqual([4, 4, 4]);
    // One color, and the one group that is the answer lights up.
    expect(new Set(pic.blocks.map((k) => k.tone)).size).toBe(1);
    expect(pic.blocks.filter((k) => k.lit)).toHaveLength(4);
    expect(new Set(pic.blocks.filter((k) => k.lit).map((k) => k.y)).size).toBe(1);
    expect(pic.frames.filter((f) => f.lit)).toHaveLength(1);
  });

  it('a fraction of a number: the whole dealt into den groups, numerator groups lit', () => {
    const p: Problem = {
      a: 3,
      op: 'of',
      b: 12,
      den: 4,
      result: 9,
      unknown: 'result',
      answer: 9,
      key: '3/4of12',
      skill: 'part-of',
    };
    const pic = blockPicture(p)!;
    expect(pic.blocks).toHaveLength(12);
    expect(pic.frames).toHaveLength(4);
    const byRow = new Map<number, number>();
    for (const k of pic.blocks) byRow.set(k.y, (byRow.get(k.y) ?? 0) + 1);
    expect([...byRow.values()]).toEqual([3, 3, 3, 3]);
    expect(pic.blocks.filter((k) => k.lit)).toHaveLength(9);
    expect(new Set(pic.blocks.filter((k) => k.lit).map((k) => k.y)).size).toBe(3);
    expect(pic.frames.filter((f) => f.lit)).toHaveLength(3);
  });

  it('draws no blocks for a fraction with more than 20 in a group', () => {
    const half = (b: number): Problem => ({
      a: 1,
      op: 'of',
      b,
      den: 2,
      result: b / 2,
      unknown: 'result',
      answer: b / 2,
      key: `1/2of${b}`,
      skill: 'half-of',
    });
    expect(blockPicture(half(40))).not.toBeNull();
    expect(blockPicture(half(64))).toBeNull();
  });

  it('draws nothing for a zero product', () => {
    expect(blockPicture(make(0, '×', 7))).toBeNull();
  });

  it('every skill: blocks worth the right amount, all inside the box, never overlapping', () => {
    for (const skill of BASE_SKILL_IDS) {
      for (let seed = 0; seed < 40; seed++) {
        const p = generateProblem(skill, createRng(seed), seed / 39);
        const pic = blockPicture(p);
        if (!pic) continue;
        // What's left at the end is worth the answer, or the total for a missing addend.
        const expected =
          p.op === '÷' ? p.a : p.op === 'of' ? p.b : p.unknown === 'b' ? p.a : p.result;
        expect(worth(solid(pic)), `${skill} ${p.key}`).toBe(expected);
        for (const k of pic.blocks) {
          expect(inside(k.x, k.y, k.w, k.h), `${skill} ${p.key} end`).toBe(true);
          if (k.from)
            expect(inside(k.from.x, k.from.y, k.w, k.h), `${skill} ${p.key} start`).toBe(true);
        }
        for (const f of pic.frames)
          expect(inside(f.x, f.y, f.w, f.h), `${skill} ${p.key} frame`).toBe(true);
        if (p.op === '÷' || p.op === 'of')
          expect(pic.blocks.filter((k) => k.lit)).toHaveLength(p.result);
        const ends = new Set(pic.blocks.map((k) => `${Math.round(k.x)},${Math.round(k.y)}`));
        expect(ends.size, `${skill} ${p.key} overlap`).toBe(pic.blocks.length);
      }
    }
  });
});
