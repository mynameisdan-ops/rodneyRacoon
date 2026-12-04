import { defineGame } from '../../suite/contract';
import {
  emptySave,
  migrateSave,
  resetSave,
  SAVE_VERSION,
  summary,
  type LibrarySave,
} from './logic/progress';
import { LibraryProgress, LibrarySettings } from './parent';
import { LibraryTile } from './Tile';

/** Library After Dark: read for clues and find which toy Smudge the Ink Weasel hides in. */
export const libraryAfterDark = defineGame<LibrarySave>({
  id: 'library-after-dark',
  title: 'Library After Dark',
  ages: [6, 12],
  Tile: LibraryTile,
  load: () => import('./ui/LibraryGame'),
  save: {
    version: SAVE_VERSION,
    empty: () => emptySave(),
    migrate: (raw) => migrateSave(raw),
  },
  summary,
  reset: (save) => resetSave(save),
  Settings: LibrarySettings,
  Progress: LibraryProgress,
});
