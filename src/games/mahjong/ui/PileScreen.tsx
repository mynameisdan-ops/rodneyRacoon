import { useEffect, useMemo, useState } from 'react';
import { avatarForProfile } from '../../../art/hero/avatar';
import { Hero } from '../../../art/hero/Hero';
import { playSfx, playSting } from '../../../audio/engine';
import { EndCard } from '../../../board/EndCard';
import { UndoIcon } from '../../../board/icons';
import type { TableLook } from '../../../board/kit';
import type { Side } from '../../../board/rules';
import { Seat } from '../../../board/Seat';
import { createRng, randomSeed } from '../../../game/rng';
import type { PlayerView } from '../../../suite/contract';
import { Coin, HomeIcon, SpeakerIcon } from '../../../ui/icons';
import { MenuButton } from '../../../ui/MenuButton';
import { Stars } from '../../../ui/Stars';
import { DEPTH, MahjongTile, TILE_H, TILE_W } from '../art/MahjongTile';
import { MAHJONG } from '../logic/config';
import { extent } from '../logic/layouts';
import {
  cleared,
  isFree,
  NONE,
  pairs,
  points,
  putBack,
  rodneyPair,
  shuffle,
  starsFor,
  stuck,
  take,
  turnOf,
  type Pile,
} from '../logic/pile';
import { winnerOf, type Mode } from '../logic/progress';
import { faceOf, matches, pointsOf } from '../logic/tiles';
import { HintIcon, ShuffleIcon } from './icons';

/** The room for tiles beside the buttons (alone) or the seats (in turns), in design units. */
const AREA = {
  solo: { left: 112, width: 1156 },
  turns: { left: 250, width: 1018 },
} as const;
const AREA_TOP = 14;
const AREA_H = 772;
/** Tiles never get bigger than this on a small board. */
const MAX_W = 108;

const POP_MS = 420;
const END_CARD_MS = 900;
const SHUFFLE_MS = 1300;

interface Props {
  look: TableLook;
  player: PlayerView;
  mode: Mode;
  start: Pile;
  muted: boolean;
  setMuted(muted: boolean): void;
  /** Called after every change; returns the coins earned once the board is clear. */
  onChange(p: Pile): number;
  onAgain(): void;
  onHome(): void;
}

/** A pair on its way out. */
interface Leaving {
  n: number;
  slots: readonly [number, number];
  faces: readonly [number, number];
}

