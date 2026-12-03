import { useCallback, useState } from 'react';
import { avatarForProfile } from '../../../art/hero/avatar';
import { Hero } from '../../../art/hero/Hero';
import { Rodney } from '../../../art/rodney/Rodney';
import { useMusic } from '../../../audio/hooks';
import { createRng, randomSeed } from '../../../game/rng';
import type { GameProps } from '../../../suite/contract';
import { SpeakerIcon } from '../../../ui/icons';
import { REGIONS, type RegionId } from '../content/places';
import { Backdrop } from '../art/Backdrop';
import { SuspectArt } from '../art/Cast';
import { WorldMap, project } from '../art/WorldMap';
import { getSuspect, MAGPIE_ID } from '../content/gang';
import { DIFFICULTY_LABEL, MM } from '../logic/config';
import { planCase } from '../logic/plan';
import { caseCoins, caseStars, startCase, type CaseState } from '../logic/play';
import {
  afterCase,
  bandFor,
  difficultyFor,
  nextCase,
  rankFor,
  regionDone,
  summary,
  type MagpieSave,
} from '../logic/progress';
import { CaseRunner } from './CaseRunner';
import { Passport } from './parts';
import './magpie.css';

/** Dev-only (`#demo/magpie/<region>/<case>`): open a case straight away, with a fixed seed. */
export interface MagpieDevStart {
  region: RegionId;
  caseNo: number;
  seed?: number;
}

/** Where each region's button sits on the HQ map (lat, lon). */
const REGION_SPOT: Record<RegionId, [number, number]> = {
  northAmerica: [44, -102],
  southAmerica: [-14, -60],
  europe: [52, 14],
  africa: [6, 20],
  asia: [44, 96],
  oceania: [-26, 136],
};

const MAP_PX = 900;

type View = { kind: 'hq' } | { kind: 'case'; key: number; start: CaseState };

/** Magpie on the Map: the Bureau (pick a region), then a case. */
export default function MagpieGame(props: GameProps<MagpieSave> & { devStart?: MagpieDevStart }) {
  const { player, save, update, earn } = props;

  const plan = useCallback(
    (region: RegionId, caseNo: number, seed: number): CaseState => {
      const band = bandFor(save, player.age);
      const p = planCase({ region, caseNo, band, seed, misses: save.misses }, createRng(seed));
      return startCase(p, save.settings.days);
    },
    [save, player.age],
  );

  const [view, setView] = useState<View>(() =>
    props.devStart
      ? {
          kind: 'case',
          key: 0,
          start: plan(props.devStart.region, props.devStart.caseNo, props.devStart.seed ?? 1),
        }
      : { kind: 'hq' },
  );
  useMusic('magpie', view.kind === 'case' ? 'quiet' : 'full');

  const open = (region: RegionId, caseNo = nextCase(save, region)) => {
    const seed = randomSeed();
    setView({ kind: 'case', key: seed, start: plan(region, caseNo, seed) });
  };

  const onEnd = useCallback(
    (s: CaseState) => {
      update((prev) => afterCase(prev, s));
      const stars = caseStars(s);
      return stars > 0 ? earn(caseCoins(stars)) : 0;
    },
    [update, earn],
  );

  if (view.kind === 'case') {
    const { region, caseNo } = view.start.plan;
    return (
      <CaseRunner
        key={view.key}
        player={player}
        start={view.start}
        voice={save.settings.voice}
        onEnd={onEnd}
        onLeave={() => setView({ kind: 'hq' })}
        onRetry={() => open(region, caseNo)}
      />
    );
  }

  return <Bureau {...props} onOpen={(r) => open(r)} />;
}

function Bureau({
  player,
  save,
  saveFailed,
  muted,
  setMuted,
  exit,
  onOpen,
}: GameProps<MagpieSave> & { onOpen(region: RegionId): void }) {
  const [passport, setPassport] = useState(false);
  const { stars, maxStars } = summary(save);
  const scale = MAP_PX / 1200;
  return (
    <div className="mm-root mm-hq">
      <Backdrop region="hq" />
      <div className="mm-hq__wall" />
      <button
        type="button"
        className="mm-btn mm-btn--small mm-hq__home"
        onClick={exit}
        aria-label="Home"
      >
        ⌂
      </button>
      <button
        type="button"
        className="mm-btn mm-btn--small mm-hq__mute"
        onClick={() => setMuted(!muted)}
        aria-label="Sound"
      >
        <SpeakerIcon on={!muted} size={44} />
      </button>
      <h1 className="mm-logo">
        <span>Magpie</span> <small>on the</small> <span>Map</span>
      </h1>
      <div className="mm-hq__map">
        <WorldMap width={MAP_PX} />
        {REGIONS.map((r) => {
          const [lat, lon] = REGION_SPOT[r.id];
          const q = project(lat, lon);
          const solved = save.solved[r.id] ?? 0;
          const done = regionDone(save, r.id);
          let rs = 0;
          for (let c = 1; c <= MM.casesPerRegion; c++) rs += save.stars[`${r.id}-${c}`] ?? 0;
          return (
            <button
              key={r.id}
              type="button"
              className={`mm-region${done ? ' mm-region--done' : ''}`}
              style={{ left: q.x * scale, top: q.y * scale, ['--mm-region' as string]: r.color }}
              onClick={() => onOpen(r.id)}
            >
              <span className="mm-region__name">{r.name}</span>
              <span
                className="mm-region__cases"
                aria-label={`${solved} of ${MM.casesPerRegion} cases`}
              >
                {Array.from({ length: MM.casesPerRegion }, (_, i) => (
                  <span key={i} className={i < solved ? 'mm-dot mm-dot--on' : 'mm-dot'} />
                ))}
              </span>
              <span className="mm-region__stars">★ {rs}</span>
            </button>
          );
        })}
      </div>
      <div className="mm-hq__cast">
        <Rodney pose="wave" scarf={player.color} size={220} />
        <Hero avatar={avatarForProfile(player)} pose="idle" size={250} />
      </div>
      <div className="mm-hq__wanted">
        <span className="mm-hq__wanted-title">Wanted</span>
        <SuspectArt suspect={getSuspect(MAGPIE_ID)} size={150} />
      </div>
      <div className="mm-hq__info">
        <div className="mm-chip">{rankFor(save.catches)}</div>
        <div className="mm-chip">{DIFFICULTY_LABEL[difficultyFor(save, player.age)]}</div>
        <div className="mm-chip">
          ★ {stars} / {maxStars}
        </div>
        <button type="button" className="mm-btn mm-hq__passport" onClick={() => setPassport(true)}>
          Passport {save.passport.length}
        </button>
      </div>
      {saveFailed && (
        <div className="mm-savefail">Progress can't be saved on this device right now.</div>
      )}
      {passport && <Passport stamps={save.passport} onClose={() => setPassport(false)} />}
    </div>
  );
}
