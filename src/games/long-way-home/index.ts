import { LEVELS } from '../../content/levels';
import { totalStars } from '../../game/progress';
import { defineGame } from '../../suite/contract';
import { LwhProgress, LwhSettings } from './parent';
import { emptyLwhSave, LWH_SAVE_VERSION, migrateLwhSave, resetLwhSave, type LwhSave } from './save';
import { LongWayHomeTile } from './Tile';

/** The first game: the timed mental-math journey home across 40 levels. */
export const longWayHome = defineGame<LwhSave>({
  id: 'long-way-home',
  title: 'The Long Way Home',
  ages: [5, 10],
  Tile: LongWayHomeTile,
  load: () => import('./LongWayHome'),
  save: {
    version: LWH_SAVE_VERSION,
    empty: emptyLwhSave,
    migrate: migrateLwhSave,
  },
  summary: (save) => ({ stars: totalStars(save.progress), maxStars: LEVELS.length * 3 }),
  reset: resetLwhSave,
  Settings: LwhSettings,
  Progress: LwhProgress,
});
