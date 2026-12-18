import { useCallback, useMemo, useState } from 'react';
import { avatarForProfile } from '../../art/hero/avatar';
import { getCutScene } from '../../content/cutscenes';
import { getLevel, HOME_LEVEL } from '../../content/levels';
import { applyPage, type Answer, type PagePlan } from '../../game/adaptive';
import type { SkillId } from '../../game/problems';
import { isUnlocked, recordPlay } from '../../game/progress';
import { pageCoins, type CoinReward } from '../../game/rewards';
import { createRng, randomSeed } from '../../game/rng';
import type { PageEvaluation } from '../../game/scoring';
import { recordStats } from '../../game/stats';
import {
  isTrailOpen,
  planTrailPage,
  playedLevel,
  TRAIL_COUNT,
  trailSeconds,
} from '../../game/trails';
import { CutSceneScreen } from '../../screens/CutSceneScreen';
import { OpeningScreen } from '../../screens/OpeningScreen';
import { PageScreen } from '../../screens/PageScreen';
import { ResultsScreen } from '../../screens/ResultsScreen';
import { StickerBook } from '../../screens/StickerBook';
import { TrailMap } from '../../screens/TrailMap';
import { WorldsMap } from '../../screens/WorldsMap';
import type { GameProps } from '../../suite/contract';
import {
  asProfile,
  factAnswers,
  opensWithStory,
  progressOn,
  withProgressOn,
  type LwhSave,
} from './save';

/** A Long Way Home's own screens (the suite's main menu is outside). */
export type LwhScreen =
  /** One world's trail; `worldId` undefined = the world the player is up to. */
  | { name: 'map'; worldId?: number }
  /** The overview of all worlds; `from` = the world just finished (the hero walks on from it). */
  | { name: 'worlds'; from?: number }
  /** `attempt` remounts the page so a retry gets fresh problems. */
  | {
      name: 'page';
      levelId: number;
      attempt: number;
      plan: PagePlan;
      /** Dev only (`#demo/page/…/frac`): play this skill instead of the level's. */
      skill?: SkillId;
    }
  | {
      name: 'results';
      levelId: number;
      evaluation: PageEvaluation;
      reward: CoinReward;
      /** The page was the level's first pass (its sticker is new). */
      newSticker: boolean;
    }
  | { name: 'scene'; levelId: number }
  /**
   * The story opening (the twister): before level 1's first page (`then` = 1, which it plays
   * next), or replayed from the map.
   */
  | { name: 'opening'; then?: number }
  /** The sticker book goes back to the trail map of `worldId`. */
  | { name: 'stickers'; worldId: number };

type Props = GameProps<LwhSave> & {
  /** Dev only (`#demo`): open on this screen. */
  devStart?: LwhScreen;
};

