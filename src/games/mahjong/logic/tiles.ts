import { MAHJONG } from './config';

/**
 * The 42 faces: 0 to 8 dots, 9 to 17 bamboo, 18 to 26 characters, 27 to 30 winds, 31 to 33
 * dragons, 34 to 37 flowers and 38 to 41 seasons.
 */
export type Suit = 'dot' | 'bamboo' | 'character' | 'wind' | 'dragon' | 'flower' | 'season';
export const FACES = 42;

const STARTS: readonly (readonly [Suit, number])[] = [
  ['season', 38],
  ['flower', 34],
  ['dragon', 31],
  ['wind', 27],
  ['character', 18],
  ['bamboo', 9],
  ['dot', 0],
];

/** A face's suit, and its number in it from 1. */
export function faceOf(face: number): { suit: Suit; n: number } {
  const [suit, start] = STARTS.find(([, s]) => face >= s)!;
  return { suit, n: face - start + 1 };
}

/** What a face matches: itself, but any flower goes with any flower, and any season with any. */
export function groupOf(face: number): number {
  return face >= 38 ? 38 : face >= 34 ? 34 : face;
}
export const matches = (a: number, b: number): boolean => groupOf(a) === groupOf(b);

/** What a pair is worth when playing in turns. */
export function pointsOf(face: number): number {
  const { suit, n } = faceOf(face);
  switch (suit) {
    case 'dot':
    case 'bamboo':
    case 'character':
      return n;
    default:
      return MAHJONG.points[suit];
  }
}

/** The pairs in a full set, two of each group (72 pairs, 144 tiles). */
export const FULL_SET: readonly (readonly [number, number])[] = [
  ...Array.from({ length: 34 }, (_, f) => [f, f] as const).flatMap((p) => [p, p]),
  [34, 35],
  [36, 37],
  [38, 39],
  [40, 41],
];

/** A full set with no characters or winds: every face is a picture or easy to count. */
export const PICTURE_SET = FULL_SET.filter(([f]) => {
  const { suit } = faceOf(f);
  return suit !== 'character' && suit !== 'wind';
});
