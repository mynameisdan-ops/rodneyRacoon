import type { Brain } from '../../../board/brain';
import { chessRules, type ChessPos } from './rules';
import { CHESS_SKILL, chessThinker } from './thinker';

export const chessBrain: Brain<ChessPos> = {
  rules: chessRules,
  mind: chessThinker,
  skill: CHESS_SKILL,
};
