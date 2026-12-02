import { shellPaused } from '../../../ui/leaveMenu';
import { useCallback, useEffect, useRef, useState, type ReactElement } from 'react';
import { playSfx, playSting } from '../../../audio/engine';
import { useMusic } from '../../../audio/hooks';
import { Hero } from '../../../art/hero/Hero';
import { avatarForProfile } from '../../../art/hero/avatar';
import { Rodney } from '../../../art/rodney/Rodney';
import { randomSeed } from '../../../game/rng';
import type { GameProps } from '../../../suite/contract';
import { Coin, SpeakerIcon } from '../../../ui/icons';
import { Stars } from '../../../ui/Stars';
import { Backdrop } from '../art/Backdrop';
import { FamilyMember } from '../art/Family';
import { Landmark } from '../art/Landmarks';
import { TrailMap } from '../art/TrailMap';
import { wagonAt } from '../logic/mapPos';
import { Wagon } from '../art/Wagon';
import { IMPACT, STOPS, type StopId } from '../content/stops';
import { WW, type Difficulty } from '../logic/config';
import {
  difficultyFor,
  finishTrip,
  summary,
  tripCoins,
  withTrip,
  type WagonSave,
} from '../logic/progress';
import { dateText, LAST } from '../logic/route';
import { readyToLeave } from '../logic/store';
import {
  leaveStop,
  newTrip,
  restWornOut,
  travelDay,
  tripStars,
  winter,
  type Trip,
} from '../logic/trip';
import { EventCard, FactCard } from './Bits';
import { Hunt } from './Hunt';
import { StopScreen } from './Stop';
import { Store } from './Store';
import { Travel } from './Travel';
import './ww.css';

/** Real milliseconds a trail day takes while the wagon rolls. */
const DAY_MS = 700;

/** Dev-only (`#demo/wagons/<screen>`): open a screen straight away. */
export interface WagonDevStart {
  screen: 'store' | 'travel' | 'stop' | 'river' | 'hunt' | 'map' | 'end' | 'event';
  difficulty?: Difficulty;
  stop?: number;
}

function devTrip(dev: WagonDevStart, fallback: Difficulty): Trip {
  const d = dev.difficulty ?? fallback;
  let t = newTrip(d, 7);
  if (dev.screen === 'store') return t;
  t = { ...t, started: true, oxen: 6, food: 1200, parts: 2, clothes: 4, shot: 30, money: 30 };
  const stop = dev.stop ?? (dev.screen === 'river' ? 1 : dev.screen === 'end' ? LAST : 4);
  const s = STOPS[stop]!;
  t = {
    ...t,
    mile:
      dev.screen === 'travel' || dev.screen === 'hunt' || dev.screen === 'event'
        ? s.mile - 60
        : s.mile,
    next: stop,
    day: WW.departDay + Math.round(s.mile / 14),
    seen: STOPS.slice(0, stop).map((x) => x.id),
  };
  if (dev.screen === 'stop' || dev.screen === 'river' || dev.screen === 'end')
    t = { ...t, pending: { kind: 'arrive', stop } };
  if (dev.screen === 'event') t = { ...t, pending: { kind: 'event', id: 'rodney' } };
  return t;
}

type Overlay =
  | { kind: 'map' }
  | { kind: 'card'; id: StopId }
  | { kind: 'hunt'; trip: Trip }
  | { kind: 'shop' }
  | null;

