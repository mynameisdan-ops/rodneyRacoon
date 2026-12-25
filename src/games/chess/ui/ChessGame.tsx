import { BoardGame, type BoardDevStart } from '../../../board/BoardGame';
import type { BoardKit } from '../../../board/kit';
import type { BoardSave } from '../../../board/save';
import type { GameProps } from '../../../suite/contract';
import { ChessPiece } from '../art/ChessPiece';
import { chessBrain } from '../logic/brain';
import { chessRules, type ChessPos } from '../logic/rules';

const kit: BoardKit<ChessPos> = {
  rules: chessRules,
  brain: chessBrain,
  makeWorker: () =>
    new Worker(new URL('../logic/brain.worker.ts', import.meta.url), { type: 'module' }),
  title: 'Chess',
  theme: 'chess',
  song: 'board',
  sides: ['White', 'Black'],
  Piece: ChessPiece,
  crest: 'king',
  endings: {
    checkmate: 'Checkmate!',
    stalemate: 'Stalemate!',
    material: 'Too few pieces!',
    quiet: '50 quiet moves!',
    repetition: 'Same spot 3 times!',
  },
  dangerText: 'Check!',
};

export default function ChessGame(props: GameProps<BoardSave> & { devStart?: BoardDevStart }) {
  return <BoardGame {...props} kit={kit} />;
}
