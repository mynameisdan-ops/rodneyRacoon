import { memo } from 'react';
import { PLACES, type Continent } from '../content/places';
import { getPlace } from '../content/places';
import { Flag } from '../art/Flags';
import { TraitPic } from '../art/Cast';
import { KindIcon, Picture } from '../art/Pictures';
import { WorldMap } from '../art/WorldMap';
import { MM } from '../logic/config';
import type { Pic, Said } from '../logic/plan';

/** The picture that goes with a clue. */
export const CluePic = memo(function CluePic({ pic, size }: { pic: Pic; size: number }) {
  switch (pic.type) {
    case 'flag':
      return <Flag code={pic.code} width={size} />;
    case 'art':
      return <Picture id={pic.id} size={size} />;
    case 'continent':
      return (
        <span className="mm-cluepic__continent">
          <WorldMap width={size * 1.6} only={pic.id as Continent} grid={false} />
        </span>
      );
    case 'trait':
      return <TraitPic trait={pic.trait} value={pic.value} size={size} />;
    case 'icon':
      return <KindIcon kind={pic.kind} size={size} />;
  }
});

/** The thief's look from the notes, each thing once. */
export function uniqueTraits<T extends { said: Said }>(notes: readonly T[]): T[] {
  const seen = new Set<string>();
  return notes.filter((n) => {
    if (n.said.kind !== 'trait' || seen.has(n.said.tag)) return false;
    seen.add(n.said.tag);
    return true;
  });
}

/** The week: one sun per day, dimming as the hours go. */
export function Suns({ hours, budget }: { hours: number; budget: number }) {
  const days = Math.round(budget / MM.hoursPerDay);
  const left = Math.max(0, budget - hours);
  return (
    <div className="mm-suns" aria-label={`${Math.ceil(left / MM.hoursPerDay)} days left`}>
      {Array.from({ length: days }, (_, i) => {
        const fill = Math.max(0, Math.min(1, (left - i * MM.hoursPerDay) / MM.hoursPerDay));
        return (
          <svg key={i} width={40} height={40} viewBox="0 0 40 40" className="mm-sun">
            <circle cx={20} cy={20} r={15} fill="#4a4058" opacity={0.35} />
            {fill > 0 && (
              <g opacity={0.35 + 0.65 * fill}>
                {Array.from({ length: 8 }, (_, k) => (
                  <path
                    key={k}
                    d="M20 1.5v6"
                    stroke="#f6b52a"
                    strokeWidth={3}
                    strokeLinecap="round"
                    transform={`rotate(${k * 45} 20 20)`}
                  />
                ))}
                <circle
                  cx={20}
                  cy={20}
                  r={11 * (0.45 + 0.55 * fill)}
                  fill="#ffd84a"
                  stroke="#1a1220"
                  strokeWidth={2}
                />
              </g>
            )}
          </svg>
        );
      })}
    </div>
  );
}

/** The notebook: every clue heard on this case, the thief's look first. */
export function Notebook({
  notes,
  onClose,
}: {
  notes: { place: string; said: Said }[];
  onClose(): void;
}) {
  const traits = uniqueTraits(notes);
  const where = notes.filter((n) => n.said.kind !== 'trait').reverse();
  return (
    <div className="mm-overlay" onPointerDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="mm-notebook">
        <div className="mm-notebook__head">
          <h2>Notebook</h2>
          <button
            type="button"
            className="mm-btn mm-btn--small"
            onClick={onClose}
            aria-label="Close"
          >
            ✕
          </button>
        </div>
        <div className="mm-notebook__thief">
          <span className="mm-notebook__label">The thief</span>
          {traits.length === 0 && <span className="mm-notebook__empty">?</span>}
          {traits.map((n, i) =>
            n.said.pic.type === 'trait' ? (
              <span key={i} className="mm-notebook__trait">
                <TraitPic trait={n.said.pic.trait} value={n.said.pic.value} size={84} />
              </span>
            ) : null,
          )}
        </div>
        <div className="mm-notebook__list">
          {where.length === 0 && <p className="mm-notebook__empty">Ask the witnesses!</p>}
          {where.map((n, i) => (
            <div key={i} className="mm-note">
              <span className="mm-note__pic">
                <CluePic pic={n.said.pic} size={88} />
              </span>
              <span className="mm-note__text">{n.said.say}</span>
              <span className="mm-note__where">{getPlace(n.place).city}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** The passport: a stamp for every place reached, a blank for the rest. */
export function Passport({ stamps, onClose }: { stamps: readonly string[]; onClose(): void }) {
  const have = new Set(stamps);
  return (
    <div className="mm-overlay" onPointerDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="mm-passport">
        <div className="mm-notebook__head">
          <h2>
            Passport · {have.size} / {PLACES.length}
          </h2>
          <button
            type="button"
            className="mm-btn mm-btn--small"
            onClick={onClose}
            aria-label="Close"
          >
            ✕
          </button>
        </div>
        <div className="mm-passport__grid">
          {PLACES.map((p) => (
            <div key={p.id} className={`mm-stamp${have.has(p.id) ? '' : ' mm-stamp--blank'}`}>
              {have.has(p.id) ? (
                <>
                  {p.landmark ? (
                    <Picture id={p.landmark} size={64} />
                  ) : p.flag ? (
                    <Flag code={p.flag} width={64} />
                  ) : (
                    <KindIcon kind="landmark" size={64} />
                  )}
                  <span>{p.city}</span>
                </>
              ) : (
                <span className="mm-stamp__q">?</span>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
