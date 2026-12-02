import { Rodney } from '../../art/rodney/Rodney';
import { defineGame, type PlayerView } from '../../suite/contract';
import { BAND_FAMILIES, type Band, type Family } from './logic/rules';
import {
  bandFor,
  boardPlace,
  emptySave,
  migrateSave,
  rating,
  resetSave,
  SAVE_VERSION,
  summary,
  type CrunchSave,
} from './logic/progress';
import { SCENE_NAMES } from './art/Backdrop';
import './ui/crunchy.css';

/** Crunchy Numbers as the suite sees it: its tile, save, and parent tabs. */

function Tile({ size }: { size: number }) {
  return (
    <div className="cn-tile" style={{ width: size, height: size }}>
      <Rodney pose="chew" size={size * 0.8} shadow={false} />
    </div>
  );
}

const BAND_LABEL: Record<Band | 'auto', string> = { auto: 'By age', young: '6–7', middle: '8–9', older: '10–12' };

const FAMILY_LABEL: Record<Family, string> = {
  make: 'Make a number (+ −)',
  evenOdd: 'Even and odd',
  compare: 'Bigger and smaller',
  multiples: 'Multiples of 2–10',
  timesDivide: 'Equals (× ÷)',
  bigAdd: 'Equals (+ − to 100)',
  multiplesBig: 'Multiples of 6–12',
  factors: 'Factors',
  primes: 'Primes',
  mixed: 'Equals (all four)',
  fractions: 'Fractions',
};

function Settings({ player, save, update }: { player: PlayerView; save: CrunchSave; update(next: CrunchSave): void }) {
  const set = (settings: Partial<CrunchSave['settings']>) => update({ ...save, settings: { ...save.settings, ...settings } });
  return (
    <div className="cn-parent">
      <div className="cn-parent__row">
        <span className="cn-parent__label">Critters</span>
        <button type="button" className="cn-parent__choice" aria-pressed={!save.settings.calm} onClick={() => set({ calm: false })}>
          Normal
        </button>
        <button type="button" className="cn-parent__choice" aria-pressed={save.settings.calm} onClick={() => set({ calm: true })}>
          Calm
        </button>
      </div>
      <div className="cn-parent__row">
        <span className="cn-parent__label">Rules</span>
        {(['auto', 'young', 'middle', 'older'] as const).map((b) => (
          <button key={b} type="button" className="cn-parent__choice" aria-pressed={save.settings.band === b} onClick={() => set({ band: b })}>
            {BAND_LABEL[b]}
          </button>
        ))}
        {save.settings.band === 'auto' && <span>(now {BAND_LABEL[bandFor(save, player.age)]})</span>}
      </div>
    </div>
  );
}

function Progress({ player, save }: { player: PlayerView; save: CrunchSave }) {
  const band = bandFor(save, player.age);
  const place = boardPlace(save.board);
  const { stars, maxStars } = summary(save);
  return (
    <div className="cn-parent">
      <div>
        Next board: {SCENE_NAMES[place.scene - 1]} {place.boardInWorld} (board {save.board}). Stars {stars} of {maxStars}.
        Points {save.points}.
      </div>
      {BAND_FAMILIES[band].map((f) => {
        const r = rating(save, f, band, player.age);
        return (
          <div key={f} className="cn-parent__row">
            <span className="cn-parent__label">{FAMILY_LABEL[f]}</span>
            <span className="cn-parent__bar">
              <span style={{ width: `${Math.round(r * 100)}%` }} />
            </span>
          </div>
        );
      })}
    </div>
  );
}

export const crunchyNumbers = defineGame<CrunchSave>({
  id: 'crunchy-numbers',
  title: 'Crunchy Numbers',
  ages: [6, 12],
  Tile,
  load: () => import('./ui/CrunchyGame'),
  save: {
    version: SAVE_VERSION,
    empty: () => emptySave(),
    migrate: (raw) => migrateSave(raw),
  },
  summary,
  reset: (save) => resetSave(save),
  Settings,
  Progress,
});
