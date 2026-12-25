import type { Level } from '../../../board/config';

/** Every tunable number in Mahjong. */
export const MAHJONG = {
  /** Help (hints and shuffles) a player can take and still get 3 stars, and 2. */
  helpFor: { three: 0, two: 3 },
  /** Points for a pair without a number on it, playing in turns; the others score their number. */
  points: { wind: 10, dragon: 10, flower: 12, season: 12 },
  /** Coins for clearing a board alone: one per this many tiles, and more per star. */
  tilesPerCoin: 10,
  coinsPerStar: 2,
  /** How long Rodney looks at the board, and shows his pair before he takes it, ms. */
  lookMs: 900,
  showMs: 700,
  /** How Rodney picks: `wild` any pair, `wary` how much he minds what he opens up for you. */
  skill: {
    easy: { wild: 0.7, wary: 0 },
    medium: { wild: 0.2, wary: 0 },
    hard: { wild: 0, wary: 1 },
  } as Record<Level, { wild: number; wary: number }>,
} as const;
