import type { Screen } from '../App';
import type { LwhScreen } from '../games/long-way-home/LongWayHome';
import type { Profile } from '../games/long-way-home/save';
import { LOOK_PRESETS } from '../content/avatar';
import { getLevel } from '../content/levels';
import { planPage, updateWeakFacts, type Answer, type WeakFact } from '../game/adaptive';
import { CONFIG } from '../game/config';
import { generatePage } from '../game/problems';
import { planTrailPage } from '../game/trails';
import type { ProgressMap } from '../game/progress';
import { pageCoins } from '../game/rewards';
import { createRng } from '../game/rng';
import { evaluatePage } from '../game/scoring';
import { emptyStats, recordStats, type PlayerStats } from '../game/stats';
import { useSuite } from '../state/store';
import { DEFAULT_AUDIO, migrate } from '../state/schema';

/*
 * Dev-only shortcuts for checking screens (never in a production build). `#demo` opens the
 * game with two made-up players kept in memory (nothing is saved, so a real save in this
 * browser is untouched); `#demo/<screen>/<n>` opens a screen directly. Reload after changing
 * the hash.
 *
 *   #demo (main menu)  #demo/profiles  #demo/editor  #demo/new  #demo/map  #demo/map/3
 *   #demo/worlds/2  #demo/shop  #demo/stickers/2  #demo/page/12  #demo/results/9  #demo/retry/9  #demo/scene/16
 *   #demo/settings  #demo/settings/sam (a player's page)
 *   #demo/crunchy  #demo/crunchy/12  #demo/crunchy/12/primes (Crunchy Numbers: start, a board, a rule family)
 *   #demo/wagons  #demo/wagons/store  #demo/wagons/travel  #demo/wagons/stop/7  #demo/wagons/river/11
 *     #demo/wagons/hunt  #demo/wagons/map  #demo/wagons/event  #demo/wagons/end  (Western Wagons; add
 *     /easy, /medium or /hard last to pick the difficulty)
 *   #demo/magpie  #demo/magpie/europe/2 (Magpie on the Map: the Bureau, a region's case)
 *   #demo/library  #demo/library/intro  #demo/library/play  #demo/library/read  #demo/library/album
 *     #demo/library/caught  #demo/library/midnight  (Library After Dark; add /easy, /medium or /hard)
 *   #demo/chess  #demo/chess/play (a friend)  #demo/chess/easy (Rodney; or /medium, /hard)
 *     #demo/chess/play/f2f3,e7e5,g2g4 (after those moves), and the same for #demo/checkers
 *     and #demo/backgammon (its log: #demo/backgammon/easy/31,8.3,6.1,end)
 *   #demo/mahjong  #demo/mahjong/boards  #demo/mahjong/turtle (a layout, alone)
 *     #demo/mahjong/friend (in turns; or /easy, /medium, /hard against Rodney)
 *   #demo/page/12/blocks, #demo/page/3/mix, #demo/page/3/mix+blocks (Sam with those settings on)
 *   #demo/opening (the story opening, as the map's replay button plays it), #demo/map/1/new (Sam
 *     with nothing played: level 1 starts with the opening)
 *   #demo/page/30/addsub (Sam on "+ and − only"), #demo/worlds/5/home (Sam home, the Harder
 *     trail open), #demo/map/1/trail1 (Sam on the Harder trail); flags join with +
 */

/** Levels 1..`upTo` passed, with a mix of stars. */
function passed(upTo: number): ProgressMap {
  const progress: ProgressMap = {};
  for (let id = 1; id <= upTo; id++) {
    progress[id] = {
      bestStars: ([3, 2, 3, 1] as const)[id % 4] ?? 1,
      plays: 2,
      passes: 1,
      lastPlayedAt: 0,
    };
  }
  return progress;
}

const base = {
  createdAt: 0,
  autoSubmit: false,
  unlockAll: false,
  ratings: {},
  weakFacts: [],
  pageSeconds: CONFIG.pageSeconds,
  adapts: true,
  hardest: 1,
  mixMulDiv: false,
  blocks: false,
  blocksDelay: CONFIG.blocks.delaySeconds,
  stats: emptyStats(),
  addSubOnly: false,
  trail: 0,
  trailProgress: {},
};