export default function LongWayHome({
  player,
  save,
  update,
  earn,
  logFacts,
  saveFailed,
  muted,
  setMuted,
  exit,
  devStart,
}: Props) {
  const profile = useMemo(() => asProfile(player, save), [player, save]);
  const { trail } = profile;
  // The maps show the trail being walked; stickers come from the first trip home.
  const trailProfile = useMemo(
    () => ({ ...profile, progress: progressOn(profile, trail) }),
    [profile, trail],
  );
  const openTrails = useMemo(
    () =>
      Array.from({ length: TRAIL_COUNT }, (_, t) => isTrailOpen(t, (n) => progressOn(profile, n))),
    [profile],
  );
  const pickTrail = useCallback((next: number) => update((s) => ({ ...s, trail: next })), [update]);
  const [screen, setScreen] = useState<LwhScreen>(() => devStart ?? { name: 'map' });

  const play = useCallback(
    (levelId: number, afterOpening = false) => {
      const level = getLevel(levelId);
      if (!level) return;
      // The first time, level 1 starts with the story of how he got so far from home.
      if (!afterOpening && opensWithStory(profile, levelId, trail)) {
        setScreen({ name: 'opening', then: levelId });
        return;
      }
      // The plan is fixed when the page starts, from the player's current ratings.
      const { plan } = planTrailPage(level, profile, createRng(randomSeed()));
      setScreen({ name: 'page', levelId, attempt: Date.now(), plan });
    },
    [profile, trail],
  );
  const toMap = useCallback(() => setScreen({ name: 'map' }), []);

  const sawOpening = useCallback(
    () => update((s) => (s.seenOpening ? s : { ...s, seenOpening: true })),
    [update],
  );

  const levelId = screen.name === 'page' ? screen.levelId : undefined;
  const finish = useCallback(
    (evaluation: PageEvaluation, answers: Answer[]) => {
      const written = levelId === undefined ? undefined : getLevel(levelId);
      if (!written) return;
      const level = playedLevel(written, profile);
      const now = Date.now();
      const onTrail = progressOn(profile, trail);
      // Stickers come from the first trip home; a harder trail pays its own first-pass coins.
      const newSticker = evaluation.passed && (profile.progress[level.id]?.passes ?? 0) === 0;
      const reward = pageCoins(answers, evaluation, onTrail[level.id], level.boss);
      const adaptive = applyPage(profile, level, evaluation, answers, now);
      update((s) => ({
        ...withProgressOn(s, trail, recordPlay(progressOn(s, trail), level.id, evaluation, now)),
        ratedAge: player.age,
        ratings: adaptive.ratings,
        weakFacts: adaptive.weakFacts,
        stats: recordStats(s.stats, level.id, evaluation, answers, now),
      }));
      earn(reward.total);
      logFacts(factAnswers(answers));
      setScreen({ name: 'results', levelId: level.id, evaluation, reward, newSticker });
    },
    [levelId, profile, trail, player.age, update, earn, logFacts],
  );

  switch (screen.name) {
    case 'map':
      return (
        <TrailMap
          profile={trailProfile}
          trail={trail}
          initialWorld={screen.worldId}
          saveFailed={saveFailed}
          muted={muted}
          onToggleSound={() => setMuted(!muted)}
          onPlay={play}
          onWorlds={() => setScreen({ name: 'worlds' })}
          onStickers={(worldId) => setScreen({ name: 'stickers', worldId })}
          onHome={exit}
          onOpening={() => setScreen({ name: 'opening' })}
        />
      );

    case 'opening': {
      const then = screen.then;
      return (
        <OpeningScreen
          avatar={avatarForProfile(profile)}
          playLabel={then !== undefined ? `Level ${then} ▶` : undefined}
          onPlay={then !== undefined ? () => play(then, true) : undefined}
          onMap={() => setScreen({ name: 'map', worldId: 1 })}
          onEnd={sawOpening}
        />
      );
    }

    case 'stickers':
      return (
        <StickerBook
          profile={profile}
          initialWorld={screen.worldId}
          onBack={() => setScreen({ name: 'map', worldId: screen.worldId })}
        />
      );

    case 'worlds':
      return (
        <WorldsMap
          profile={trailProfile}
          from={screen.from}
          trail={trail}
          openTrails={openTrails}
          onTrail={pickTrail}
          onOpenWorld={(worldId) => setScreen({ name: 'map', worldId })}
          onHome={exit}
        />
      );

    case 'page': {
      const written = getLevel(screen.levelId);
      if (!written) return null;
      const played = playedLevel(written, profile);
      const level = screen.skill ? { ...played, skill: screen.skill } : played;
      return (
        <PageScreen
          key={screen.attempt}
          level={level}
          avatar={avatarForProfile(profile)}
          autoSubmit={profile.autoSubmit}
          blocks={profile.blocks}
          blocksDelay={profile.blocksDelay}
          pageSeconds={trailSeconds(profile.pageSeconds, trail)}
          plan={screen.plan}
          onFinish={finish}
          onQuit={toMap}
        />
      );
    }

    case 'results': {
      const level = getLevel(screen.levelId);
      if (!level) return null;
      const hasScene = getCutScene(level.id) !== undefined;
      return (
        <ResultsScreen
          level={level}
          avatar={avatarForProfile(profile)}
          evaluation={screen.evaluation}
          reward={screen.reward}
          newSticker={screen.newSticker}
          onContinue={() => (hasScene ? setScreen({ name: 'scene', levelId: level.id }) : toMap())}
          onRetry={() => play(level.id)}
          onMap={toMap}
        />
      );
    }

    case 'scene': {
      const level = getLevel(screen.levelId);
      const scene = getCutScene(screen.levelId);
      if (!level || !scene) return null;
      const next = getLevel(level.id + 1);
      const nextOpen =
        next !== undefined && isUnlocked(trailProfile.progress, next.id, profile.unlockAll);
      // After a world's last level, the overview shows the hero walking on to the next world.
      const newWorld = next !== undefined && next.world !== level.world;
      // Home at the end of a trail: the next, harder trail opens (unless a bonus world follows,
      // when "Next world ▶" walks on to it and the trail picker offers the harder trail).
      const nextTrail =
        level.id === HOME_LEVEL && next === undefined && openTrails[trail + 1] === true
          ? trail + 1
          : null;
      return (
        <CutSceneScreen
          level={level}
          scene={scene}
          avatar={avatarForProfile(profile)}
          hasNext={nextOpen || nextTrail !== null}
          nextLabel={
            nextTrail !== null ? 'Harder trail ▶' : newWorld ? 'Next world ▶' : 'Next level ▶'
          }
          onNext={() => {
            if (nextTrail !== null) {
              pickTrail(nextTrail);
              setScreen({ name: 'worlds' });
            } else if (newWorld) setScreen({ name: 'worlds', from: level.world });
            else if (next) play(next.id);
          }}
          onMap={() => setScreen({ name: 'map', worldId: level.world })}
        />
      );
    }
  }
}
