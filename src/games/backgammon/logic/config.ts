/** Timings at Rodney's side of the table, ms (his strengths are in `thinker.ts`). */
export const PACE = {
  /** Before he rolls, before his first step, between steps, and before he ends his turn. */
  roll: 700,
  think: 1100,
  step: 600,
  end: 700,
  /** How long he looks at a roll he can't play. */
  noMove: 1600,
  /** Before the card at the end of a game. */
  endCard: 1100,
} as const;
