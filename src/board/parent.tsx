import type { PlayerView } from '../suite/contract';
import { Stat } from '../ui/SettingsParts';
import type { BoardSave } from './save';

/** The parent's Progress tab for chess and checkers. */
export function BoardProgress({ save }: { player: PlayerView; save: BoardSave }) {
  return (
    <div className="progress__summary">
      <Stat label="Games with a friend" value={String(save.friendGames)} />
    </div>
  );
}
