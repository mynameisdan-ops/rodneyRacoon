/** The computer opponent's strengths and the shared numbers of the board games. */
export type Level = 'easy' | 'medium' | 'hard';
export const LEVELS: readonly Level[] = ['easy', 'medium', 'hard'];
export const LEVEL_NAME: Record<Level, string> = { easy: 'Easy', medium: 'Medium', hard: 'Hard' };

/** How well the computer plays; each game sets its own per level. */
export interface Skill {
  /** Moves it looks ahead (it also follows exchanges to the end). */
  depth: number;
  /** It picks any move this close to the best, in points (100 = a pawn or a man). */
  slack: number;
  /** How often it plays any old move, 0 to 1. */
  wild: number;
}

export const BOARD = {
  /** The computer stops looking ahead after this long and plays the best it has found, ms. */
  thinkMs: 1200,
  /** It takes at least this long to answer, so its move can be followed, ms. */
  pauseMs: 700,
  coins: {
    /** For a finished game against the computer... */
    played: 3,
    /** ...if the player made at least this many moves... */
    minMoves: 10,
    /** ...and more for winning it. A game with a friend pays nothing: only one of them would. */
    won: { easy: 8, medium: 14, hard: 25 } as Record<Level, number>,
  },
} as const;
