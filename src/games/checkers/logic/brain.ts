import type { Brain } from '../../../board/brain';
import { checkersRules, type CheckersPos } from './rules';
import { CHECKERS_SKILL, checkersThinker } from './thinker';

export const checkersBrain: Brain<CheckersPos> = {
  rules: checkersRules,
  mind: checkersThinker,
  skill: CHECKERS_SKILL,
};
