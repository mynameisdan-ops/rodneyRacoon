import { useCallback, useEffect, useMemo, useState } from 'react';
import { useMusic } from '../../../audio/hooks';
import { Rodney } from '../../../art/rodney/Rodney';
import { createRng, randomSeed } from '../../../game/rng';
import type { FactAnswer, GameProps } from '../../../suite/contract';
import { Coin, SpeakerIcon } from '../../../ui/icons';
import { Stars } from '../../../ui/Stars';
import { Backdrop } from '../art/Backdrop';
import { SCENE_NAMES } from '../art/scenes';
import { Critter } from '../art/Critters';
import { CN } from '../logic/config';
import { boardStars, type BoardSetup, type BoardState, type CrunchLog } from '../logic/play';
import {
  afterBoard,
  boardCoins,
  boardPlace,
  nextRule,
  summary,
  type CrunchSave,
} from '../logic/progress';
import { makeRule, type Family } from '../logic/rules';
import { BoardScreen } from './BoardScreen';
import './crunchy.css';

type View =
  | { kind: 'start' }
  | { kind: 'board'; setup: BoardSetup; board: number; key: number }
  | { kind: 'interlude'; then: () => void };

interface Cleared {
  stars: 1 | 2 | 3;
  points: number;
  coins: number;
}

/** Crunchy Numbers: the start screen, boards, the cleared card and the interludes. */
/** Dev-only (`#demo/crunchy/<board>/<family>`): open a board straight away, with a fixed seed. */
export interface CrunchyDevStart {
  board: number;
  family?: Family;
  seed?: number;
}

function devView(dev: CrunchyDevStart, save: CrunchSave, age: number | null): View {
  const rng = createRng(dev.seed ?? 1);
  const picked = nextRule({ ...save, board: dev.board }, age, rng);
  const d = dev.family ? 0.5 : picked.d;
  const rule = dev.family ? makeRule(dev.family, d, rng) : picked.rule;
  const place = boardPlace(dev.board);
  return {
    kind: 'board',
    board: dev.board,
    key: 0,
    setup: {
      rule,
      d,
      world: place.world,
      boardInWorld: place.boardInWorld,
      calm: save.settings.calm,
      seed: dev.seed ?? 1,
    },
  };
}

