import { backgammon } from '../games/backgammon';
import { checkers } from '../games/checkers';
import { chess } from '../games/chess';
import { crunchyNumbers } from '../games/crunchy-numbers';
import { libraryAfterDark } from '../games/library-after-dark';
import { longWayHome } from '../games/long-way-home';
import { mahjong } from '../games/mahjong';
import { magpieMap } from '../games/magpie-map';
import { westernWagons } from '../games/western-wagons';
import type { GameDefinition } from './contract';

// The registry holds games whose save types differ; the shell only passes each game's own save
// back to it, so `any` here never mixes two games' saves.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type AnyGame = GameDefinition<any>;

/** Every game on the main menu, in tile order. Adding a game is one line here. */
export const GAMES: readonly AnyGame[] = [
  longWayHome,
  crunchyNumbers,
  westernWagons,
  magpieMap,
  libraryAfterDark,
  chess,
  checkers,
  backgammon,
  mahjong,
];

export function getGame(id: string): AnyGame | undefined {
  return GAMES.find((g) => g.id === id);
}