/** Made-up pages on `levels` (a miss now and then), for the stats and the facts to practise. */
function history(levels: number[], age: number): { stats: PlayerStats; weakFacts: WeakFact[] } {
  const rng = createRng(7);
  let stats = emptyStats();
  let weakFacts: WeakFact[] = [];
  levels.forEach((id, i) => {
    const level = getLevel(id)!;
    const plan = planPage(level, { ...base, age }, rng);
    const problems = generatePage(level.skill, plan.count, rng, plan.difficulty);
    const answers: Answer[] = problems.map((problem) => {
      const miss = rng.next() < 0.12;
      return {
        problem,
        correct: !miss || rng.next() < 0.5,
        tries: miss ? 2 : 1,
        ms: 1500 + rng.next() * 4000,
      };
    });
    const now = Date.UTC(2026, 9, 1, 15) + i * 3_600_000 * 7;
    const evaluation = evaluatePage(answers, problems.length, 4 + rng.next() * 20);
    stats = recordStats(stats, id, evaluation, answers, now);
    weakFacts = updateWeakFacts(weakFacts, answers, now);
  });
  return { stats, weakFacts };
}

/**
 * A player as a v9 save stored them (the demo save goes through the real migration, which
 * marks the story opening seen for a player with progress).
 */
type DemoProfile = Omit<Profile, 'seenOpening'> & { createdAt: number; owned: string[] };

const SAM: DemoProfile = {
  ...base,
  ratedAge: 9,
  id: 'demo-sam',
  name: 'Sam',
  color: '#3a86ff',
  look: LOOK_PRESETS[0]!,
  age: 9,
  ...history([12, 13, 13, 14, 15, 16, 17, 18, 18, 19, 20, 20], 9),
  progress: passed(19),
  coins: 640,
  owned: ['explorer-hat', 'leaf-cape', 'star-cape', 'backpack', 'fox'],
  gear: { hat: 'explorer-hat', cape: 'star-cape', pet: 'fox' },
};

const AVA: DemoProfile = {
  ...base,
  ratedAge: 6,
  id: 'demo-ava',
  name: 'Ava',
  color: '#ff70a6',
  look: LOOK_PRESETS[1]!,
  age: 6,
  progress: passed(3),
  coins: 45,
  owned: ['bandana'],
  gear: { hat: 'bandana' },
};

/** A finished page of `levelId` for Sam: a clean pass, or a page that needs a retry. */
function results(levelId: number, pass: boolean): LwhScreen {
  const level = getLevel(levelId) ?? getLevel(1)!;
  const rng = createRng(levelId);
  const plan = planPage(level, SAM, rng);
  const problems = generatePage(level.skill, plan.count, rng, plan.difficulty);
  const answers: Answer[] = problems.map((problem, i) => ({
    problem,
    correct: pass || i % 2 === 0,
    tries: pass ? 1 : 2,
    ms: 2500,
  }));
  const evaluation = evaluatePage(answers, problems.length, pass ? 18 : 0);
  const reward = pageCoins(answers, evaluation, SAM.progress[level.id], level.boss);
  return { name: 'results', levelId: level.id, evaluation, reward, newSticker: pass };
}

