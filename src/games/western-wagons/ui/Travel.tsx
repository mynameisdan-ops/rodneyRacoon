import { Hero } from '../../../art/hero/Hero';
import { avatarForProfile } from '../../../art/hero/avatar';
import { Rodney } from '../../../art/rodney/Rodney';
import type { PlayerView } from '../../../suite/contract';
import { Backdrop, lightFor } from '../art/Backdrop';
import { FamilyMember } from '../art/Family';
import { EnergyFace, ItemIcon, MapIcon } from '../art/Icons';
import { Wagon } from '../art/Wagon';
import { STOPS } from '../content/stops';
import { DIARY } from '../content/story';
import type { Pace, Rations } from '../logic/config';
import { canHunt } from '../logic/hunt';
import { dateText, regionAt, stopAt, TRAIL_MILES } from '../logic/route';
import { foodDays, type Trip } from '../logic/trip';
import { Meter } from './Bits';

/** The trail: the wagon rolling across the land, the trail strip on top, supplies and buttons below. */

const PACE_LABEL: Record<Pace, string> = { slow: 'Slow', steady: 'Steady', fast: 'Fast' };
const RATIONS_LABEL: Record<Rations, string> = { full: 'Full', light: 'Small' };
const NEXT_PACE: Record<Pace, Pace> = { slow: 'steady', steady: 'fast', fast: 'slow' };

interface Props {
  trip: Trip;
  player: PlayerView;
  rolling: boolean;
  onRoll(on: boolean): void;
  onTrip(t: Trip): void;
  onHunt(): void;
  onMap(): void;
  onHome(): void;
}

export function TrailStrip({ trip }: { trip: Trip }) {
  const pct = (m: number) => `${(m / TRAIL_MILES) * 100}%`;
  return (
    <div className="ww-strip">
      <div className="ww-strip__line" />
      <div className="ww-strip__done" style={{ width: pct(trip.mile) }} />
      {STOPS.map((s, i) => (
        <span
          key={s.id}
          className={i < trip.next ? 'ww-strip__dot ww-strip__dot--on' : 'ww-strip__dot'}
          style={{ left: pct(s.mile) }}
        />
      ))}
      <span className="ww-strip__wagon" style={{ left: pct(trip.mile) }} />
    </div>
  );
}

export function Travel({ trip, player, rolling, onRoll, onTrip, onHunt, onMap, onHome }: Props) {
  const region = regionAt(trip.next);
  const next = stopAt(trip.next);
  const left = Math.max(0, Math.round(next.mile - trip.mile));
  const prevMile = trip.next > 0 ? stopAt(trip.next - 1).mile : 0;
  const easy = trip.difficulty === 'easy';
  const days = foodDays(trip);
  const avatar = avatarForProfile(player);
  const lines = DIARY[region];
  const diary = lines[Math.floor(trip.day / 6) % lines.length]!;
  return (
    <div className={rolling ? 'ww-travel ww-rolling' : 'ww-travel'}>
      <Backdrop
        region={region}
        light={lightFor(trip.next)}
        ahead={next.id}
        near={Math.round(Math.max(0, 1 - left / Math.max(1, next.mile - prevMile)) * 10) / 10}
      />
      <div className="ww-top">
        <button type="button" className="ww-btn ww-btn--small" onClick={onHome} aria-label="Home">
          ⌂
        </button>
        <div className="ww-top__mid">
          <TrailStrip trip={trip} />
          <div className="ww-top__info">
            <span className="ww-chip">{dateText(trip.day)}</span>
            <span className="ww-chip ww-chip--next">
              {next.name}: {left} miles
            </span>
          </div>
        </div>
        <button type="button" className="ww-btn ww-btn--small" onClick={onMap} aria-label="Map">
          <MapIcon size={48} />
        </button>
      </div>

      <div className="ww-diary" key={diary}>
        <span className="ww-diary__date">Grandma June’s diary</span>
        {diary}
      </div>

      <div className="ww-caravan">
        <div className="ww-caravan__abe">
          <FamilyMember who="abe" size={150} walking={rolling} />
        </div>
        <div className="ww-caravan__wagon">
          <Wagon oxen={trip.oxen} width={600} />
          <div className="ww-caravan__driver">
            <Hero avatar={avatar} pose="ride" size={120} shadow={false} pet={false} />
          </div>
          <div className="ww-caravan__rodney">
            <Rodney pose="idle" scarf={player.color} size={64} shadow={false} />
          </div>
        </div>
        <div className="ww-caravan__front">
          <FamilyMember who="june" size={150} walking={rolling} />
          <FamilyMember who="tess" size={150} walking={rolling} />
        </div>
      </div>

      <div className="ww-bar">
        <div className="ww-stats">
          <div className="ww-stat" title="Food">
            <ItemIcon item="food" size={42} />
            <div>
              <div className="ww-stat__v">
                {easy ? `${days} days` : `${Math.round(trip.food)} lb`}
              </div>
              <Meter value={days / 40} color={days < 7 ? '#e8736a' : '#5fb86a'} label="Food" />
            </div>
          </div>
          <div className="ww-stat" title="Oxen">
            <ItemIcon item="oxen" size={42} />
            <div className="ww-stat__v">{trip.oxen}</div>
          </div>
          <div className="ww-stat" title="Spare parts">
            <ItemIcon item="parts" size={42} />
            <div className="ww-stat__v">{trip.parts}</div>
          </div>
          {!easy && (
            <>
              <div className="ww-stat" title="Warm clothes">
                <ItemIcon item="clothes" size={42} />
                <div className="ww-stat__v">{trip.clothes}</div>
              </div>
              <div className="ww-stat" title="Shot">
                <ItemIcon item="shot" size={42} />
                <div className="ww-stat__v">{trip.shot}</div>
              </div>
            </>
          )}
          <div className="ww-stat ww-stat--money">${trip.money}</div>
          <div className="ww-stat ww-stat--energy" title="Energy">
            <EnergyFace energy={trip.energy} size={46} />
            <Meter
              value={trip.energy / 100}
              color={trip.energy < 30 ? '#e8736a' : '#f0c050'}
              label="Energy"
            />
          </div>
        </div>
        <div className="ww-controls">
          <button
            type="button"
            className="ww-btn ww-btn--toggle"
            onClick={() => onTrip({ ...trip, pace: NEXT_PACE[trip.pace] })}
          >
            <small>Pace</small>
            {PACE_LABEL[trip.pace]}
          </button>
          <button
            type="button"
            className="ww-btn ww-btn--toggle"
            onClick={() => onTrip({ ...trip, rations: trip.rations === 'full' ? 'light' : 'full' })}
          >
            <small>Meals</small>
            {RATIONS_LABEL[trip.rations]}
          </button>
          <button
            type="button"
            className="ww-btn ww-btn--toggle"
            onClick={onHunt}
            disabled={rolling || !canHunt(trip)}
          >
            <small>1 day</small>
            Hunt
          </button>
          <button
            type="button"
            className={rolling ? 'ww-btn ww-btn--stop' : 'ww-btn ww-btn--go'}
            onClick={() => onRoll(!rolling)}
            data-sound={rolling ? undefined : 'off'}
          >
            {rolling ? 'Stop ■' : 'Go ▶'}
          </button>
        </div>
      </div>
    </div>
  );
}
