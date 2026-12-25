import { BoardTile } from '../../board/BoardTile';
import { ChessPiece } from './art/ChessPiece';

export function ChessTile({ size }: { size: number }) {
  return (
    <BoardTile size={size} light="#f6e6bd" dark="#7fae78">
      <div style={{ position: 'absolute', right: -size * 0.04, top: size * 0.02 }}>
        <ChessPiece piece={{ side: 1, kind: 'king' }} size={size * 0.62} />
      </div>
      <div style={{ position: 'absolute', left: -size * 0.02, bottom: size * 0.01 }}>
        <ChessPiece piece={{ side: 0, kind: 'knight' }} size={size * 0.74} />
      </div>
    </BoardTile>
  );
}