/** The screen a `#demo/...` hash asks for. */
function screenFor(hash: string, sam: Profile): Screen {
  const [, name = 'menu', arg] = hash.split('/');
  const game = (devStart: LwhScreen): Screen => ({ name: 'game', id: 'long-way-home', devStart });
  const n = arg === undefined ? undefined : Number(arg);
  const levelId = n ?? 1;
  switch (name) {
    case 'profiles':
      return { name: 'players' };
    case 'editor':
      return { name: 'editPlayer', playerId: SAM.id };
    case 'new':
      return { name: 'editPlayer' };
    case 'shop':
      return { name: 'shop' };
    case 'settings':
      return { name: 'settings', playerId: arg ? `demo-${arg}` : undefined };
    case 'map':
      return game({ name: 'map', worldId: n });
    case 'worlds':
      return game({ name: 'worlds', from: n });
    case 'stickers':
      return game({ name: 'stickers', worldId: n ?? 1 });
    case 'page': {
      const level = getLevel(levelId) ?? getLevel(1)!;
      return game({
        name: 'page',
        levelId: level.id,
        attempt: 1,
        plan: planTrailPage(level, sam, createRng(1)).plan,
      });
    }
    case 'results':
      return game(results(levelId, true));
    case 'retry':
      return game(results(levelId, false));
    case 'scene':
      return game({ name: 'scene', levelId });
    case 'opening':
      return game({ name: 'opening' });
    case 'crunchy': {
      // #demo/crunchy (its start screen), #demo/crunchy/12 (board 12), #demo/crunchy/12/primes.
      const family = hash.split('/')[3];
      return n === undefined
        ? { name: 'game', id: 'crunchy-numbers' }
        : { name: 'game', id: 'crunchy-numbers', devStart: { board: n, family, seed: 7 } };
    }
    case 'wagons': {
      // #demo/wagons (title), #demo/wagons/<screen>[/<stop>][/<difficulty>].
      const parts = hash.split('/').slice(2);
      const screen = parts[0];
      const stop = parts.find((p) => /^[0-9]+$/.test(p));
      const difficulty = parts.find((p) => p === 'easy' || p === 'medium' || p === 'hard');
      return screen
        ? {
            name: 'game',
            id: 'western-wagons',
            devStart: { screen, stop: stop ? Number(stop) : undefined, difficulty },
          }
        : { name: 'game', id: 'western-wagons' };
    }
    case 'magpie': {
      // #demo/magpie (the Bureau), #demo/magpie/europe/2 (that region's case 2, a fixed seed).
      const caseNo = Number(hash.split('/')[3] ?? 1);
      return arg === undefined
        ? { name: 'game', id: 'magpie-map' }
        : { name: 'game', id: 'magpie-map', devStart: { region: arg, caseNo, seed: 7 } };
    }
    case 'library': {
      // #demo/library (title), #demo/library/<screen>[/<difficulty>].
      const parts = hash.split('/').slice(2);
      const difficulty = parts.find((p) => p === 'easy' || p === 'medium' || p === 'hard');
      return parts[0]
        ? { name: 'game', id: 'library-after-dark', devStart: { screen: parts[0], difficulty } }
        : { name: 'game', id: 'library-after-dark' };
    }
    case 'chess':
    case 'checkers':
    case 'backgammon':
      // #demo/chess (its start screen), #demo/chess/play (a friend) or /easy, /medium, /hard
      // (Rodney), then the moves so far: #demo/chess/easy/e2e4,e7e5.
      return {
        name: 'game',
        id: name,
        devStart: arg
          ? {
              moves: hash.split('/')[3]?.split(',').filter(Boolean) ?? [],
              level: arg === 'play' ? undefined : arg,
            }
          : undefined,
      };
    case 'mahjong': {
      // #demo/mahjong (start), /boards, /<layout> (alone), /friend, /easy, /medium or /hard.
      const turns = ['friend', 'easy', 'medium', 'hard'].includes(arg ?? '');
      return {
        name: 'game',
        id: name,
        devStart: arg
          ? { layout: turns ? undefined : arg, level: turns ? arg : undefined, seed: 7 }
          : undefined,
      };
    }
    default:
      return { name: 'menu' };
  }
}

/** Puts the demo players in the store (in memory only) and returns the screen to open. */
export function startDemo(hash: string): Screen {
  // A fourth part turns settings on for Sam: `blocks`, `mix` or `mix+blocks`.
  const flags = hash.split('/')[3] ?? '';
  const home = flags.includes('home') || flags.includes('trail');
  const trail = flags.includes('trail2') ? 2 : flags.includes('trail1') ? 1 : 0;
  // `new`: Sam has played nothing yet, so level 1 starts with the story opening.
  const fresh = flags.includes('new');
  const sam = {
    ...SAM,
    blocks: flags.includes('blocks'),
    mixMulDiv: flags.includes('mix'),
    addSubOnly: flags.includes('addsub'),
    progress: fresh ? {} : home ? passed(40) : SAM.progress,
    trail,
    trailProgress: (trail === 2
      ? { 1: passed(40) }
      : trail === 1
        ? { 1: passed(4) }
        : {}) as Record<number, ProgressMap>,
  };
  const data = migrate({
    version: 9,
    profiles: [sam, AVA],
    lastProfileId: SAM.id,
    audio: DEFAULT_AUDIO,
  });
  useSuite.setState({ status: 'ready', persist: false, data, activePlayerId: SAM.id });
  return screenFor(hash, { ...sam, seenOpening: !fresh });
}
