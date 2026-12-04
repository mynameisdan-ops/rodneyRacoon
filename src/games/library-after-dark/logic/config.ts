/** Every tunable number in Library After Dark. Times on the clock are game minutes after noon. */
export type Difficulty = 'easy' | 'medium' | 'hard';
export const DIFFICULTIES: readonly Difficulty[] = ['easy', 'medium', 'hard'];

export const LAD = {
  /** The clock starts at 9:00 PM and Smudge's ink spills at midnight. */
  startMin: 21 * 60,
  endMin: 24 * 60,
  /** Real play time from 9 PM to midnight. The clock stops while a book or the album is open. */
  realMs: { easy: 8 * 60_000, medium: 7 * 60_000, hard: 6 * 60_000 } as Record<Difficulty, number>,
  /** Clues needed to name the toy (every one of them counts). */
  clues: { easy: 2, medium: 3, hard: 4 } as Record<Difficulty, number>,
  /** Glowing books in the halls: a few more than the clues, so a hard one can be skipped. */
  extraBooks: 2,
  /** Toys in the library tonight. */
  toys: { easy: 4, medium: 5, hard: 5 } as Record<Difficulty, number>,
  /** "Not" clues ("does not carry a drum") only on Hard. */
  negations: { easy: false, medium: false, hard: true } as Record<Difficulty, boolean>,
  /** Game minutes lost. */
  cost: { bump: 5, wrongAnswer: 5, wrongAccuse: 15 },
  /** Minutes left at the catch for the speedy star. */
  quickMin: 45,
  coins: { catch: 10, perStar: 5, perBook: 1 },

  hall: {
    /** Five rooms side by side, each one screen wide. */
    roomWidth: 1280,
    rooms: 5,
    /** Where the hero starts (by the front desk). */
    startX: 360,
    /** Hero walk speed, design units a second. */
    speed: 430,
    jumpSpeed: 1050,
    gravity: 2900,
    /** How close the hero must be to read a book. */
    reach: 150,
    /** A photo reaches a toy this far in front of the hero. */
    snapRange: 560,
    /** A toy and the hero bump when this close and the hero is this low. */
    hitWidth: 74,
    hitHeight: 70,
    /** After a bump: down for `stunSec`, then safe for `safeSec`. */
    stunSec: 1.1,
    safeSec: 2.2,
    /** A photographed toy vanishes in a puff and comes back this much later. */
    poofSec: 14,
  },
  /** Toy walk speed and how often a toy rolls a yarn ball (seconds; 0 = never). */
  toySpeed: { easy: 80, medium: 120, hard: 160 } as Record<Difficulty, number>,
  throwEvery: { easy: 0, medium: 5, hard: 3.5 } as Record<Difficulty, number>,
  /** A toy only throws at a hero this near. */
  throwRange: 760,
  ballSpeed: 330,
} as const;

export const HALL_WIDTH = LAD.hall.roomWidth * LAD.hall.rooms;

/** Game minutes per real millisecond at a difficulty. */
export const minPerMs = (d: Difficulty): number => (LAD.endMin - LAD.startMin) / LAD.realMs[d];

/** "10:35" for game minutes after noon (12:00 at midnight). */
export function clockText(min: number): string {
  const m = Math.max(0, Math.round(min));
  const h = Math.floor(m / 60) % 12 || 12;
  return `${h}:${String(m % 60).padStart(2, '0')}`;
}
