import { describe, expect, it } from 'vitest';
import { DEFAULT_AUDIO, migrate, NewerSaveError, SAVE_VERSION, type SaveData } from './schema';
import { DEFAULT_LOOK, LOOK_PRESETS } from '../content/avatar';
import { CONFIG } from '../game/config';
import type { LwhSave } from '../games/long-way-home/save';

/** Each player with their A Long Way Home save: the shape a v9 profile had. */
const profiles = (out: SaveData) =>
  out.players.map((p) => ({
    ...p,
    ...(out.games['long-way-home']!.players[p.id] as LwhSave),
  }));

describe('migrate', () => {
  it('returns an empty save for nothing or junk', () => {
    const empty = migrate(undefined);
    expect(empty).toMatchObject({ version: SAVE_VERSION, players: [], lastPlayerId: null });
    expect(empty.games['long-way-home']).toEqual({ version: 1, players: {} });
    expect(migrate('hello')).toEqual(empty);
    expect(migrate([])).toEqual(empty);
    expect(migrate({ version: 0 })).toEqual(empty);
  });

  it('refuses saves from a newer app version', () => {
    expect(() => migrate({ version: SAVE_VERSION + 1, profiles: [] })).toThrow(NewerSaveError);
  });

  it('splits a v9 save into players and their A Long Way Home saves, losing nothing', () => {
    const save = {
      version: 9,
      lastProfileId: 'a',
      audio: { sound: 3, music: 0, muted: true },
      profiles: [
        {
          id: 'a',
          name: 'Sam',
          color: '#123456',
          createdAt: 5,
          autoSubmit: true,
          unlockAll: true,
          age: 9,
          ratings: { doubles: 0.4, 'add-within-5': 1 },
          weakFacts: [
            {
              problem: {
                a: 7,
                op: '+',
                b: 8,
                result: 15,
                unknown: 'result',
                answer: 15,
                key: '7+8',
                skill: 'add-within-20',
              },
              misses: 2,
              streak: 1,
              lastSeen: 50,
            },
          ],
          progress: { 1: { bestStars: 2, plays: 3, passes: 1, lastPlayedAt: 9 } },
          coins: 42,
          owned: ['bandana', 'puppy'],
          gear: { hat: 'bandana', pet: 'puppy' },
          pageSeconds: 90,
          adapts: false,
          hardest: 0.5,
          mixMulDiv: true,
          blocks: true,
          blocksDelay: 10,
          stats: {
            skills: { doubles: { answered: 10, right: 9, firstTry: 7, ms: 31000 } },
            recent: [{ at: 9, level: 1, right: 9, total: 10, stars: 2, passed: true, seconds: 41 }],
          },
        },
      ],
    };
    const out = migrate(structuredClone(save));
    expect(out.lastPlayerId).toBe('a');
    expect(out.audio).toEqual(save.audio);
    expect(profiles(out)).toEqual([
      {
        ...save.profiles[0],
        ratedAge: 9,
        addSubOnly: false,
        trail: 0,
        trailProgress: {},
        seenOpening: true,
        look: DEFAULT_LOOK,
      },
    ]);
    // The shared math stats start from the old stats and missed facts.
    expect(out.facts.a).toEqual({
      families: { add: { answered: 10, right: 9, firstTry: 7, ms: 31000 } },
      missed: { '7 + 8 = 15': { family: 'add', misses: 2, lastSeen: 50 } },
    });
    // Loading the new save again changes nothing.
    expect(migrate(structuredClone(out))).toEqual(out);
  });

  it('migrates a v1 save: players wait for Enter', () => {
    const out = migrate({
      version: 1,
      lastProfileId: 'a',
      profiles: [{ id: 'a', name: 'Sam', color: '#123456', createdAt: 5, progress: {} }],
    });
    expect(out.version).toBe(SAVE_VERSION);
    expect(out.lastPlayerId).toBe('a');
    expect(profiles(out)[0]).toMatchObject({
      autoSubmit: false,
      unlockAll: false,
      age: null,
      ratings: {},
      weakFacts: [],
    });
  });

  it('migrates a v2 save: no age yet, ratings start empty', () => {
    const out = migrate({
      version: 2,
      lastProfileId: null,
      profiles: [{ id: 'a', name: 'Sam', autoSubmit: true, progress: {} }],
    });
    expect(profiles(out)[0]).toMatchObject({ autoSubmit: true, age: null, ratings: {} });
  });

  it('migrates a v3 save: levels still unlock in order', () => {
    const out = migrate({
      version: 3,
      lastProfileId: null,
      profiles: [{ id: 'a', name: 'Sam', autoSubmit: true, age: 6, progress: {} }],
    });
    expect(out.version).toBe(SAVE_VERSION);
    expect(profiles(out)[0]).toMatchObject({ autoSubmit: true, age: 6, unlockAll: false });
  });

  it('migrates a v4 save: no coins, nothing bought or worn', () => {
    const out = migrate({
      version: 4,
      lastProfileId: null,
      profiles: [{ id: 'a', name: 'Sam', unlockAll: true, progress: {} }],
    });
    expect(profiles(out)[0]).toMatchObject({ unlockAll: true, coins: 0, owned: [], gear: {} });
  });

  it('migrates a v5 save: the sound starts at the default volumes', () => {
    const out = migrate({ version: 5, lastProfileId: null, profiles: [] });
    expect(out.audio).toEqual(DEFAULT_AUDIO);
  });

  it('migrates a v6 save: the standard timer, adapting, no ceiling, no stats yet', () => {
    const out = migrate({ version: 6, profiles: [{ id: 'a', name: 'Sam', progress: {} }] });
    expect(profiles(out)[0]).toMatchObject({
      pageSeconds: 60,
      adapts: true,
      hardest: 1,
      stats: { skills: {}, recent: [] },
    });
  });

  it('migrates a v7 save: × and ÷ stay in their levels, no blocks', () => {
    const out = migrate({ version: 7, profiles: [{ id: 'a', name: 'Sam', progress: {} }] });
    expect(profiles(out)[0]).toMatchObject({ mixMulDiv: false, blocks: false });
  });

  it('migrates a v8 save: blocks wait the default time', () => {
    const out = migrate({ version: 8, profiles: [{ id: 'a', name: 'Sam', blocks: true }] });
    expect(profiles(out)[0]).toMatchObject({
      blocks: true,
      blocksDelay: CONFIG.blocks.delaySeconds,
    });
  });

  it('cleans up damaged player settings and stats', () => {
    const out = migrate({
      version: 7,
      profiles: [
        {
          id: 'a',
          name: 'Sam',
          pageSeconds: 75,
          adapts: 'no',
          hardest: 7,
          mixMulDiv: 'yes',
          blocks: 1,
          blocksDelay: 7,
          stats: {
            skills: {
              doubles: { answered: 4, right: 9, firstTry: 5, ms: -3 },
              nonsense: { answered: 1 },
              'make-10': { answered: 0 },
            },
            recent: [{ level: 2, total: 5, right: 8, stars: 9 }, { level: 'x' }, null],
          },
        },
        { id: 'b', name: 'Kim', stats: 'junk' },
      ],
    });
    const [a, b] = profiles(out);
    expect(a).toMatchObject({
      pageSeconds: 60,
      adapts: true,
      hardest: 1,
      mixMulDiv: false,
      blocks: false,
      blocksDelay: CONFIG.blocks.delaySeconds,
    });
    expect(a!.stats.skills).toEqual({ doubles: { answered: 4, right: 4, firstTry: 4, ms: 0 } });
    expect(a!.stats.recent).toEqual([
      { at: 0, level: 2, right: 5, total: 5, stars: 0, passed: false, seconds: 0 },
    ]);
    expect(b!.stats).toEqual({ skills: {}, recent: [] });
  });

  it('cleans up damaged sound settings', () => {
    expect(migrate({ version: 6, profiles: [], audio: 'loud' }).audio).toEqual(DEFAULT_AUDIO);
    const out = migrate({ version: 6, profiles: [], audio: { sound: 7, music: 1, muted: 'yes' } });
    expect(out.audio).toEqual({ sound: DEFAULT_AUDIO.sound, music: 1, muted: false });
  });

  it('drops bad coins, unknown items, and gear that is not owned or in the wrong slot', () => {
    const out = migrate({
      version: 5,
      profiles: [
        {
          id: 'a',
          name: 'Sam',
          coins: 12.8,
          owned: ['bandana', 'bandana', 'jetski', 7, 'puppy'],
          gear: { hat: 'puppy', cape: 'star-cape', pet: 'puppy', pack: 'jetski' },
        },
        { id: 'b', name: 'Kim', coins: -5, owned: 'bandana', gear: 'x' },
      ],
    });
    const [a, b] = profiles(out);
    expect(a).toMatchObject({ coins: 12, owned: ['bandana', 'puppy'], gear: { pet: 'puppy' } });
    expect(b).toMatchObject({ coins: 0, owned: [], gear: {} });
  });

  it('drops bad ages, ratings and weak facts', () => {
    const fact = (over: object) => ({
      problem: {
        a: 2,
        op: '+',
        b: 3,
        result: 5,
        unknown: 'result',
        answer: 5,
        key: '2+3',
        skill: 'add-within-5',
        ...over,
      },
      misses: 1,
      streak: 0,
      lastSeen: 1,
    });
    const out = migrate({
      version: 3,
      profiles: [
        {
          id: 'a',
          name: 'Sam',
          age: 42,
          ratings: { doubles: 7, nonsense: 0.5, 'make-10': 'x', 'add-within-10': 0.25 },
          weakFacts: [
            fact({}),
            fact({ result: 6 }),
            fact({ skill: 'world1-review' }),
            fact({ a: -1 }),
            fact({ a: 7, op: '×', b: 8, result: 56, answer: 56, key: '7×8', skill: 'mul-6-9' }),
            fact({ a: 7, op: '×', b: 8, result: 54, answer: 54, key: '7×8', skill: 'mul-6-9' }),
            fact({ a: 56, op: '÷', b: 8, result: 7, answer: 7, key: '56÷8', skill: 'div-6-9' }),
            fact({
              a: 13,
              op: '−',
              b: 5,
              result: 9,
              answer: 9,
              key: '13−5',
              skill: 'sub-within-20',
            }),
            // Fractions of a number (M15): ¾ of 12 = 9 is kept with its denominator.
            fact({
              a: 3,
              op: 'of',
              b: 12,
              den: 4,
              result: 9,
              answer: 9,
              key: '3/4of12',
              skill: 'part-of',
            }),
            // Wrong answer, no denominator, an odd denominator, a whole that doesn't share evenly.
            fact({
              a: 3,
              op: 'of',
              b: 12,
              den: 4,
              result: 8,
              answer: 8,
              key: '3/4of12',
              skill: 'part-of',
            }),
            fact({ a: 1, op: 'of', b: 12, result: 6, answer: 6, key: '1/2of12', skill: 'half-of' }),
            fact({
              a: 1,
              op: 'of',
              b: 14,
              den: 7,
              result: 2,
              answer: 2,
              key: '1/7of14',
              skill: 'half-of',
            }),
            fact({
              a: 1,
              op: 'of',
              b: 10,
              den: 4,
              result: 2.5,
              answer: 2.5,
              key: 'x',
              skill: 'quarter-of',
            }),
            null,
          ],
        },
      ],
    });
    const [p] = profiles(out);
    expect(p!.age).toBeNull();
    expect(p!.ratings).toEqual({ doubles: 1, 'add-within-10': 0.25 });
    expect(p!.weakFacts.map((w) => w.problem.key)).toEqual(['2+3', '7×8', '56÷8', '3/4of12']);
    expect(p!.weakFacts[3]!.problem.den).toBe(4);
    expect(p!.weakFacts[0]!.problem).not.toHaveProperty('den');
  });

  it('drops damaged profiles and progress entries', () => {
    const out = migrate({
      version: 1,
      lastProfileId: 'gone',
      profiles: [
        null,
        { id: 7, name: 'bad id' },
        {
          id: 'b',
          name: 'A very long name indeed',
          progress: {
            1: { bestStars: 9, plays: -2, passes: 'x' },
            abc: { bestStars: 1 },
            2: 'nope',
          },
        },
      ],
    });
    expect(out.lastPlayerId).toBeNull();
    expect(profiles(out)).toHaveLength(1);
    const [p] = profiles(out);
    expect(p!.name).toBe('A very long ');
    expect(p!.color).toBe('#e63946');
    expect(p!.progress).toEqual({ 1: { bestStars: 0, plays: 0, passes: 0, lastPlayedAt: 0 } });
  });

  describe('v10, the suite', () => {
    const v10 = () =>
      migrate({
        version: 9,
        lastProfileId: 'a',
        profiles: [{ id: 'a', name: 'Sam', age: 9, coins: 5, progress: {} }],
      });

    it('gives a game a save for a player who has none', () => {
      const raw = structuredClone(v10()) as unknown as Record<string, unknown>;
      raw.games = {};
      const out = migrate(raw);
      expect(out.games['long-way-home']!.players.a).toMatchObject({ ratedAge: 9, progress: {} });
    });

    it('keeps a game this app does not know, minus players who are gone', () => {
      const raw = structuredClone(v10()) as unknown as Record<string, unknown>;
      raw.games = {
        ...(raw.games as object),
        'future-game': { version: 3, players: { a: { score: 7 }, gone: { score: 1 } } },
      };
      expect(migrate(raw).games['future-game']).toEqual({
        version: 3,
        players: { a: { score: 7 } },
      });
    });

    it('an older Long Way Home save gets all four operations and the first trail', () => {
      const raw = structuredClone(v10()) as unknown as {
        games: Record<string, { players: Record<string, Record<string, unknown>> }>;
      };
      const lwh = raw.games['long-way-home']!.players.a!;
      delete lwh.addSubOnly;
      delete lwh.trail;
      delete lwh.trailProgress;
      expect(migrate(raw).games['long-way-home']!.players.a).toMatchObject({
        addSubOnly: false,
        trail: 0,
        trailProgress: {},
      });
    });

    it('the story opening: plays for a new player, not for one already on the way', () => {
      // v10() has no progress, so its player hasn't seen the opening yet.
      expect(migrate(v10()).games['long-way-home']!.players.a).toMatchObject({
        seenOpening: false,
      });
      const raw = structuredClone(v10()) as unknown as {
        games: Record<string, { players: Record<string, Record<string, unknown>> }>;
      };
      const lwh = raw.games['long-way-home']!.players.a!;
      delete lwh.seenOpening;
      lwh.progress = { 1: { bestStars: 2, plays: 1, passes: 1, lastPlayedAt: 4 } };
      expect(migrate(structuredClone(raw)).games['long-way-home']!.players.a).toMatchObject({
        seenOpening: true,
      });
      // A stored answer wins, and junk counts as not stored.
      lwh.seenOpening = false;
      expect(migrate(structuredClone(raw)).games['long-way-home']!.players.a).toMatchObject({
        seenOpening: false,
      });
      lwh.seenOpening = 'yes';
      expect(migrate(structuredClone(raw)).games['long-way-home']!.players.a).toMatchObject({
        seenOpening: true,
      });
    });

    it('keeps the trails and cleans up damaged ones', () => {
      const raw = structuredClone(v10()) as unknown as {
        games: Record<string, { players: Record<string, Record<string, unknown>> }>;
      };
      const good = { 3: { bestStars: 2, plays: 1, passes: 1, lastPlayedAt: 4 } };
      Object.assign(raw.games['long-way-home']!.players.a!, {
        addSubOnly: true,
        trail: 2,
        trailProgress: { 1: good, 2: 'junk', 7: good },
      });
      expect(migrate(raw).games['long-way-home']!.players.a).toMatchObject({
        addSubOnly: true,
        trail: 2,
        trailProgress: { 1: good },
      });
      raw.games['long-way-home']!.players.a!.trail = 9;
      expect(migrate(raw).games['long-way-home']!.players.a).toMatchObject({ trail: 0 });
    });

    it("refuses a game's save from a newer version", () => {
      const raw = structuredClone(v10()) as unknown as {
        games: Record<string, { version: number }>;
      };
      raw.games['long-way-home']!.version = 99;
      expect(() => migrate(raw)).toThrow(NewerSaveError);
    });

    it('gives a v10 player the default look, the hero they already had (v11)', () => {
      const out = migrate(structuredClone(v10()));
      expect(
        out.players.every((p) => JSON.stringify(p.look) === JSON.stringify(DEFAULT_LOOK)),
      ).toBe(true);
    });

    it('keeps a saved look, and swaps a damaged part for the default one', () => {
      const look = LOOK_PRESETS[4]!;
      const out = migrate({
        version: 11,
        players: [
          { id: 'a', name: 'Sam', look },
          { id: 'b', name: 'Ava', look: { ...look, hairStyle: 'mohawk', eyes: 7, glasses: 'yes' } },
        ],
      });
      expect(out.players[0]!.look).toEqual(look);
      expect(out.players[1]!.look).toEqual({
        ...look,
        hairStyle: DEFAULT_LOOK.hairStyle,
        eyes: DEFAULT_LOOK.eyes,
        glasses: DEFAULT_LOOK.glasses,
      });
    });

    it('cleans up damaged players, facts and game slots', () => {
      const out = migrate({
        version: 10,
        lastPlayerId: 'x',
        players: [{ id: 'a', name: 'Sam', coins: 'lots' }, { id: 'a', name: 'Dup' }, 'junk'],
        facts: {
          a: { families: { add: { answered: 2, right: 5 } }, missed: { '1 + 1 = 2': 'x' } },
        },
        games: { 'long-way-home': 'broken' },
      });
      expect(out.players).toHaveLength(1);
      expect(out.players[0]).toMatchObject({ name: 'Sam', coins: 0 });
      expect(out.lastPlayerId).toBeNull();
      expect(out.facts.a).toEqual({
        families: { add: { answered: 2, right: 2, firstTry: 0, ms: 0 } },
        missed: {},
      });
      expect(out.games['long-way-home']!.players.a).toMatchObject({ progress: {} });
    });
  });
});
