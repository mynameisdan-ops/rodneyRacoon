import { useState } from 'react';
import { avatarForProfile } from '../art/hero/avatar';
import { Hero } from '../art/hero/Hero';
import { Rodney, type RodneyPose } from '../art/rodney/Rodney';
import { WorldBackdrop } from '../art/worlds/WorldBackdrop';
import type { GameProps } from '../suite/contract';
import { SpeakerIcon } from '../ui/icons';
import { Stars } from '../ui/Stars';
import { LEVEL_NAME, LEVELS } from './config';
import type { BoardKit } from './kit';
import type { Side } from './rules';
import type { BoardSave, Foe } from './save';

interface Props<P> extends Omit<GameProps<BoardSave>, 'update' | 'earn' | 'logFacts'> {
  kit: BoardKit<P>;
  /** Picks up the saved game; null when there isn't one. */
  onContinue: (() => void) | null;
  onPlay(foe: Foe): void;
}

const LEVEL_POSE: readonly RodneyPose[] = ['wave', 'idle', 'cheer'];

/** The start screen: pictures say who plays and how hard it is, the words are extra. */
export function TitleScreen<P>({
  kit,
  player,
  save,
  muted,
  saveFailed,
  setMuted,
  onContinue,
  onPlay,
  exit,
}: Props<P>) {
  /** Against Rodney: pick a side and a level. */
  const [setup, setSetup] = useState(false);
  const [side, setSide] = useState<Side>(save.side);
  const { Piece } = kit;
  const hero = (size: number) => (
    <Hero avatar={avatarForProfile(player)} pose="cheer" size={size} pet={false} />
  );

  return (
    <div className={`bg-title bg--${kit.theme}`}>
      <WorldBackdrop worldId="backyard" height={800} horizon={420} groundTop={560} />
      <div className="bg-title__bar">
        <button
          type="button"
          className="icon-button"
          aria-label={setup ? 'Back' : 'Main menu'}
          onClick={setup ? () => setSetup(false) : exit}
        >
          ◀
        </button>
        <h1 className="bg-title__name">{kit.title}</h1>
        <button
          type="button"
          className="icon-button"
          aria-label={muted ? 'Sound on' : 'Sound off'}
          aria-pressed={!muted}
          onClick={() => setMuted(!muted)}
        >
          <SpeakerIcon size={44} on={!muted} />
        </button>
      </div>

      {!setup && (
        <div className="bg-title__cards">
          <button type="button" className="bg-card" onClick={() => onPlay(null)}>
            <span className="bg-card__art">
              <Piece piece={{ side: 0, kind: kit.crest }} size={170} />
              <Piece piece={{ side: 1, kind: kit.crest }} size={170} />
            </span>
            <span className="bg-card__name">2 players</span>
          </button>
          <button type="button" className="bg-card" onClick={() => setSetup(true)}>
            <span className="bg-card__art">
              {hero(230)}
              <Rodney pose="wave" size={200} />
            </span>
            <span className="bg-card__name">Play Rodney</span>
          </button>
        </div>
      )}
      {!setup && onContinue && (
        <button type="button" className="big-button bg-title__continue" onClick={onContinue}>
          Keep playing ▶
        </button>
      )}

      {setup && (
        <>
          <div className="bg-sides" role="radiogroup" aria-label="Your pieces">
            {([0, 1] as const).map((s) => (
              <button
                key={s}
                type="button"
                role="radio"
                aria-checked={s === side}
                className={s === side ? 'bg-side bg-side--on' : 'bg-side'}
                onClick={() => setSide(s)}
              >
                <Piece piece={{ side: s, kind: kit.crest }} size={100} />
                <span>
                  {kit.sides[s]}
                  <small>{s === 0 ? 'goes first' : 'goes second'}</small>
                </span>
              </button>
            ))}
          </div>
          <div className="bg-title__cards bg-title__cards--levels">
            {LEVELS.map((level, i) => (
              <button
                key={level}
                type="button"
                className="bg-card bg-card--level"
                aria-label={LEVEL_NAME[level]}
                onClick={() => onPlay({ level, side })}
              >
                {save.rodney[level].won > 0 && <span className="bg-card__won">★</span>}
                <span className="bg-card__art">
                  <Rodney pose={LEVEL_POSE[i]} size={150 + i * 25} />
                </span>
                <Stars count={i + 1} size={36} />
                <span className="bg-card__name">{LEVEL_NAME[level]}</span>
              </button>
            ))}
          </div>
        </>
      )}
      {saveFailed && (
        <div className="save-warning">Progress can't be saved on this device right now.</div>
      )}
    </div>
  );
}
