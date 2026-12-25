import { defineBoardGame } from '../../board/define';
import { ChessTile } from './Tile';

/** Chess: with a friend on one device, or against Rodney. */
export const chess = defineBoardGame({
  id: 'chess',
  title: 'Chess',
  ages: [6, 12],
  Tile: ChessTile,
  load: () => import('./ui/ChessGame'),
});
