import { useState } from 'react';
import { TOYS, type ToyId } from '../content/toys';
import { Toy } from '../art/Toys';
import { LAD } from '../logic/config';
import type { Night } from '../logic/night';
import { ClueCard } from './Bits';

/**
 * The album: the clues found so far, and a photo of each toy (or its shadow, until it's
 * photographed). The child crosses toys off and names the one Smudge is hiding in.
 */
export function Album({
  night,
  onCross,
  onAccuse,
  onClose,
}: {
  night: Night;
  onCross(id: ToyId): void;
  onAccuse(id: ToyId): void;
  onClose(): void;
}) {
  const [pick, setPick] = useState<ToyId | null>(null);
  const clues = night.mystery.clues;
  return (
    <div className="lad-overlay">
      <div className="lad-album">
        <h2 className="lad-album__title">Which toy is Smudge hiding in?</h2>
        <div className="lad-album__clues">
          {clues.map((c, i) =>
            i < night.found ? (
              <ClueCard key={i} clue={c} />
            ) : (
              <div key={i} className="lad-clue lad-clue--locked">
                <span className="lad-clue__q">?</span>
                <span className="lad-clue__text">Read a glowing book</span>
              </div>
            ),
          )}
        </div>
        <div className="lad-album__toys">
          {night.mystery.toys.map((t) => {
            const photo = night.photographed.includes(t.id);
            const crossed = night.crossed.includes(t.id);
            const opened = night.opened.includes(t.id);
            return (
              <div
                key={t.id}
                className={[
                  'lad-card',
                  crossed && 'lad-card--crossed',
                  pick === t.id && 'lad-card--pick',
                ]
                  .filter(Boolean)
                  .join(' ')}
              >
                <button
                  type="button"
                  className="lad-card__photo"
                  onClick={() => !opened && setPick(t.id)}
                  aria-label={TOYS[t.id].name}
                >
                  <Toy
                    toy={t.id}
                    keyColor={t.key}
                    carry={t.carry}
                    paint={t.paint}
                    dark={!photo}
                    size={150}
                  />
                  {crossed && <span className="lad-card__x">✕</span>}
                </button>
                <div className="lad-card__name">{TOYS[t.id].name}</div>
                <div className="lad-card__note">
                  {opened ? 'Not in here!' : photo ? 'Photo taken' : 'No photo yet'}
                </div>
                {!opened && (
                  <button
                    type="button"
                    className="lad-btn lad-btn--tiny"
                    onClick={() => onCross(t.id)}
                  >
                    {crossed ? 'Undo ✕' : 'Cross off ✕'}
                  </button>
                )}
              </div>
            );
          })}
        </div>
        {pick ? (
          <div className="lad-album__confirm">
            <span>Is Smudge inside {TOYS[pick].name}?</span>
            <button type="button" className="lad-btn lad-btn--go" onClick={() => onAccuse(pick)}>
              Open it!
            </button>
            <button type="button" className="lad-btn" onClick={() => setPick(null)}>
              Not yet
            </button>
          </div>
        ) : (
          <p className="lad-album__hint">
            {night.found < clues.length
              ? `Found ${night.found} of ${clues.length} clues. Tap a toy when you know! A wrong toy costs ${LAD.cost.wrongAccuse} minutes.`
              : 'You have every clue! Tap the toy that matches them all.'}
          </p>
        )}
        <button
          type="button"
          className="lad-btn lad-btn--small lad-album__close"
          onClick={onClose}
          aria-label="Close the album"
        >
          ✕
        </button>
      </div>
    </div>
  );
}
