import { WorldBackdrop } from '../art/worlds/WorldBackdrop';
import { SpeakerIcon } from '../ui/icons';
import type { BoardKit } from './kit';
import type { Side } from './rules';

interface Props<P> {
  kit: BoardKit<P>;
  /** There's a game to pick up. */
  canContinue: boolean;
  muted: boolean;
  saveFailed: boolean;
  setMuted(muted: boolean): void;
  onContinue(): void;
  onFriend(): void;
  exit(): void;
}

/** The start screen: pictures say who plays, the words are extra. */
export function TitleScreen<P>({
  kit,
  canContinue,
  muted,
  saveFailed,
  setMuted,
  onContinue,
  onFriend,
  exit,
}: Props<P>) {
  const crest = (side: Side, size: number) => (
    <kit.Piece piece={{ side, kind: kit.crest }} size={size} />
  );
  return (
    <div className={`bg-title bg--${kit.theme}`}>
      <WorldBackdrop worldId="backyard" height={800} horizon={420} groundTop={560} />
      <div className="bg-title__bar">
        <button type="button" className="icon-button" aria-label="Main menu" onClick={exit}>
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
      <div className="bg-title__cards">
        <button type="button" className="bg-card" onClick={onFriend}>
          <span className="bg-card__art">
            {crest(0, 150)}
            {crest(1, 150)}
          </span>
          <span className="bg-card__name">2 players</span>
        </button>
      </div>
      {canContinue && (
        <button type="button" className="big-button bg-title__continue" onClick={onContinue}>
          Keep playing ▶
        </button>
      )}
      {saveFailed && (
        <div className="save-warning">Progress can't be saved on this device right now.</div>
      )}
    </div>
  );
}
