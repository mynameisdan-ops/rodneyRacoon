/**
 * Positions the story opening's art and its scripts (`content/cutscenes/opening.ts`) share.
 * Every shot is anchored at 0, so local x is world x.
 */
export const OPENING = {
  /** How high his feet ride inside the twister: above this, the twister lifts off with him. */
  carry: 300,
  /** The backyard: where his ball starts, where the kick sends it and where it rolls back to. */
  yard: {
    ball: 540,
    bounce: 860,
    rest: 640,
    /** The twister slides in from off the right edge and waits here, grinning, before it comes. */
    enter: 1500,
    wait: 960,
  },
  /** The mine: where his ball drops down beside him after the twister has gone. */
  landing: { ball: 760 },
} as const;
