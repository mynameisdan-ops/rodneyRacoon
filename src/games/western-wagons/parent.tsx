import { PHOTO_CREDITS } from './content/photoCredits';
import type { PlayerView } from '../../suite/contract';
import { Choices, Stat } from '../../ui/SettingsParts';
import { STOPS } from './content/stops';
import { DIFFICULTIES, type Difficulty } from './logic/config';
import { difficultyFor, summary, type WagonSave } from './logic/progress';
import { dateText, stopAt } from './logic/route';

/** The parent's Western Wagons tabs in Settings. */

const LABEL: Record<Difficulty, string> = { easy: 'Easy', medium: 'Medium', hard: 'Hard' };

interface SettingsProps {
  player: PlayerView;
  save: WagonSave;
  update(next: WagonSave): void;
}

export function WagonSettings({ player, save, update }: SettingsProps) {
  const auto = LABEL[difficultyFor({ ...save, settings: { difficulty: 'auto' } }, player.age)];
  return (
    <>
      <Choices
        label="Difficulty"
        value={save.settings.difficulty}
        options={[
          { value: 'auto' as const, text: `By age (${auto})` },
          ...DIFFICULTIES.map((d) => ({ value: d, text: LABEL[d] })),
        ]}
        onPick={(difficulty) => update({ ...save, settings: { difficulty } })}
      />
      <p className="settings__note">
        Easy: food, oxen and spare parts, prices you count in coins. Medium: all supplies, times
        tables and change. Hard: bigger prices, and the child picks the month to leave. A new
        difficulty starts with the next trip.
      </p>
    </>
  );
}

export function WagonProgress({ player, save }: { player: PlayerView; save: WagonSave }) {
  const { stars, maxStars } = summary(save);
  const t = save.trip;
  return (
    <>
      <div className="progress__stats">
        <Stat label="Trips finished" value={String(save.trips)} />
        <Stat label="Stars" value={`${stars} / ${maxStars}`} />
        <Stat label="Places seen" value={`${save.postcards.length} / ${STOPS.length}`} />
        <Stat label="Playing at" value={LABEL[t?.difficulty ?? difficultyFor(save, player.age)]} />
      </div>
      {t && (
        <p className="settings__note">
          On the trail: {dateText(t.day)}, {Math.round(t.mile)} miles from Independence, heading for{' '}
          {stopAt(t.next).name}.
        </p>
      )}
      <p className="settings__note">
        Best stars by difficulty:{' '}
        {DIFFICULTIES.map((d) => `${LABEL[d]} ${save.best[d]}`).join(', ')}.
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
