import type { PlayerView } from '../../suite/contract';
import { Choices, Stat } from '../../ui/SettingsParts';
import { percent } from '../../ui/format';
import { SCENE_NAMES } from './art/scenes';
import { bandFor, boardPlace, rating, summary, type CrunchSave } from './logic/progress';
import { BAND_FAMILIES, type Band, type Family } from './logic/rules';

/** The parent's Crunchy Numbers tabs in Settings. */

const BAND_LABEL: Record<Band | 'auto', string> = {
  auto: 'By age',
  young: '6–7',
  middle: '8–9',
  older: '10–12',
};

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

interface SettingsProps {
  player: PlayerView;
  save: CrunchSave;
  update(next: CrunchSave): void;
}

export function CrunchySettings({ player, save, update }: SettingsProps) {
  const set = (settings: Partial<CrunchSave['settings']>) =>
    update({ ...save, settings: { ...save.settings, ...settings } });
  const auto =
    BAND_LABEL[bandFor({ ...save, settings: { ...save.settings, band: 'auto' } }, player.age)];
  return (
    <>
      <Choices
        label="Critters"
        value={save.settings.calm}
        options={[
          { value: false, text: 'Normal' },
          { value: true, text: 'Calm' },
        ]}
        onPick={(calm) => set({ calm })}
      />
      <Choices
        label="Rules for ages"
        value={save.settings.band}
        options={(['auto', 'young', 'middle', 'older'] as const).map((b) => ({
          value: b,
          text: b === 'auto' ? `By age (${auto})` : BAND_LABEL[b],
        }))}
        onPick={(band) => set({ band })}
      />
    </>
  );
}

export function CrunchyProgress({ player, save }: { player: PlayerView; save: CrunchSave }) {
  const band = bandFor(save, player.age);
  const place = boardPlace(save.board);
  const { stars, maxStars } = summary(save);
  return (
    <>
      <div className="progress__stats">
        <Stat label="Next board" value={`${SCENE_NAMES[place.scene - 1]} ${place.boardInWorld}`} />
        <Stat label="Boards cleared" value={String(save.board - 1)} />
        <Stat label="Stars" value={`${stars} / ${maxStars}`} />
        <Stat label="Points" value={String(save.points)} />
      </div>
      <div className="cn-parent">
        {BAND_FAMILIES[band].map((f: Family) => {
          const r = rating(save, f, band, player.age);
          return (
            <div key={f} className="cn-parent__row">
              <span className="cn-parent__label">{FAMILY_LABEL[f]}</span>
              <span className="cn-parent__bar">
                <span style={{ width: percent(r) }} />
              </span>
              <span>
                {save.ratings[f] === undefined ? 'not played yet' : `level ${percent(r)}`}
              </span>
            </div>
          );
        })}
      </div>
    </>
  );
}
