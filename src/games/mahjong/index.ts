import { defineGame } from '../../suite/contract';
import { emptySave, migrateSave, SAVE_VERSION, summary, type MahjongSave } from './logic/progress';
import { MahjongProgress } from './parent';
import { MahjongMenuTile } from './Tile';

/** Mahjong, the tile-matching game: alone, or in turns for points with a friend or Rodney. */
export const mahjong = defineGame<MahjongSave>({
  id: 'mahjong',
  title: 'Mahjong',
  ages: [5, 12],
  Tile: MahjongMenuTile,
  load: () => import('./ui/MahjongGame'),
  save: { version: SAVE_VERSION, empty: emptySave, migrate: migrateSave },
  summary,
  reset: emptySave,
  Progress: MahjongProgress,
});
