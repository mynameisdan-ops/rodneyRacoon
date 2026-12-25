import { useState, type ReactNode } from 'react';
import { avatarForProfile } from '../art/hero/avatar';
import { Hero } from '../art/hero/Hero';
import { Rodney, type RodneyPose } from '../art/rodney/Rodney';
import { WorldBackdrop } from '../art/worlds/WorldBackdrop';
import type { GameProps } from '../suite/contract';
import { SpeakerIcon } from '../ui/icons';
import { Stars } from '../ui/Stars';
import { LEVEL_NAME, LEVELS } from './config';
import type { TableLook } from './kit';
import type { Side } from './rules';
import type { Foe, MatchSave } from './save';

interface Props extends Omit<GameProps<MatchSave>, 'update' | 'earn' | 'logFacts'> {
  look: TableLook;
  /** Said under each side when picking one; left out, there's nothing to pick. */
  sideNotes?: readonly [string, string];
  /** A way to play alone, as the first card. */
  solo?: { art: ReactNode; name: string; onPick(): void };
  /** Picks up the saved game; null when there isn't one. */
  onContinue: (() => void) | null;
  onPlay(foe: Foe): void;
}

const LEVEL_POSE: readonly RodneyPose[] = ['wave', 'idle', 'cheer'];

/** The start screen: pictures say who plays and how hard it is, the words are extra. */
export function TitleScreen({
  look,
  sideNotes,
  solo,
  player,
  save,
  muted,
  saveFailed,
  setMuted,
  onContinue,
  onPlay,
  exit,
}: Props) {
  /** Against Rodney: pick a side and a level. */
  const [setup, setSetup] = useState(false);
  const [side, setSide] = useState<Side>(sideNotes ? save.side : 0);
  const { Piece } = look;
  const hero = (size: number) => (
    <Hero avatar={avatarForProfile(player)} pose="cheer" size={size} pet={false} />
  );

  return (
    <div className={`bg-title bg--${look.theme}`}>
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
        <h1 className="bg-title__name">{look.title}</h1>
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
        <div className={solo ? 'bg-title__cards bg-title__cards--three' : 'bg-title__cards'}>
          {solo && (
            <button type="button" className="bg-card" onClick={solo.onPick}>
              <span className="bg-card__art">{solo.art}</span>
              <span className="bg-card__name">{solo.name}</span>
            </button>
          )}
          <button type="button" className="bg-card" onClick={() => onPlay(null)}>
            <span className="bg-card__art">
              <Piece piece={{ side: 0, kind: look.crest }} size={solo ? 140 : 170} />
              <Piece piece={{ side: 1, kind: look.crest }} size={solo ? 140 : 170} />
            </span>
            <span className="bg-card__name">2 players</span>
          </button>
          <button type="button" className="bg-card" onClick={() => setSetup(true)}>
            <span className="bg-card__art">
              {hero(solo ? 200 : 230)}
              <Rodney pose="wave" size={solo ? 170 : 200} />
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
          {sideNotes && (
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
                  <Piece piece={{ side: s, kind: look.crest }} size={100} />
                  <span>
                    {look.sides[s]}
                    <small>{sideNotes[s]}</small>
                  </span>
                </button>
              ))}
            </div>
          )}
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
