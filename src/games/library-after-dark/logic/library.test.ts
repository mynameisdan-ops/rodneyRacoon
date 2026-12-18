import { describe, expect, it } from 'vitest';
import { createRng } from '../../../game/rng';
import { PASSAGES, WORD_LIMIT } from '../content/passages';
import { DIFFICULTIES, LAD, clockText } from './config';
import { fits, planMystery, suspects } from './mystery';
import { accuse, answer, bookInReach, newNight, nightStars, snap, step, type Input } from './night';
import { afterNight, emptySave, migrateSave } from './progress';

const idle: Input = { left: false, right: false, jump: false };

describe('mysteries', () => {
  it('always leave exactly Smudge, and every clue is needed', () => {
    for (const d of DIFFICULTIES) {
      for (let seed = 1; seed <= 300; seed++) {
        const m = planMystery(d, createRng(seed));
        expect(m.clues).toHaveLength(LAD.clues[d]);
        expect(m.toys).toHaveLength(LAD.toys[d]);
        const left = suspects(m.toys, m.clues);
        expect(left.map((t) => t.id)).toEqual([m.smudge]);
        m.clues.forEach((_, i) => {
          expect(
            suspects(
              m.toys,
              m.clues.filter((__, j) => j !== i),
            ).length,
          ).toBeGreaterThan(1);
        });
        const smudge = m.toys.find((t) => t.id === m.smudge)!;
        for (const c of m.clues) expect(fits(smudge, c)).toBe(true);
        if (d !== 'hard') expect(m.clues.some((c) => c.not)).toBe(false);
        else expect(m.clues.some((c) => c.not)).toBe(true);
      }
    }
    // 900 mysteries: about 2.5 s alone, more when the whole suite runs at once.
  }, 20_000);
});

describe('passages', () => {
  it('are unique, short enough for their band, and have choices', () => {
    const ids = new Set(PASSAGES.map((p) => p.id));
    expect(ids.size).toBe(PASSAGES.length);
    for (const d of DIFFICULTIES) {
      const band = PASSAGES.filter((p) => p.band === d);
      expect(band.length).toBeGreaterThanOrEqual(LAD.clues[d] + LAD.extraBooks);
      for (const p of band) {
        const words = p.text.split(/\s+/).filter(Boolean).length;
        expect(words, p.id).toBeLessThanOrEqual(WORD_LIMIT[d]);
        expect(p.choices.length, p.id).toBeGreaterThanOrEqual(3);
        expect(new Set(p.choices).size, p.id).toBe(p.choices.length);
      }
    }
  });

  it('use no em dashes or ampersands', () => {
    for (const p of PASSAGES)
      for (const s of [p.title, p.text, p.question, ...p.choices]) expect(s).not.toMatch(/[—&]/);
  });
});

describe('a night', () => {
  it('starts at 9 PM with books spread through the halls', () => {
    const n = newNight('medium', 3);
    expect(clockText(n.minute)).toBe('9:00');
    expect(n.books).toHaveLength(LAD.clues.medium + LAD.extraBooks);
    expect(new Set(n.books.map((b) => b.passage)).size).toBe(n.books.length);
  });

  it('runs the clock to midnight in the real time for its difficulty', () => {
    let n = newNight('hard', 1);
    // Keep the hero safely up in the air so nothing bumps him.
    for (let t = 0; t < LAD.realMs.hard / 1000 - 1; t += 0.5) {
      n = step({ ...n, hero: { ...n.hero, safe: 99 } }, idle, 0.5).night;
    }
    expect(n.minute).toBeLessThan(LAD.endMin);
    n = step(n, idle, 2).night;
    expect(n.minute).toBe(LAD.endMin);
  });

  it('walks, jumps and lands', () => {
    let n = newNight('easy', 2);
    const x0 = n.hero.x;
    n = step(n, { ...idle, right: true }, 0.5).night;
    expect(n.hero.x).toBeGreaterThan(x0);
    const r = step(n, { ...idle, jump: true }, 0.016);
    expect(r.events.jumped).toBe(true);
    n = r.night;
    let landed = false;
    for (let i = 0; i < 120 && !landed; i++) {
      const s = step(n, idle, 0.016);
      n = s.night;
      landed = s.events.landed;
    }
    expect(landed).toBe(true);
    expect(n.hero.y).toBe(0);
  });

  it('a bump costs a few minutes and sits the hero down', () => {
    const n = newNight('easy', 4);
    const toy = n.toys[0]!;
    const placed = { ...n, hero: { ...n.hero, x: toy.x } };
    const r = step(placed, idle, 0.01);
    expect(r.events.bumped).toBe(true);
    expect(r.night.hero.stun).toBeGreaterThan(0);
    expect(r.night.minute).toBeGreaterThanOrEqual(LAD.startMin + LAD.cost.bump);
  });

  it('a photo puts the toy in the album and sends it away', () => {
    const n = newNight('medium', 5);
    const toy = n.toys[0]!;
    const near = { ...n, hero: { ...n.hero, x: toy.x - 200, facing: 1 as const } };
    const r = snap(near);
    expect(r.toy).toBe(toy.id);
    expect(r.night.photographed).toContain(toy.id);
    expect(r.night.toys[0]!.away).toBeGreaterThan(0);
    // Facing away, nothing is in view.
    const back = { ...n, hero: { ...n.hero, x: toy.x - 200, facing: -1 as const } };
    expect(snap(back).toy === toy.id).toBe(false);
  });

  it('right answers give clues in order; wrong ones cost time', () => {
    let n = newNight('easy', 6);
    const b = n.books[0]!;
    expect(bookInReach({ ...n, hero: { ...n.hero, x: b.x + 50 } })?.passage).toBe(b.passage);
    n = answer(n, b.passage, false);
    expect(n.found).toBe(0);
    expect(n.minute).toBe(LAD.startMin + LAD.cost.wrongAnswer);
    n = answer(n, b.passage, true);
    expect(n.found).toBe(1);
    expect(n.books[0]!.read).toBe(true);
  });

  it('naming the toy: a wrong one costs time, the right one wins', () => {
    let n = newNight('medium', 7);
    const wrong = n.mystery.toys.find((t) => t.id !== n.mystery.smudge)!.id;
    n = accuse(n, wrong);
    expect(n.won).toBe(false);
    expect(n.opened).toContain(wrong);
    n = accuse(n, n.mystery.smudge);
    expect(n.won).toBe(true);
    expect(nightStars(n)).toBe(2);
  });
});

describe('the save', () => {
  it('migrates junk to an empty save and keeps settings', () => {
    expect(migrateSave(null)).toEqual(emptySave());
    const s = migrateSave({
      nights: 3,
      catches: 9,
      settings: { difficulty: 'hard' },
      best: { easy: 7 },
    });
    expect(s.catches).toBe(3);
    expect(s.best.easy).toBe(3);
    expect(s.settings.difficulty).toBe('hard');
  });

  it('records a night', () => {
    const n = { ...accuse(newNight('easy', 8), newNight('easy', 8).mystery.smudge) };
    const s = afterNight(emptySave(), n, ['e-moon']);
    expect(s.nights).toBe(1);
    expect(s.catches).toBe(1);
    expect(s.best.easy).toBe(3);
    expect(s.seen).toEqual(['e-moon']);
  });
});