export default function WagonGame(props: GameProps<WagonSave> & { devStart?: WagonDevStart }) {
  const { player, save, update, earn, logFacts, exit, devStart } = props;
  const difficulty = difficultyFor(save, player.age);
  const [trip, setTripState] = useState<Trip | null>(() =>
    devStart ? devTrip(devStart, difficulty) : save.trip,
  );
  const [overlay, setOverlay] = useState<Overlay>(() =>
    devStart?.screen === 'map'
      ? { kind: 'map' }
      : devStart?.screen === 'hunt'
        ? { kind: 'hunt', trip: devTrip(devStart, difficulty) }
        : null,
  );
  const [rolling, setRolling] = useState(false);
  const [picking, setPicking] = useState(false);
  const [finished, setFinished] = useState<{ trip: Trip; coins: number } | null>(null);
  const tripRef = useRef(trip);
  useMusic('wagons', rolling ? 'full' : 'groove');

  /** Sets the trip; `persist` writes it to the save (after every leg, stop and choice). */
  const setTrip = useCallback(
    (t: Trip | null, persist = true) => {
      setTripState(t);
      tripRef.current = t;
      if (persist && !devStart) update((s) => (t ? withTrip(s, t) : { ...s, trip: null }));
    },
    [update, devStart],
  );

  // The wagon rolls a day at a time until something happens.
  useEffect(() => {
    if (!rolling) return;
    const id = window.setInterval(() => {
      const cur = tripRef.current;
      if (!cur || document.hidden || shellPaused()) return;
      const next = travelDay(cur);
      const stopped = next.pending !== null;
      setTrip(next, stopped || next.day % 5 === 0);
      if (stopped) {
        setRolling(false);
        const p = next.pending!;
        if (p.kind === 'arrive') playSting('win');
        else if (p.kind === 'event') playSfx('alert');
      } else if (next.day % 4 === 0) playSfx('creak');
    }, DAY_MS);
    return () => window.clearInterval(id);
  }, [rolling, setTrip]);

  // Leaving the game mid-leg keeps the latest day.
  useEffect(
    () => () => {
      const t = tripRef.current;
      if (t && !devStart) update((s) => withTrip(s, t));
    },
    [update, devStart],
  );

  const start = (day?: number) => {
    setPicking(false);
    setTrip(newTrip(difficulty, randomSeed(), day));
    setOverlay({ kind: 'card', id: 'independence' });
  };

  const finish = (t: Trip) => {
    const coins = earn(tripCoins(t));
    update((s) => finishTrip(s, t));
    setTripState(null);
    tripRef.current = null;
    setFinished({ trip: t, coins });
    playSting('home');
  };

  // ---- Overlays that take the whole screen ----
  if (finished) {
    return (
      <Arrival
        trip={finished.trip}
        coins={finished.coins}
        player={props.player}
        onDone={() => setFinished(null)}
      />
    );
  }

  if (overlay?.kind === 'hunt') {
    return (
      <div className="ww-root">
        <Hunt
          trip={overlay.trip}
          onDone={(t) => {
            setOverlay(null);
            setTrip({ ...t, pending: null });
          }}
        />
      </div>
    );
  }

  let screen: ReactElement;
  if (!trip) {
    screen = picking ? (
      <Departure onPick={start} onBack={() => setPicking(false)} />
    ) : (
      <Title
        {...props}
        difficulty={difficulty}
        onNew={() => (difficulty === 'hard' ? setPicking(true) : start())}
      />
    );
  } else if (!trip.started || overlay?.kind === 'shop') {
    const atStop = trip.pending?.kind === 'arrive' ? STOPS[trip.pending.stop]! : STOPS[0]!;
    screen = (
      <div className="ww-shopwrap">
        <Backdrop region={atStop.region} />
        <Store
          trip={trip}
          markup={atStop.prices ?? 1}
          title={trip.started ? `${atStop.name} store` : 'General Store, Independence'}
          leaveLabel={trip.started ? 'Done ▶' : 'Hit the trail ▶'}
          canLeave={readyToLeave(trip)}
          onTrip={(t) => setTrip(t)}
          onLog={logFacts}
          onLeave={() => {
            if (trip.started) setOverlay(null);
            else {
              playSfx('whipcrack');
              playSfx('moo');
              setTrip({ ...trip, started: true });
            }
          }}
        />
      </div>
    );
  } else if (trip.pending?.kind === 'arrive') {
    const p = trip.pending;
    screen =
      p.stop === LAST ? (
        <EndStop trip={trip} onFinish={() => finish(leaveStop(trip))} />
      ) : (
        <StopScreen
          key={p.stop}
          trip={trip}
          stop={p.stop}
          player={player}
          onTrip={(t) => setTrip(t)}
          onShop={() => setOverlay({ kind: 'shop' })}
          onLeave={(t) => setTrip(leaveStop({ ...t, pending: p }))}
        />
      );
  } else {
    screen = (
      <Travel
        trip={trip}
        player={player}
        rolling={rolling}
        onRoll={(on) => {
          if (on) playSfx('whipcrack');
          setRolling(on);
          if (!on) setTrip(trip);
        }}
        onTrip={(t) => setTrip(t)}
        onHunt={() => {
          setRolling(false);
          setOverlay({ kind: 'hunt', trip });
        }}
        onMap={() => {
          setRolling(false);
          setOverlay({ kind: 'map' });
        }}
        onHome={() => {
          setRolling(false);
          setTrip(trip);
          setTripState(null);
          exit();
        }}
      />
    );
  }

  const p = trip?.pending;
  return (
    <div className="ww-root">
      {screen}
      {trip && p?.kind === 'event' && (
        <EventCard
          key={`${p.id}-${trip.day}`}
          trip={trip}
          id={p.id}
          scarf={player.color}
          onDone={(t) => setTrip(t)}
          onHunt={(t) => setOverlay({ kind: 'hunt', trip: { ...t, pending: null } })}
        />
      )}
      {trip && p?.kind === 'wornOut' && (
        <Notice
          title="Everyone is worn out"
          text="The family rests for three days. Try a slower pace or full meals."
          onOk={() => setTrip(restWornOut(trip))}
        />
      )}
      {trip && p?.kind === 'winter' && (
        <Notice
          title="Snow in the mountains!"
          text="It is too late to cross before winter. The family waits at the fort until spring."
          onOk={() => setTrip(winter(trip))}
        />
      )}
      {overlay?.kind === 'map' && trip && (
        <div className="ww-overlay ww-overlay--map">
          <TrailMap
            seen={trip.seen}
            wagon={wagonAt(trip.mile, trip.next)}
            onPick={(id) => setOverlay({ kind: 'card', id })}
          />
          <button
            type="button"
            className="ww-btn ww-btn--small ww-map__close"
            onClick={() => setOverlay(null)}
            aria-label="Close"
          >
            ✕
          </button>
        </div>
      )}
      {overlay?.kind === 'card' && (
        <div className="ww-overlay">
          <div className="ww-card ww-cardview">
            <FactCard
              card={STOPS.find((s) => s.id === overlay.id)!.card}
              title={STOPS.find((s) => s.id === overlay.id)!.name}
            />
            <button
              type="button"
              className="ww-btn ww-btn--go"
              onClick={() => setOverlay(trip?.started ? { kind: 'map' } : null)}
              autoFocus
            >
              OK ▶
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function Notice({ title, text, onOk }: { title: string; text: string; onOk(): void }) {
  return (
    <div className="ww-overlay">
      <div className="ww-card ww-event">
        <h2 className="ww-card__title">{title}</h2>
        <p className="ww-event__text">{text}</p>
        <div className="ww-choices">
          <button type="button" className="ww-btn ww-btn--go" onClick={onOk} autoFocus>
            OK ▶
          </button>
        </div>
      </div>
    </div>
  );
}

const DIFF_LABEL: Record<Difficulty, string> = { easy: 'Easy', medium: 'Medium', hard: 'Hard' };

function Title({
  player,
  save,
  saveFailed,
  muted,
  setMuted,
  exit,
  difficulty,
  onNew,
}: GameProps<WagonSave> & { difficulty: Difficulty; onNew(): void }) {
  const { stars, maxStars } = summary(save);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter') onNew();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onNew]);
  return (
    <div className="ww-title ww-rolling">
      <Backdrop region="prairie" />
      <button
        type="button"
        className="ww-btn ww-btn--small ww-title__home"
        onClick={exit}
        aria-label="Home"
      >
        ⌂
      </button>
      <button
        type="button"
        className="ww-btn ww-btn--small ww-title__mute"
        onClick={() => setMuted(!muted)}
        aria-label="Sound"
      >
        <SpeakerIcon on={!muted} size={44} />
      </button>
      <h1 className="ww-logo">
        <span>Western</span> <span>Wagons</span>
      </h1>
      <div className="ww-title__cast">
        <div className="ww-title__wagon">
          <Wagon oxen={6} width={560} />
          <div className="ww-caravan__driver ww-title__driver">
            <Hero
              avatar={avatarForProfile(player)}
              pose="ride"
              size={112}
              shadow={false}
              pet={false}
            />
          </div>
          <div className="ww-caravan__rodney">
            <Rodney pose="wave" scarf={player.color} size={64} shadow={false} />
          </div>
        </div>
        <div className="ww-title__family">
          <FamilyMember who="june" size={130} />
          <FamilyMember who="tess" size={130} />
        </div>
      </div>
      <div className="ww-title__info">
        <span className="ww-chip">{DIFF_LABEL[difficulty]}</span>
        <span className="ww-chip">
          ★ {stars} / {maxStars}
        </span>
        {save.trips > 0 && <span className="ww-chip">Trips: {save.trips}</span>}
      </div>
      <button type="button" className="ww-btn ww-btn--go ww-title__play" onClick={onNew}>
        New trip ▶
      </button>
      {saveFailed && (
        <div className="ww-savefail">Progress can't be saved on this device right now.</div>
      )}
    </div>
  );
}

/** Hard: pick the month to leave. Too early is mud and no grass; too late risks snow. */
function Departure({ onPick, onBack }: { onPick(day: number): void; onBack(): void }) {
  return (
    <div className="ww-title">
      <Backdrop region="prairie" />
      <div className="ww-overlay">
        <div className="ww-card ww-event">
          <h2 className="ww-card__title">When do we leave?</h2>
          <p className="ww-event__text">
            Too early, and the trail is muddy with no grass for the oxen. Too late, and snow may
            close the mountains.
          </p>
          <div className="ww-choices">
            {WW.departures.map((d) => (
              <button
                key={d.day}
                type="button"
                className="ww-btn ww-choice"
                onClick={() => onPick(d.day)}
              >
                {d.label}
              </button>
            ))}
          </div>
          <button type="button" className="ww-btn ww-btn--small" onClick={onBack} aria-label="Back">
            ◀
          </button>
        </div>
      </div>
    </div>
  );
}

/** Oregon City: the card, then the cabin. */
function EndStop({ trip, onFinish }: { trip: Trip; onFinish(): void }) {
  const s = STOPS[LAST]!;
  return (
    <div className="ww-stop">
      <Backdrop region="columbia" />
      <Landmark id="oregonCity" />
      <div className="ww-stop__head">
        <h1 className="ww-stop__name">{s.name}</h1>
        <span className="ww-chip">{dateText(trip.day)}</span>
      </div>
      <div className="ww-stop__panel">
        <FactCard card={s.card} />
        <div className="ww-stop__actions">
          <button type="button" className="ww-btn ww-btn--go" onClick={onFinish} autoFocus>
            We made it! ▶
          </button>
        </div>
      </div>
    </div>
  );
}

function Arrival({
  trip,
  coins,
  player,
  onDone,
}: {
  trip: Trip;
  coins: number;
  player: GameProps<WagonSave>['player'];
  onDone(): void;
}) {
  const [page, setPage] = useState<'cabin' | 'think'>('cabin');
  const stars = tripStars(trip);
  const days = trip.day - trip.startDay;
  return (
    <div className="ww-root ww-arrival">
      <Backdrop region="columbia" />
      <svg className="ww-layer" viewBox="0 0 1280 800" aria-hidden>
        <g transform="translate(760 300)">
          <path
            d="M0 200 L0 90 L170 20 L340 90 L340 200Z"
            fill="#9a6a3a"
            stroke="#1a1220"
            strokeWidth={5}
          />
          {[110, 140, 170].map((y) => (
            <path key={y} d={`M0 ${y} L340 ${y}`} stroke="#6a4424" strokeWidth={4} />
          ))}
          <path
            d="M-20 96 L170 10 L360 96"
            fill="none"
            stroke="#5a3a22"
            strokeWidth={18}
            strokeLinecap="round"
          />
          <rect
            x={140}
            y={120}
            width={60}
            height={80}
            fill="#4a3022"
            stroke="#1a1220"
            strokeWidth={4}
          />
          <rect
            x={40}
            y={110}
            width={56}
            height={44}
            fill="#f4e08a"
            stroke="#1a1220"
            strokeWidth={4}
          />
          <rect
            x={250}
            y={110}
            width={56}
            height={44}
            fill="#f4e08a"
            stroke="#1a1220"
            strokeWidth={4}
          />
          <rect
            x={270}
            y={0}
            width={34}
            height={70}
            fill="#7a6a6a"
            stroke="#1a1220"
            strokeWidth={4}
          />
        </g>
      </svg>
      <div className="ww-arrival__cast">
        <Hero avatar={avatarForProfile(player)} pose="cheer" size={220} />
        <FamilyMember who="abe" size={190} walking={false} />
        <FamilyMember who="june" size={180} walking={false} />
        <FamilyMember who="tess" size={160} walking={false} />
        <Rodney pose="cheer" scarf={player.color} size={120} />
      </div>
      {page === 'cabin' ? (
        <div className="ww-card ww-arrival__card">
          <h2 className="ww-card__title">Home in Oregon!</h2>
          <Stars count={stars} size={60} />
          <p className="ww-event__text">
            {days} days on the trail{trip.wintered ? ', with a winter at the fort' : ''}.
          </p>
          <div className="ww-arrival__coins">
            <Coin size={44} /> +{coins}
          </div>
          <button
            type="button"
            className="ww-btn ww-btn--go"
            onClick={() => setPage('think')}
            autoFocus
          >
            Next ▶
          </button>
        </div>
      ) : (
        <div className="ww-card ww-arrival__card ww-arrival__card--think">
          <FactCard card={IMPACT} title="Whose land?" />
          <button type="button" className="ww-btn ww-btn--go" onClick={onDone} autoFocus>
            OK ▶
          </button>
        </div>
      )}
    </div>
  );
}
