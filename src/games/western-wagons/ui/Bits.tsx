import { useState } from 'react';
import { playSfx } from '../../../audio/engine';
import { ChoiceIconView, EventPicture } from '../art/Icons';
import { NATIONS } from '../content/nations';
import type { Card } from '../content/stops';
import { createRng, randomSeed } from '../../../game/rng';
import { EVENTS, resolveEvent, type EventId } from '../logic/events';
import { regionAt } from '../logic/route';
import type { Trip } from '../logic/trip';

/** Shared pieces of the Western Wagons screens. */

function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '').replace(/^home\./, '');
  } catch {
    return url;
  }
}

/** A fact card: the fact, a second fact, a quote, and (small, for grown-ups) its sources. */
export function FactCard({
  card,
  title,
  compact = false,
}: {
  card: Card;
  title?: string;
  /** Just the main fact (where the scene needs the room). */
  compact?: boolean;
}) {
  const hosts = [...new Set(card.sources.map(hostOf))];
  return (
    <div className="ww-fact">
      {title && <h2 className="ww-fact__title">{title}</h2>}
      <p className="ww-fact__text">{card.fact}</p>
      {card.more && !compact && <p className="ww-fact__more">{card.more}</p>}
      {card.quote && !compact && (
        <blockquote className="ww-fact__quote">
          “{card.quote.text}”
          <span>
            {card.quote.who}
            {card.quote.when ? `, ${card.quote.when}` : ''}
          </span>
        </blockquote>
      )}
      <div className="ww-fact__src">Sources: {hosts.join(', ')}</div>
    </div>
  );
}

/** An event: the picture, two or three big choices, then what happened. */
export function EventCard({
  trip,
  id,
  scarf,
  onDone,
  onHunt,
}: {
  trip: Trip;
  id: EventId;
  scarf: string;
  onDone(t: Trip): void;
  onHunt(t: Trip): void;
}) {
  const def = EVENTS[id];
  const [after, setAfter] = useState<{ trip: Trip; result: string } | null>(null);
  const nation = id === 'nation' ? NATIONS[regionAt(trip.next)] : undefined;
  const pick = (choice: string) => {
    const r = resolveEvent(trip, id, choice, createRng(randomSeed()));
    if (choice === 'hunt') {
      onHunt(r.trip);
      return;
    }
    playSfx(choice === 'trade' || choice === 'pay' ? 'coin' : 'tap');
    setAfter(r);
  };
  return (
    <div className="ww-overlay">
      <div className="ww-card ww-event">
        <h2 className="ww-card__title">{id === 'nation' && nation ? nation.nation : def.title}</h2>
        <div className="ww-event__pic">
          <EventPicture id={id} scarf={scarf} nation={nation} />
        </div>
        {after ? (
          <>
            <p className="ww-event__text">{after.result}</p>
            <div className="ww-choices">
              <button
                type="button"
                className="ww-btn ww-btn--go"
                onClick={() => onDone(after.trip)}
                autoFocus
              >
                OK ▶
              </button>
            </div>
          </>
        ) : (
          <>
            <p className="ww-event__text">{def.text(trip)}</p>
            <div className="ww-choices">
              {def.choices(trip).map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className="ww-btn ww-choice"
                  onClick={() => pick(c.id)}
                >
                  <ChoiceIconView icon={c.icon} size={52} />
                  <span>{c.label}</span>
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

/** A thin bar with a label, for food and energy. */
export function Meter({ value, color, label }: { value: number; color: string; label: string }) {
  return (
    <div className="ww-meter" aria-label={label}>
      <span style={{ width: `${Math.max(0, Math.min(1, value)) * 100}%`, background: color }} />
    </div>
  );
}
