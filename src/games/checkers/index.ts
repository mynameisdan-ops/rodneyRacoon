import { defineBoardGame } from '../../board/define';
import { CheckersTile } from './Tile';

/** Checkers: with a friend on one device, or against Rodney. */
export const checkers = defineBoardGame({
  id: 'checkers',
  title: 'Checkers',
  ages: [5, 12],
  Tile: CheckersTile,
  load: () => import('./ui/CheckersGame'),
});
