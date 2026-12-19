import type { PlayerView } from '../../suite/contract';
import { Choices, Stat } from '../../ui/SettingsParts';
import { PHOTO_CREDITS } from './content/photoCredits';
import { PLACES, REGIONS, getPlace } from './content/places';
import { DIFFICULTIES, DIFFICULTY_LABEL, MM } from './logic/config';
import { difficultyFor, rankFor, summary, type MagpieSave } from './logic/progress';

/** The parent's Magpie on the Map tabs in Settings. */

interface SettingsProps {
  player: PlayerView;
  save: MagpieSave;
  update(next: MagpieSave): void;
}

export function MagpieSettings({ player, save, update }: SettingsProps) {
  const set = (settings: Partial<MagpieSave['settings']>) =>
    update({ ...save, settings: { ...save.settings, ...settings } });
  const auto =
    DIFFICULTY_LABEL[
      difficultyFor({ ...save, settings: { ...save.settings, difficulty: 'auto' } }, player.age)
    ];
  return (
    <>
      <Choices
        label="Difficulty"
        value={save.settings.difficulty}
        options={[
          { value: 'auto' as const, text: `By age (${auto})` },
          ...DIFFICULTIES.map((d) => ({ value: d, text: DIFFICULTY_LABEL[d] })),
        ]}
        onPick={(difficulty) => set({ difficulty })}
      />
      <p className="settings__note">
        Easy: 4 cities and 3 places to pick from, with famous places on different continents.
        Medium: 5 cities, 4 places, more countries. Hard: 6 cities and the hardest clues, with
        dates. A new difficulty starts with the next case.
      </p>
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

export function MagpieProgress({ player, save }: { player: PlayerView; save: MagpieSave }) {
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
        <Stat label="Playing at" value={DIFFICULTY_LABEL[difficultyFor(save, player.age)]} />
      </div>
      <p className="mm-parent">
        {missed.length > 0
          ? `Places to practice: ${missed.join(', ')}.`
          : 'No places to practice yet. Places the clues pointed to but your child flew elsewhere show up here.'}
      </p>
      <PhotoCredits />
    </>
  );
}

/** Who took each real photo, and its license (from Wikimedia Commons). */
function PhotoCredits() {
  const rows = Object.values(PHOTO_CREDITS);
  if (!rows.length) return null;
  return (
    <details style={{ marginTop: 16 }}>
      <summary
        style={{
          minHeight: 72,
          display: 'flex',
          alignItems: 'center',
          fontWeight: 700,
          fontSize: 20,
          cursor: 'pointer',
        }}
      >
        Photo credits ({rows.length})
      </summary>
      <p className="settings__note">
        The photos come from Wikimedia Commons. Each may be reused under the license named, with
        credit to its author; its Commons page has the full terms.
      </p>
      <ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, overflowWrap: 'anywhere' }}>
        {rows.map((c) => (
          <li key={c.file}>
            {c.alt}: {c.author}, {c.license}
            {c.licenseUrl && ` (${c.licenseUrl})`}. {c.page}
          </li>
        ))}
      </ul>
    </details>
  );
}
