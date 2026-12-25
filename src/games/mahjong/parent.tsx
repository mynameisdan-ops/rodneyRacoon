import { BoardProgress } from '../../board/parent';
import type { PlayerView } from '../../suite/contract';
import { LAYOUTS } from './logic/layouts';
import type { MahjongSave } from './logic/progress';

/** The parent's Mahjong tab: boards cleared alone, then the games in turns. */
export function MahjongProgress({ player, save }: { player: PlayerView; save: MahjongSave }) {
  return (
    <>
      <table className="progress__table">
        <thead>
          <tr>
            <th>Boards, alone</th>
            <th>Tiles</th>
            <th>Cleared</th>
            <th>Best stars</th>
          </tr>
        </thead>
        <tbody>
          {LAYOUTS.map(({ id, name, slots }) => (
            <tr key={id}>
              <td>{name}</td>
              <td>{slots.length}</td>
              <td>{save.boards[id]?.clears ?? 0}</td>
              <td>{save.boards[id]?.stars ?? 0} / 3</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="settings__note">
        Three stars for clearing a board with no hints or shuffles, two with up to three. Every
        board can be cleared.
      </p>
      <BoardProgress player={player} save={save} />
    </>
  );
}
