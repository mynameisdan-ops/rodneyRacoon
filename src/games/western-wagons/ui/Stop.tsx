import { MenuButton } from '../../../ui/MenuButton';
import { useMemo, useState } from 'react';
import { playSfx } from '../../../audio/engine';
import { createRng, randomSeed } from '../../../game/rng';
import type { PlayerView } from '../../../suite/contract';
import { Backdrop } from '../art/Backdrop';
import { Landmark } from '../art/Landmarks';
import { Wagon } from '../art/Wagon';
import { RIVER_CARD, STOPS } from '../content/stops';
import {
  cross,
  crossingOptions,
  dalles,
  dallesOptions,
  fortRest,
  riverDepth,
  type Crossed,
  type CrossingOption,
} from '../logic/river';
import { dateText } from '../logic/route';
import type { Trip } from '../logic/trip';
import { FactCard } from './Bits';
import { PlaceCard, RealPlaceButton, StoryLine } from './PlaceCard';

/** A stop on the trail: its painting and card, and what can be done there. */

interface Props {
  trip: Trip;
  stop: number;
  player: PlayerView;
  onTrip(t: Trip): void;
  onLeave(t: Trip): void;
  onShop(): void;
}

export function StopScreen({ trip, stop, player, onTrip, onLeave, onShop }: Props) {
  const s = STOPS[stop]!;
  const [rested, setRested] = useState(false);
  const [place, setPlace] = useState(false);
  const region =
    s.kind === 'river' || s.kind === 'choice' ? STOPS[Math.max(0, stop - 1)]!.region : s.region;
  return (
    <div className="ww-stop">
      <Backdrop region={region} />
      <Landmark id={s.id} />
      {s.id === 'indRock' && (
        <div className="ww-carve" aria-hidden>
          {player.name}
          <small>1849</small>
        </div>
      )}
      <RealPlaceButton id={s.id} onOpen={() => setPlace(true)} small={!!s.river} />
      {place && <PlaceCard id={s.id} onClose={() => setPlace(false)} />}
      <div className="ww-stop__menu">
        <MenuButton className="ww-btn ww-btn--small" />
      </div>
      <div className="ww-stop__head">
        <h1 className="ww-stop__name">{s.name}</h1>
        <span className="ww-chip">{dateText(trip.day)}</span>
      </div>
      {s.river ? (
        <RiverPanel trip={trip} stop={stop} onLeave={onLeave} />
      ) : s.kind === 'choice' ? (
        <DallesPanel trip={trip} onLeave={onLeave} />
      ) : (
        <div className="ww-stop__panel">
          <StoryLine id={s.id} />
          <FactCard card={s.card} compact />
          <div className="ww-stop__actions">
            {s.kind === 'fort' && (
              <>
                <button type="button" className="ww-btn" onClick={onShop}>
                  Shop
                </button>
                <button
                  type="button"
                  className="ww-btn"
                  disabled={rested}
                  onClick={() => {
                    setRested(true);
                    onTrip(fortRest(trip));
                  }}
                >
                  Rest 2 days
                </button>
              </>
            )}
            <button
              type="button"
              className="ww-btn ww-btn--go"
              onClick={() => onLeave(trip)}
              autoFocus
            >
              Go on ▶
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function costText(o: CrossingOption): string {
  if (o.cost.money) return `$${o.cost.money}`;
  if (o.cost.clothes) return '1 set of clothes';
  if (o.id === 'float') return '1 day';
  if (o.id === 'south') return '6 days';
  if (o.id === 'wait') return '1 day';
  return 'free';
}

function RiverPanel({
  trip: start,
  stop,
  onLeave,
}: {
  trip: Trip;
  stop: number;
  onLeave(t: Trip): void;
}) {
  const s = STOPS[stop]!;
  const river = s.river!;
  const [trip, setTrip] = useState(start);
  const [waits, setWaits] = useState(0);
  const [done, setDone] = useState<Crossed | null>(null);
  const depth = riverDepth(trip, stop, river, waits);
  const options = crossingOptions(trip, river);
  const first = stop === 1;
  const rng = useMemo(() => createRng(randomSeed()), []);

  const pick = (o: CrossingOption) => {
    const r = cross(trip, o, depth, rng);
    if (r.outcome === 'waited') {
      setTrip(r.trip);
      setWaits((w) => w + 1);
      return;
    }
    playSfx(r.outcome === 'safe' ? 'water' : 'splash', {
      size: r.outcome === 'tipped' ? 1.2 : 0.8,
    });
    setDone(r);
  };

  const card = first
    ? { ...s.card, more: RIVER_CARD.fact, sources: [...s.card.sources, ...RIVER_CARD.sources] }
    : s.card;

  return (
    <>
      <div className={done ? `ww-river ww-river--${done.outcome}` : 'ww-river'}>
        <svg
          className="ww-river__water"
          viewBox="0 0 1280 300"
          preserveAspectRatio="none"
          aria-hidden
        >
          <path d="M0 40 C300 20 900 60 1280 30 L1280 300 L0 300Z" fill="#4a8ab0" />
          <path d="M0 0 L470 0 C500 100 420 200 380 300 L0 300Z" fill="#7ea05e" />
          <path d="M470 0 C500 100 420 200 380 300" fill="none" stroke="#5a7a3e" strokeWidth={10} />
          <path
            d="M480 70 C700 50 900 90 1280 60"
            fill="none"
            stroke="#9ccbe4"
            strokeWidth={6}
            opacity={0.6}
          />
          <path
            d="M100 140 q30 -14 60 0 q30 14 60 0 M600 180 q30 -14 60 0 M900 120 q30 -14 60 0"
            fill="none"
            stroke="#cfe8f4"
            strokeWidth={5}
            opacity={0.7}
          />
        </svg>
        <div className="ww-river__stick" aria-label={`${depth} feet deep`}>
          {[5, 4, 3, 2, 1].map((f) => (
            <span
              key={f}
              className={f <= depth ? 'ww-river__mark ww-river__mark--wet' : 'ww-river__mark'}
            >
              {f}
            </span>
          ))}
          <div className="ww-river__depth">{depth} ft</div>
        </div>
        <div className="ww-river__wagon">
          <Wagon oxen={trip.oxen} width={420} />
        </div>
      </div>
      <div className="ww-stop__panel ww-stop__panel--river">
        {done ? (
          <>
            <p className="ww-result">{done.result}</p>
            <button
              type="button"
              className="ww-btn ww-btn--go"
              onClick={() => onLeave(done.trip)}
              autoFocus
            >
              Go on ▶
            </button>
          </>
        ) : (
          <>
            {options.length <= 3 && <StoryLine id={s.id} />}
            <FactCard card={card} compact={options.length > 3} />
            <div className="ww-crossing">
              {options.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  className="ww-btn ww-cross"
                  disabled={!o.ok}
                  onClick={() => pick(o)}
                >
                  <span>{o.label}</span>
                  <small>{costText(o)}</small>
                </button>
              ))}
            </div>
            {trip.difficulty !== 'easy' && (
              <div className="ww-hint">Fording is safest when the river is under 3 feet deep.</div>
            )}
          </>
        )}
      </div>
    </>
  );
}

const DALLES_NOTE = { raft: 'fast, risky', canoe: 'safer', barlow: 'slow, safe' } as const;

function DallesPanel({ trip, onLeave }: { trip: Trip; onLeave(t: Trip): void }) {
  const s = STOPS.find((x) => x.id === 'dalles')!;
  const [done, setDone] = useState<Crossed | null>(null);
  const rng = useMemo(() => createRng(randomSeed()), []);
  return (
    <div className="ww-stop__panel">
      {done ? (
        <>
          <p className="ww-result">{done.result}</p>
          <button
            type="button"
            className="ww-btn ww-btn--go"
            onClick={() => onLeave(done.trip)}
            autoFocus
          >
            Go on ▶
          </button>
        </>
      ) : (
        <>
          <StoryLine id={s.id} />
          <FactCard card={s.card} compact />
          <div className="ww-crossing">
            {dallesOptions(trip).map((o) => (
              <button
                key={o.id}
                type="button"
                className="ww-btn ww-cross"
                disabled={!o.ok}
                onClick={() => {
                  playSfx(o.id === 'barlow' ? 'creak' : 'water', { size: 0.8 });
                  setDone(dalles(trip, o.id, rng));
                }}
              >
                <span>{o.label}</span>
                <small>
                  {o.toll ? `$${o.toll}, ` : ''}
                  {DALLES_NOTE[o.id]}
                </small>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
