import type { PlayerView } from '../suite/contract';
import { Stat } from '../ui/SettingsParts';
import { LEVEL_NAME, LEVELS } from './config';
import type { MatchSave } from './save';

/** The parent's Progress tab for the two-sided games. */
export function BoardProgress({ save }: { player: PlayerView; save: MatchSave }) {
  return (
    <>
      <table className="progress__table">
        <thead>
          <tr>
            <th>Against the computer</th>
            <th>Won</th>
            <th>Lost</th>
            <th>Tied</th>
          </tr>
        </thead>
        <tbody>
          {LEVELS.map((level) => (
            <tr key={level}>
              <td>{LEVEL_NAME[level]}</td>
              <td>{save.rodney[level].won}</td>
              <td>{save.rodney[level].lost}</td>
              <td>{save.rodney[level].tied}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="progress__summary" style={{ marginTop: 16 }}>
        <Stat label="Games with a friend" value={String(save.friendGames)} />
      </div>
      <p className="settings__note">
        The player picks the level at the start of each game. A star is for each level beaten, and
        coins are only for games against the computer.
      </p>
    </>
  );
}