export default function CrunchyGame(props: GameProps<CrunchSave> & { devStart?: CrunchyDevStart }) {
  const { player, save, update, earn, logFacts } = props;
  const [view, setView] = useState<View>(() =>
    props.devStart ? devView(props.devStart, save, player.age) : { kind: 'start' },
  );
  const [cleared, setCleared] = useState<Cleared | null>(null);
  useMusic('crunchy', view.kind === 'board' ? 'groove' : 'full');

  const startBoard = useCallback(
    (s: CrunchSave) => {
      const rng = createRng(randomSeed());
      const { rule, d } = nextRule(s, player.age, rng);
      const place = boardPlace(s.board);
      setCleared(null);
      setView({
        kind: 'board',
        board: s.board,
        key: Date.now(),
        setup: {
          rule,
          d,
          world: place.world,
          boardInWorld: place.boardInWorld,
          calm: s.settings.calm,
          seed: randomSeed(),
        },
      });
    },
    [player.age],
  );

  const onCleared = useCallback(
    (b: BoardState) => {
      const stars = boardStars(b);
      const coins = earn(boardCoins(stars));
      update((prev) =>
        afterBoard(
          prev,
          { family: b.rule.family, stars, wrong: b.wrong, points: b.points },
          player.age,
        ),
      );
      setCleared({ stars, points: b.points, coins });
    },
    [earn, update, player.age],
  );

  const onLog = useCallback(
    (entries: CrunchLog[]) =>
      logFacts(
        entries.map((e): FactAnswer => ({
          family: e.family,
          fact: e.fact,
          right: e.right,
          firstTry: true,
          ms: 0,
        })),
      ),
    [logFacts],
  );

  const next = () => {
    const done = save.board - 1; // afterBoard has already moved on
    if (done > 0 && done % CN.interludeEvery === 0) {
      setCleared(null);
      setView({ kind: 'interlude', then: () => startBoard(save) });
    } else startBoard(save);
  };

  if (view.kind === 'interlude')
    return (
      <Interlude scene={boardPlace(save.board).scene} scarf={player.color} onDone={view.then} />
    );

  if (view.kind === 'board') {
    const place = boardPlace(view.board);
    return (
      <div className="cn-root">
        <BoardScreen
          key={view.key}
          setup={view.setup}
          scene={place.scene}
          scarf={player.color}
          label={`${SCENE_NAMES[place.scene - 1]} · ${place.boardInWorld}`}
          onCleared={onCleared}
          onLog={onLog}
          onQuit={() => setView({ kind: 'start' })}
        />
        {cleared && (
          <div className="cn-overlay">
            <div className="cn-card">
              <Rodney pose="cheer" scarf={player.color} size={170} />
              <h2 className="cn-card__title">All crunched!</h2>
              <Stars count={cleared.stars} size={64} />
              <div className="cn-card__row">
                <span className="cn-card__points">{cleared.points}</span>
                <span className="cn-card__coins">
                  <Coin size={44} /> +{cleared.coins}
                </span>
              </div>
              <div className="cn-card__row">
                <button
                  type="button"
                  className="cn-btn cn-btn--small"
                  onClick={() => setView({ kind: 'start' })}
                  aria-label="Back"
                >
                  ◀
                </button>
                <button type="button" className="cn-btn cn-btn--go" onClick={next} autoFocus>
                  Next ▶
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return <StartScreen {...props} onPlay={() => startBoard(save)} />;
}

function StartScreen({
  player,
  save,
  saveFailed,
  muted,
  setMuted,
  exit,
  onPlay,
}: GameProps<CrunchSave> & { onPlay(): void }) {
  const place = boardPlace(save.board);
  const { stars, maxStars } = summary(save);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') onPlay();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onPlay]);
  return (
    <div className="cn-root cn-start">
      <Backdrop scene={place.scene} />
      <button
        type="button"
        className="cn-btn cn-btn--small cn-start__home"
        onClick={exit}
        aria-label="Home"
      >
        ⌂
      </button>
      <button
        type="button"
        className="cn-btn cn-btn--small cn-start__mute"
        onClick={() => setMuted(!muted)}
        aria-label="Sound"
      >
        <SpeakerIcon on={!muted} size={44} />
      </button>
      <h1 className="cn-logo">
        <span>Crunchy</span> <span>Numbers</span>
      </h1>
      <div className="cn-start__cast">
        <Critter kind="crow" size={110} />
        <Critter kind="badger" size={120} />
        <Rodney pose="wave" scarf={player.color} size={220} />
        <Critter kind="skunk" size={120} facing="left" />
        <Critter kind="ants" size={110} facing="left" />
      </div>
      <div className="cn-start__info">
        <div className="cn-chip">
          {SCENE_NAMES[place.scene - 1]} · {place.boardInWorld}
        </div>
        <div className="cn-chip">
          ★ {stars} / {maxStars}
        </div>
      </div>
      <button type="button" className="cn-btn cn-btn--go cn-start__play" onClick={onPlay}>
        Play ▶
      </button>
      {saveFailed && (
        <div className="cn-savefail">Progress can't be saved on this device right now.</div>
      )}
    </div>
  );
}

/** Every few boards: Rodney trots past with his haul, the critters tiptoeing after him. */
function Interlude({ scene, scarf, onDone }: { scene: number; scarf: string; onDone(): void }) {
  useEffect(() => {
    const t = window.setTimeout(onDone, 6000);
    return () => window.clearTimeout(t);
  }, [onDone]);
  const snacks = useMemo(() => Array.from({ length: 5 }, (_, i) => i), []);
  return (
    <div className="cn-root cn-interlude" onPointerDown={onDone}>
      <Backdrop scene={scene} />
      <div className="cn-interlude__parade">
        <div className="cn-interlude__rodney">
          <div className="cn-interlude__stack">
            {snacks.map((i) => (
              <span key={i} className="cn-interlude__snack" style={{ ['--i' as string]: i }} />
            ))}
          </div>
          <Rodney pose="walk" scarf={scarf} size={200} />
        </div>
        <div className="cn-interlude__chasers">
          <Critter kind="ants" size={110} />
          <Critter kind="skunk" size={130} />
          <Critter kind="badger" size={140} />
          <Critter kind="crow" size={120} />
        </div>
      </div>
    </div>
  );
}
