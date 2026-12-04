import { useMemo, useState } from 'react';
import { playSfx } from '../../../audio/engine';
import { createRng } from '../../../game/rng';
import { KIND_LABEL, PASSAGES } from '../content/passages';
import { LAD, type Difficulty } from '../logic/config';
import type { Clue } from '../logic/mystery';
import { BookIcon, ClueCard } from './Bits';

/**
 * A glowing book, open: the passage on the left, its question on the right. A right answer
 * gives the next clue; a wrong one costs a few minutes and the child tries again.
 */
export function Reader({
  passageId,
  difficulty,
  clue,
  onAnswer,
  onClose,
}: {
  passageId: string;
  difficulty: Difficulty;
  /** The clue a right answer gives (null when every clue is already found). */
  clue: Clue | null;
  onAnswer(right: boolean): void;
  onClose(): void;
}) {
  const p = PASSAGES.find((x) => x.id === passageId)!;
  const order = useMemo(() => {
    const rng = createRng(passageId.length * 97 + passageId.charCodeAt(2));
    const idx = p.choices.map((_, i) => i);
    for (let i = idx.length - 1; i > 0; i--) {
      const j = rng.int(0, i);
      [idx[i], idx[j]] = [idx[j]!, idx[i]!];
    }
    return idx;
  }, [p, passageId]);
  const [wrong, setWrong] = useState<number[]>([]);
  const [done, setDone] = useState(false);

  const pick = (i: number) => {
    if (done || wrong.includes(i)) return;
    if (i === 0) {
      playSfx('correct');
      setDone(true);
      onAnswer(true);
    } else {
      playSfx('wrong');
      setWrong((w) => [...w, i]);
      onAnswer(false);
    }
  };

  return (
    <div className="lad-overlay">
      <div className={`lad-reader lad-reader--${difficulty}`}>
        <div className="lad-reader__page">
          <div className="lad-reader__kind">
            <BookIcon size={40} /> {KIND_LABEL[p.kind]}
          </div>
          <h2 className="lad-reader__title">{p.title}</h2>
          <div className="lad-reader__text">
            {p.text.split('\n\n').map((para, i) => (
              <p key={i}>
                {para.split('\n').map((line, j, all) => (
                  <span key={j}>
                    {line}
                    {j < all.length - 1 && <br />}
                  </span>
                ))}
              </p>
            ))}
          </div>
        </div>
        <div className="lad-reader__side">
          {!done ? (
            <>
              <h3 className="lad-reader__q">{p.question}</h3>
              <div className="lad-reader__choices">
                {order.map((i) => (
                  <button
                    key={i}
                    type="button"
                    className={
                      wrong.includes(i) ? 'lad-btn lad-choice lad-choice--no' : 'lad-btn lad-choice'
                    }
                    disabled={wrong.includes(i)}
                    onClick={() => pick(i)}
                  >
                    {p.choices[i]}
                  </button>
                ))}
              </div>
              {wrong.length > 0 && (
                <p className="lad-reader__hint">
                  Not quite. Look back at the page! (−{LAD.cost.wrongAnswer} minutes)
                </p>
              )}
            </>
          ) : (
            <div className="lad-reader__found">
              {clue ? (
                <>
                  <h3 className="lad-reader__q">Clue found!</h3>
                  <p className="lad-reader__inky">An inky paw print, and a note:</p>
                  <ClueCard clue={clue} />
                </>
              ) : (
                <>
                  <h3 className="lad-reader__q">Great reading!</h3>
                  <p className="lad-reader__inky">
                    You have every clue already. A bonus coin for you!
                  </p>
                </>
              )}
              <button type="button" className="lad-btn lad-btn--go" onClick={onClose} autoFocus>
                Back to the hunt ▶
              </button>
            </div>
          )}
        </div>
        {!done && (
          <button
            type="button"
            className="lad-btn lad-btn--small lad-reader__close"
            onClick={onClose}
            aria-label="Close the book"
          >
            ✕
          </button>
        )}
      </div>
    </div>
  );
}
