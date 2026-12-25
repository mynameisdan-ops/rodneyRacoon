import { BoardTile } from '../../board/BoardTile';
import { CheckersPiece } from './art/CheckersPiece';

export function CheckersTile({ size }: { size: number }) {
  return (
    <BoardTile size={size} light="#f3dcae" dark="#5b7f5e">
      <div style={{ position: 'absolute', right: size * 0.02, top: size * 0.05 }}>
        <CheckersPiece piece={{ side: 1, kind: 'man' }} size={size * 0.52} />
      </div>
      <div style={{ position: 'absolute', left: size * 0.04, bottom: size * 0.03 }}>
        <CheckersPiece piece={{ side: 0, kind: 'king' }} size={size * 0.62} />
      </div>
    </BoardTile>
  );
}
