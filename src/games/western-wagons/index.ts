import { defineGame } from '../../suite/contract';
import {
  emptySave,
  migrateSave,
  resetSave,
  SAVE_VERSION,
  summary,
  type WagonSave,
} from './logic/progress';
import { WagonProgress, WagonSettings } from './parent';
import { WagonTile } from './Tile';

/** Western Wagons: lead the family wagon from Missouri to Oregon in 1849. */
export const westernWagons = defineGame<WagonSave>({
  id: 'western-wagons',
  title: 'Western Wagons',
  ages: [6, 12],
  Tile: WagonTile,
  load: () => import('./ui/WagonGame'),
  save: {
    version: SAVE_VERSION,
    empty: () => emptySave(),
    migrate: (raw) => migrateSave(raw),
  },
  summary,
  reset: (save) => resetSave(save),
  Settings: WagonSettings,
  Progress: WagonProgress,
});
