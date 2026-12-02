import { defineGame } from '../../suite/contract';
import {
  emptySave,
  migrateSave,
  resetSave,
  SAVE_VERSION,
  summary,
  type CrunchSave,
} from './logic/progress';
import { CrunchyProgress, CrunchySettings } from './parent';
import { CrunchyTile } from './Tile';

/** Crunchy Numbers: Rodney crunches the snacks that fit the rule, dodging picnic critters. */
export const crunchyNumbers = defineGame<CrunchSave>({
  id: 'crunchy-numbers',
  title: 'Crunchy Numbers',
  ages: [6, 12],
  Tile: CrunchyTile,
  load: () => import('./ui/CrunchyGame'),
  save: {
    version: SAVE_VERSION,
    empty: () => emptySave(),
    migrate: (raw) => migrateSave(raw),
  },
  summary,
  reset: (save) => resetSave(save),
  Settings: CrunchySettings,
  Progress: CrunchyProgress,
});
