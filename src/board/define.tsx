import type { ComponentType } from 'react';
import { defineGame, type GameDefinition, type GameProps } from '../suite/contract';
import { BoardProgress } from './parent';
import { emptySave, migrateSave, SAVE_VERSION, type BoardSave } from './save';

/** A board game's `GameDefinition`: chess and checkers save and report alike. */
export function defineBoardGame(
  def: Pick<GameDefinition<BoardSave>, 'id' | 'title' | 'ages'> & {
    /** The board's colors and two pieces for the tile. */
    Tile: ComponentType<{ size: number }>;
    load(): Promise<{ default: ComponentType<GameProps<BoardSave>> }>;
  },
): GameDefinition<BoardSave> {
  return defineGame<BoardSave>({
    ...def,
    save: { version: SAVE_VERSION, empty: emptySave, migrate: migrateSave },
    summary: () => ({ stars: 0, maxStars: 0 }),
    reset: emptySave,
    Progress: BoardProgress,
  });
}
