import { defineBoardGame } from '../../board/define';
import { CheckersTile } from './Tile';

/** Checkers: two players on one device. */
export const checkers = defineBoardGame({
  id: 'checkers',
  title: 'Checkers',
  ages: [5, 12],
  Tile: CheckersTile,
  load: () => import('./ui/CheckersGame'),
});
