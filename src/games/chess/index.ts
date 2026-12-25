import { defineBoardGame } from '../../board/define';
import { ChessTile } from './Tile';

/** Chess: two players on one device. */
export const chess = defineBoardGame({
  id: 'chess',
  title: 'Chess',
  ages: [6, 12],
  Tile: ChessTile,
  load: () => import('./ui/ChessGame'),
});
