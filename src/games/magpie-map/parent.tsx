import type { PlayerView } from '../../suite/contract';
import { Choices, Stat } from '../../ui/SettingsParts';
import { PLACES, REGIONS, getPlace, type Band } from './content/places';
import { MM } from './logic/config';
import { bandFor, rankFor, summary, type MagpieSave } from './logic/progress';

/** The parent's Magpie on the Map tabs in Settings. */

const BAND_LABEL: Record<Band | 'auto', string> = {
  auto: 'By age',
  young: '6–7',
  middle: '8–9',
  older: '10–12',
};

interface SettingsProps {
  player: PlayerView;
  save: MagpieSave;
  update(next: MagpieSave): void;
}

export function MagpieSettings({ player, save, update }: SettingsProps) {
  const set = (settings: Partial<MagpieSave['settings']>) =>
    update({ ...save, settings: { ...save.settings, ...settings } });
  const auto =
    BAND_LABEL[bandFor({ ...save, settings: { ...save.settings, band: 'auto' } }, player.age)];
  return (
    <>
      <Choices
        label="Clues for ages"
        value={save.settings.band}
        options={(['auto', 'young', 'middle', 'older'] as const).map((b) => ({
          value: b,
          text: b === 'auto' ? `By age (${auto})` : BAND_LABEL[b],
        }))}
        onPick={(band) => set({ band })}
      />
      <Choices
        label="Witnesses read aloud"
        value={save.settings.voice}
        options={[
          { value: true, text: 'On' },
          { value: false, text: 'Off' },
        ]}
        onPick={(voice) => set({ voice })}
      />
      <Choices
        label="Days to catch the thief"
        value={save.settings.days}
        options={MM.dayOptions.map((d) => ({ value: d, text: `${d} days` }))}
        onPick={(days) => set({ days })}
      />
    </>
  );
}

export function MagpieProgress({ save }: { player: PlayerView; save: MagpieSave }) {
  const { stars, maxStars } = summary(save);
  const solved = REGIONS.reduce((n, r) => n + (save.solved[r.id] ?? 0), 0);
  const missed = Object.entries(save.misses)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([id]) => getPlace(id).city);
  return (
    <>
      <div className="progress__stats">
        <Stat label="Rank" value={rankFor(save.catches)} />
        <Stat label="Cases solved" value={`${solved} / ${REGIONS.length * MM.casesPerRegion}`} />
        <Stat label="Stars" value={`${stars} / ${maxStars}`} />
        <Stat label="Places visited" value={`${save.passport.length} / ${PLACES.length}`} />
      </div>
      <p className="mm-parent">
        {missed.length > 0
          ? `Places to practice: ${missed.join(', ')}.`
          : 'No places to practice yet. Places the clues pointed to but your child flew elsewhere show up here.'}
      </p>
    </>
  );
}