export function PileScreen({
  look,
  player,
  mode,
  start,
  muted,
  setMuted,
  onChange,
  onAgain,
  onHome,
}: Props) {
  const [pile, setPile] = useState(start);
  const [held, setHeld] = useState<number | null>(null);
  /** The pair a hint shows, or the one Rodney is about to take. */
  const [shown, setShown] = useState<readonly number[]>([]);
  const [leaving, setLeaving] = useState<Leaving | null>(null);
  const [shake, setShake] = useState<{ slot: number; n: number } | null>(null);
  const [card, setCard] = useState(false);
  const [coins, setCoins] = useState(0);
  const [rng] = useState(() => createRng(randomSeed()));

  const solo = mode === 'solo';
  const foe = solo ? null : mode.foe;
  const { layout, faces } = pile;
  const done = cleared(pile);
  const isStuck = useMemo(() => stuck(pile), [pile]);
  const turn = turnOf(pile);
  const rodneys = foe !== null && !done && turn !== foe.side;

  const change = (next: Pile) => {
    setHeld(null);
    setShown([]);
    setShake(null);
    setPile(next);
    setCoins(onChange(next));
  };

  const takePair = (a: number, b: number) => {
    const next = take(pile, a, b);
    if (!next) return;
    setLeaving({ n: next.taken.length, ...next.taken.at(-1)! });
    change(next);
    if (!cleared(next)) return playSfx('correct');
    const lost = foe !== null && winnerOf(next) !== foe.side;
    playSting(lost ? 'retry' : 'win');
  };

  useEffect(() => {
    if (!leaving) return;
    const id = setTimeout(() => setLeaving(null), POP_MS);
    return () => clearTimeout(id);
  }, [leaving]);

  useEffect(() => {
    if (!done) return;
    const id = setTimeout(() => setCard(true), END_CARD_MS);
    return () => clearTimeout(id);
  }, [done]);

  // In turns: a board with no pairs is shuffled for everyone, and Rodney takes his pair.
  useEffect(() => {
    if (solo || done) return;
    if (isStuck) {
      const id = setTimeout(() => {
        playSfx('whoosh');
        change(shuffle(pile, rng));
      }, SHUFFLE_MS);
      return () => clearTimeout(id);
    }
    if (!rodneys) return;
    let id = setTimeout(() => {
      const pair = rodneyPair(pile, MAHJONG.skill[foe.level], rng);
      if (!pair) return;
      setShown(pair);
      playSfx('tap');
      id = setTimeout(() => takePair(...pair), MAHJONG.showMs);
    }, MAHJONG.lookMs);
    return () => clearTimeout(id);
    // Once per board; everything else here follows from it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pile]);

  const press = (slot: number) => {
    if (done || rodneys) return;
    if (!isFree(layout, faces, slot)) return setShake({ slot, n: (shake?.n ?? 0) + 1 });
    setShake(null);
    if (held === slot) return setHeld(null);
    if (held !== null && matches(faces[held]!, faces[slot]!)) return takePair(held, slot);
    playSfx('tap');
    setHeld(slot);
  };

  const hint = () => {
    // The same hint again costs nothing.
    if (shown.length > 0 || isStuck) return;
    setHeld(null);
    setShown(rng.pick(pairs(layout, faces)));
    const next = { ...pile, hints: pile.hints + 1 };
    setPile(next);
    onChange(next);
  };
  const mix = () => {
    playSfx('whoosh');
    change(shuffle(pile, rng));
  };

  // Against Rodney his last pair goes back too, so it's the player's turn again.
  const back = foe && !rodneys ? 2 : 1;
  const canUndo = !done && pile.taken.length - back >= pile.fixed;
  const undo = () => canUndo && change(putBack(pile, back));

  const area = AREA[solo ? 'solo' : 'turns'];
  const { w, h, layers } = extent(layout);
  const k = Math.min(
    MAX_W / TILE_W,
    area.width / ((w / 2) * TILE_W + layers * DEPTH),
    AREA_H / ((h / 2) * TILE_H + layers * DEPTH),
  );
  const tileW = TILE_W * k;
  const tileH = TILE_H * k;
  const left = area.left + (area.width - (w / 2) * tileW) / 2 + ((layers - 2) * DEPTH * k) / 2;
  const top = AREA_TOP + (AREA_H - (h / 2) * tileH) / 2 + ((layers - 2) * DEPTH * k) / 2;
  const place = (slot: number) => {
    const s = layout.slots[slot]!;
    return {
      left: left + (s.x / 2) * tileW - s.z * DEPTH * k,
      top: top + (s.y / 2) * tileH - s.z * DEPTH * k,
      width: tileW,
      height: tileH,
      // Higher layers over lower ones; in a layer, each over the one to its left and above.
      zIndex: s.z * 1000 + s.y * 30 + s.x,
    };
  };

  const score = points(pile);
  const seat = (side: Side) => (
    <Seat look={look} player={player} foe={foe} side={side} on={!done && turn === side}>
      <div className="mj-score">
        {score[side]}
        <small> points</small>
      </div>
    </Seat>
  );
  const small = (
    <>
      <MenuButton />
      <button type="button" className="icon-button" aria-label="Back" onClick={onHome}>
        <HomeIcon size={44} />
      </button>
      <button
        type="button"
        className="icon-button"
        aria-label={muted ? 'Sound on' : 'Sound off'}
        aria-pressed={!muted}
        onClick={() => setMuted(!muted)}
      >
        <SpeakerIcon size={44} on={!muted} />
      </button>
    </>
  );
  const hintButton = (
    <button
      type="button"
      className="icon-button"
      aria-label="Hint"
      disabled={done || rodneys || isStuck}
      onClick={hint}
    >
      <HintIcon size={46} />
    </button>
  );
  const undoButton = (
    <button
      type="button"
      className="icon-button"
      aria-label="Put the last pair back"
      disabled={!canUndo}
      onClick={undo}
    >
      <UndoIcon size={46} />
    </button>
  );
  const winner = winnerOf(pile);

  return (
    <div className="bg-play bg--mahjong">
      {solo ? (
        <div className="mj-tools">
          {small}
          <div className="mj-left" aria-label="Tiles left">
            {faces.filter((f) => f !== NONE).length}
          </div>
          {hintButton}
          {undoButton}
          <button
            type="button"
            className={isStuck ? 'icon-button mj-mix--now' : 'icon-button'}
            aria-label="Shuffle"
            disabled={done}
            onClick={mix}
          >
            <ShuffleIcon size={48} />
          </button>
        </div>
      ) : (
        <div className="bg-seats mj-seats">
          {seat(foe ? 1 : 0)}
          <div className="mj-tools mj-tools--turns">
            {small}
            {hintButton}
            {undoButton}
          </div>
          {seat(foe ? 0 : 1)}
        </div>
      )}

      <div className="mj-pile">
        {faces.map((face, slot) => {
          if (face === NONE) return null;
          const free = isFree(layout, faces, slot);
          const { suit, n } = faceOf(face);
          const cls = ['mj-tile'];
          if (slot === held) cls.push('mj-tile--held');
          if (shown.includes(slot)) cls.push('mj-tile--shown');
          if (shake?.slot === slot) cls.push(shake.n % 2 ? 'mj-tile--shake' : 'mj-tile--shake2');
          return (
            <button
              key={slot}
              type="button"
              className={cls.join(' ')}
              style={place(slot)}
              data-slot={slot}
              data-sound="off"
              aria-label={`${suit} ${n}${free ? '' : ', covered'}`}
              aria-pressed={slot === held}
              onPointerDown={(e) => e.button === 0 && press(slot)}
              onClick={(e) => e.detail === 0 && press(slot)}
            >
              <MahjongTile face={face} width={tileW} shut={!free} />
            </button>
          );
        })}
        {leaving?.slots.map((slot, i) => (
          <div
            key={`${leaving.n}/${slot}`}
            className="mj-tile mj-tile--leaving"
            style={{ ...place(slot), zIndex: 9000 }}
          >
            <MahjongTile face={leaving.faces[i]!} width={tileW} />
            {!solo && i === 1 && <span className="mj-plus">+{pointsOf(leaving.faces[0])}</span>}
          </div>
        ))}
      </div>

      {isStuck && (
        <div className="mj-stuck" role="status">
          <span className="bg-say__pop">No pairs left!</span>
          {solo && (
            <button type="button" className="big-button" onClick={mix}>
              Shuffle
            </button>
          )}
        </div>
      )}

      {done && card && !solo && (
        <EndCard
          look={{ ...look, endings: { points: `${Math.max(...score)} to ${Math.min(...score)}!` } }}
          player={player}
          foe={foe}
          outcome={{ winner, reason: 'points' }}
          coins={coins}
          onAgain={onAgain}
        />
      )}
      {done && card && solo && (
        <div className="bg-end">
          <div className="bg-end__card" role="dialog" aria-label="All clear">
            <h2 className="bg-end__title">All clear!</h2>
            <div className="bg-end__cast">
              <Hero avatar={avatarForProfile(player)} pose="cheer" size={210} />
            </div>
            <Stars count={starsFor(pile)} size={76} />
            <p className="bg-end__who">
              <Coin size={44} /> +{coins}
            </p>
            <div className="bg-end__buttons">
              <button type="button" className="big-button big-button--quiet" onClick={onHome}>
                Boards
              </button>
              <button type="button" className="big-button" onClick={onAgain} autoFocus>
                Again ▶
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
