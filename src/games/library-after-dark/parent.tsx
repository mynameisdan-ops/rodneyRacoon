import type { PlayerView } from '../../suite/contract';
import { Choices, Stat } from '../../ui/SettingsParts';
import { DIFFICULTIES, type Difficulty } from './logic/config';
import { difficultyFor, summary, type LibrarySave } from './logic/progress';

/** The parent's Library After Dark tabs in Settings. */

const LABEL: Record<Difficulty, string> = { easy: 'Easy', medium: 'Medium', hard: 'Hard' };

interface SettingsProps {
  player: PlayerView;
  save: LibrarySave;
  update(next: LibrarySave): void;
}

export function LibrarySettings({ player, save, update }: SettingsProps) {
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
        Easy: short passages (under 50 words), 2 clues, 4 toys and no yarn balls. Medium: passages
        up to 100 words, 3 clues. Hard: passages up to 150 words that ask why and what it means, 4
        clues including "not" clues, faster toys. A new difficulty starts with the next night.
      </p>
    </>
  );
}

export function LibraryProgress({ player, save }: { player: PlayerView; save: LibrarySave }) {
  const { stars, maxStars } = summary(save);
  const tries = save.right + save.wrong;
  return (
    <>
      <div className="progress__stats">
        <Stat label="Nights played" value={String(save.nights)} />
        <Stat label="Smudge caught" value={String(save.catches)} />
        <Stat label="Stars" value={`${stars} / ${maxStars}`} />
        <Stat label="Playing at" value={LABEL[difficultyFor(save, player.age)]} />
      </div>
      <p className="settings__note">
        Reading: {save.right} questions answered
        {tries > 0 ? ` (${Math.round((save.right / tries) * 100)}% of answers right)` : ''}, from{' '}
        {save.seen.length} different passages.
      </p>
      <p className="settings__note">
        Best stars by difficulty:{' '}
        {DIFFICULTIES.map((d) => `${LABEL[d]} ${save.best[d]}`).join(', ')}.
      </p>
    </>
  );
}
