import { describe, expect, it } from 'vitest';
import { getLevel, HOME_LEVEL, isBonusLevel, LEVELS } from '../content/levels';
import type { AdaptiveState } from './adaptive';
import { CONFIG } from './config';
import { FRACTION_SKILLS, generatePage, skillCovers, type BaseSkillId } from './problems';
import type { LevelProgress, ProgressMap } from './progress';
import { createRng } from './rng';
import {
  clampTrail,
  isTrailOpen,
  type PlayOptions,
  planTrailPage,
  playedLevel,
  stretchFor,
  TRAIL_COUNT,
  trailSeconds,
} from './trails';

const MUL_DIV: BaseSkillId[] = [...CONFIG.mulDiv.skills];
const hasMulDiv = (skill: Parameters<typeof skillCovers>[0]) =>
  MUL_DIV.some((s) => skillCovers(skill, s));
/** × and ÷, or fractions of a number (sharing): what "+ and − only" swaps out (halves stay). */
const swapped = (skill: Parameters<typeof skillCovers>[0]) =>
  hasMulDiv(skill) || (skill !== 'half-of' && FRACTION_SKILLS.some((s) => skillCovers(skill, s)));
const state = (over: Partial<AdaptiveState & PlayOptions> = {}) => ({
  age: 9,
  ratings: {},
  weakFacts: [],
  addSubOnly: false,
  trail: 0,
  ...over,
});

describe('"+ and − only"', () => {
  it('every level is playable without × or ÷', () => {
    for (const level of LEVELS) {
      const played = playedLevel(level, { addSubOnly: true, trail: 0 });
      expect(hasMulDiv(played.skill), `level ${level.id}`).toBe(false);
      expect(played.id).toBe(level.id);
      expect(played.obstacle).toBe(level.obstacle);
    }
  });

  it('changes only the levels that have × or ÷', () => {
    for (const level of LEVELS) {
      expect(level.addSub !== undefined, `level ${level.id}`).toBe(swapped(level.skill));
    }
    expect(playedLevel(getLevel(3)!, { addSubOnly: true, trail: 0 })).toEqual(getLevel(3));
    expect(playedLevel(getLevel(30)!, { addSubOnly: false, trail: 0 })).toEqual(getLevel(30));
  });

  it('keeps × and ÷ out of every page, even with "× and ÷ in every page" on', () => {
    for (const level of LEVELS) {
      const s = state({ addSubOnly: true, mixMulDiv: true, trail: 2 });
      const { level: played, plan } = planTrailPage(level, s, createRng(level.id));
      const page = generatePage(
        played.skill,
        plan.count,
        createRng(1),
        plan.difficulty,
        plan.weak,
        plan.mix,
      );
      expect(
        page.filter((p) => p.op === '×' || p.op === '÷'),
        `level ${level.id}`,
      ).toEqual([]);
    }
  });
});

describe('harder trails', () => {
  const level = getLevel(10)!;

  it('the first trail plays the level as written', () => {
    expect(playedLevel(level, { addSubOnly: false, trail: 0 })).toEqual(level);
    expect(trailSeconds(60, 0)).toBe(60);
    expect(stretchFor(level, { addSubOnly: false, trail: 0 })).toBeUndefined();
  });

  it('later trails raise the band and lengthen the page, within 0..1', () => {
    for (let trail = 1; trail < TRAIL_COUNT; trail++) {
      for (const l of LEVELS) {
        const played = playedLevel(l, { addSubOnly: false, trail });
        expect(played.band[1]).toBeLessThanOrEqual(1);
        expect(played.band[0]).toBeLessThan(played.band[1]);
        expect(played.band[0]).toBeGreaterThan(l.band[0]);
        expect(played.problems[0]).toBeGreaterThan(l.problems[0]);
      }
    }
  });

  it('the last trail has a shorter timer', () => {
    expect(trailSeconds(60, TRAIL_COUNT - 1)).toBeLessThan(60);
    expect(trailSeconds(60, 1)).toBe(60);
  });

  it('mixes in problems from the level a world ahead, but not on the last world', () => {
    const stretch = stretchFor(getLevel(4)!, { addSubOnly: false, trail: 1 });
    expect(stretch?.skills).toEqual([getLevel(12)!.skill]);
    expect(stretchFor(getLevel(33)!, { addSubOnly: false, trail: 1 })).toBeUndefined();
    // "+ and − only" looks ahead at the swapped level; a mix stretches into its parts.
    const swapped = stretchFor(getLevel(24)!, { addSubOnly: true, trail: 1 })!;
    expect(swapped.skills).toContain('add-3digit');
    const { plan } = planTrailPage(getLevel(4)!, state({ trail: 1 }), createRng(1));
    expect(plan.mix?.skills.map((s) => s.skill)).toEqual(['sub-within-20']);
    expect(plan.mix!.count).toBe(Math.round(plan.count * 0.3));
  });

  it('caps × and ÷ plus stretch at the max share', () => {
    const s = state({ trail: 1, mixMulDiv: true });
    const { plan } = planTrailPage(getLevel(4)!, s, createRng(1));
    expect(plan.mix!.count).toBe(Math.round(plan.count * CONFIG.trails.maxMixShare));
  });

  it('never stretches past home (into or from a bonus world)', () => {
    for (const trail of [1, TRAIL_COUNT - 1]) {
      for (const level of LEVELS) {
        const stretch = stretchFor(level, { addSubOnly: false, trail });
        const ahead = level.id + CONFIG.trails.stretchAhead;
        if (isBonusLevel(level.id) || isBonusLevel(ahead)) expect(stretch).toBeUndefined();
        else expect(stretch?.skills.length).toBeGreaterThan(0);
      }
    }
  });

  it('opens the next trail at home (level 40), whatever comes after it', () => {
    const passed: LevelProgress = { bestStars: 1, plays: 1, passes: 1, lastPlayedAt: 0 };
    const allButHome: ProgressMap = {};
    for (const l of LEVELS) if (l.id !== HOME_LEVEL) allButHome[l.id] = passed;
    expect(isTrailOpen(1, () => allButHome)).toBe(false);
    expect(isTrailOpen(1, () => ({ [HOME_LEVEL]: passed }))).toBe(true);
  });

  it('opens a trail once the one before it reaches home', () => {
    const home: ProgressMap = { 40: { bestStars: 1, plays: 1, passes: 1, lastPlayedAt: 0 } };
    const maps: ProgressMap[] = [home, {}, {}];
    expect(isTrailOpen(0, () => ({}))).toBe(true);
    expect(isTrailOpen(1, (t) => maps[t]!)).toBe(true);
    expect(isTrailOpen(2, (t) => maps[t]!)).toBe(false);
    expect(isTrailOpen(TRAIL_COUNT, () => home)).toBe(false);
  });

  it('cleans up a stored trail number', () => {
    expect(clampTrail(1)).toBe(1);
    expect(clampTrail(TRAIL_COUNT)).toBe(0);
    expect(clampTrail('2')).toBe(0);
    expect(clampTrail(-1)).toBe(0);
  });
});
