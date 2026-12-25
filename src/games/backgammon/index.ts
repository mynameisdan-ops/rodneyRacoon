import { defineBoardGame } from '../../board/define';
import { BackgammonTile } from './Tile';

/** Backgammon: with a friend on one device, or against Rodney. */
export const backgammon = defineBoardGame({
  id: 'backgammon',
  title: 'Backgammon',
  ages: [7, 12],
  Tile: BackgammonTile,
  load: () => import('./ui/BackgammonGame'),
});
