import { BoardGame, type BoardDevStart } from '../../../board/BoardGame';
import type { BoardKit } from '../../../board/kit';
import type { BoardSave } from '../../../board/save';
import type { GameProps } from '../../../suite/contract';
import { CheckersPiece } from '../art/CheckersPiece';
import { checkersBrain } from '../logic/brain';
import { checkersRules, type CheckersPos } from '../logic/rules';

const kit: BoardKit<CheckersPos> = {
  rules: checkersRules,
  brain: checkersBrain,
  makeWorker: () =>
    new Worker(new URL('../logic/brain.worker.ts', import.meta.url), { type: 'module' }),
  title: 'Checkers',
  theme: 'checkers',
  song: 'board',
  sides: ['Red', 'White'],
  Piece: CheckersPiece,
  crest: 'king',
  endings: {
    captured: 'All jumped!',
    stuck: 'No moves left!',
    quiet: '40 quiet moves!',
    repetition: 'Same spot 3 times!',
  },
  mustTakeText: 'Jump!',
};

export default function CheckersGame(props: GameProps<BoardSave> & { devStart?: BoardDevStart }) {
  return <BoardGame {...props} kit={kit} />;
}
