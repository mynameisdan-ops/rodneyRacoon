import { defineGame } from '../../suite/contract';
import {
  emptySave,
  migrateSave,
  resetSave,
  SAVE_VERSION,
  summary,
  type MagpieSave,
} from './logic/progress';
import { MagpieProgress, MagpieSettings } from './parent';
import { MagpieTile } from './Tile';

/** Magpie on the Map: chase Countess Magpie's gang around the world by its geography clues. */
export const magpieMap = defineGame<MagpieSave>({
  id: 'magpie-map',
  title: 'Magpie on the Map',
  ages: [6, 12],
  Tile: MagpieTile,
  load: () => import('./ui/MagpieGame'),
  save: {
    version: SAVE_VERSION,
    empty: () => emptySave(),
    migrate: (raw) => migrateSave(raw),
  },
  summary,
  reset: (save) => resetSave(save),
  Settings: MagpieSettings,
  Progress: MagpieProgress,
});
