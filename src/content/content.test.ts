import { describe, expect, it } from 'vitest';
import { OBSTACLES } from '../art/obstacles/registry';
import { WORLD_ART } from '../art/worlds/registry';
import { getCutScene } from './cutscenes';
import { CONFIG } from '../game/config';
import { HOME_LEVEL, isBonusLevel, LEVELS, TRAILS, WORLDS, type LevelDef } from './levels';
import { SHOP_ITEMS } from './shop';
import { SKILL_AGE } from './skills';
import { getSticker } from './stickers';
import { isMix, MIXES, type BaseSkillId, type SkillId } from '../game/problems';

/** A level row's numbers and caption. */
function expectSaneRow(level: LevelDef) {
  expect(SKILL_AGE[level.skill], 'an age in content/skills.ts').toBeGreaterThan(0);
  const [fewest, most] = level.problems;
  expect(fewest).toBeGreaterThan(0);
  expect(most).toBeGreaterThanOrEqual(fewest);
  const [low, high] = level.band;
  expect(low).toBeGreaterThanOrEqual(0);
  expect(high).toBeGreaterThan(low);
  expect(high).toBeLessThanOrEqual(1);
  // Captions stay short: gameplay must never depend on reading.
  expect(level.caption.length).toBeLessThanOrEqual(24);
}

/** Everything a world and its levels need: a new world fails here until it has all of it. */
describe('content', () => {
  it('numbers worlds and levels 1, 2, 3… in play order', () => {
    expect(WORLDS.map((w) => w.id)).toEqual(WORLDS.map((_, i) => i + 1));
    expect(LEVELS.map((l) => l.id)).toEqual(LEVELS.map((_, i) => i + 1));
    const worlds = LEVELS.map((l) => l.world);
    expect(worlds).toEqual([...worlds].sort((a, b) => a - b));
  });

  it.each(WORLDS.map((w) => [w.id, w] as const))(
    'world %s has its art, levels and a boss at the end',
    (_, world) => {
      expect(WORLD_ART[world.id], 'an entry in art/worlds/registry.ts').toBeDefined();
      const levels = LEVELS.filter((l) => l.world === world.id);
      expect(levels.length).toBeGreaterThan(0);
      expect(levels.filter((l) => l.boss)).toEqual([levels.at(-1)]);
    },
  );

  it.each(LEVELS.map((l) => [l.id, l] as const))(
    'level %s has a scene, a sticker, a skill age and sane numbers',
    (_, level) => {
      const scene = getCutScene(level.id);
      expect(scene, 'a script in content/cutscenes/').toBeDefined();
      expect(OBSTACLES[scene!.obstacle], 'art in art/obstacles/').toBeDefined();
      expect(getSticker(level.id), 'a row in content/stickers.ts').toBeDefined();
      expectSaneRow(level);
    },
  );

  describe('World 6, the Hometown Fair (a bonus world after home)', () => {
    const fair = LEVELS.filter((l) => l.world === 6);
    const baseSkills = (skill: SkillId): readonly BaseSkillId[] =>
      isMix(skill) ? MIXES[skill] : [skill];

    it('comes after home, 41 to 48, with its boss last', () => {
      expect(WORLDS.at(-1)).toEqual({ id: 6, name: 'Hometown Fair' });
      expect(fair.map((l) => l.id)).toEqual([41, 42, 43, 44, 45, 46, 47, 48]);
      expect(fair.every((l) => isBonusLevel(l.id))).toBe(true);
      expect(fair.filter((l) => l.boss)).toEqual([fair.at(-1)]);
    });

    it('plays fractions of a number; + and − only keeps halves and swaps the rest', () => {
      for (const l of fair) {
        expect(baseSkills(l.skill).every((s) => s.endsWith('-of'))).toBe(true);
        if (l.skill === 'half-of') expect(l.addSub).toBeUndefined();
        else {
          expect(l.addSub, `level ${l.id}`).toBeDefined();
          expect(baseSkills(l.addSub!.skill).some((s) => /of$|mul|div/.test(s))).toBe(false);
        }
      }
    });
  });

  it('has home at level 40, the last boss of the trip, with only bonus levels after it', () => {
    const home = LEVELS.find((l) => l.id === HOME_LEVEL);
    expect(home?.boss).toBe(true);
    expect(home?.obstacle).toBe('Home');
    expect(LEVELS.filter((l) => !isBonusLevel(l.id))).toHaveLength(HOME_LEVEL);
  });

  it('has a name and icon for every trail', () => {
    expect(TRAILS).toHaveLength(CONFIG.trails.list.length);
  });

  it('has shop items with unique ids and a price', () => {
    expect(new Set(SHOP_ITEMS.map((i) => i.id)).size).toBe(SHOP_ITEMS.length);
    for (const item of SHOP_ITEMS) expect(item.price, item.id).toBeGreaterThan(0);
  });
});
