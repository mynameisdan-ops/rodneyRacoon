# src/state: store and saves

- `store.ts`: the zustand store (`useSuite`): the save data, the active player, and actions
  (`createPlayer`, `updatePlayer`, `buyItem`, `updateGameSave`, `earn`, `logFacts`,
  `resetGame`, …). Every change goes through `commit`, which writes the save (writes are
  skipped for the dev-only `#demo` players).
- `schema.ts`: the suite's save format (`SAVE_VERSION` 11: `players` (each with a `look`, v11), device `audio`, shared
  `facts`, and `games`, a slot per game with its own version and each player's save) and
  `migrate()`, which turns whatever was stored into a valid current save and runs each game's
  own migration. Saves v1 to v9 (A Long Way Home alone) split into a `Player` and A Long Way
  Home's save. Damaged entries are dropped, not fatal.
  A save from a newer app throws `NewerSaveError`, and the game shows "please update" and never
  overwrites it.
- `persistence.ts`: IndexedDB through `idb-keyval` (db `long-way-home`), with writes chained in
  order.

## Change the save format

- **A game's own fields** (A Long Way Home: `src/games/long-way-home/save.ts`): add the field to
  the game's save type, fill it in its `migrate` with a safe default, set it in `empty`, and bump
  the game's `save.version` only if old saves need more than a default. No suite version bump.
- **A shared player field** (like M8's avatar): bump `SAVE_VERSION`, add it to `Player` with a
  note "(added in vN)", fill it in `sanitizePlayer` and `createPlayer`, extend `migrate()`'s
  comment.
- `schema.test.ts`: an old save loads with the default, and damaged values are cleaned up.
  (A Long Way Home's `seenOpening`, Dec 18: a default, no bump; an old save with progress counts
  the opening as seen.)

## Privacy

The app has no photo feature and uses no photos: M8's avatars are built from drawn parts and unnamed
presets (save v11 added `look` to `Player`, checked part by part in `sanitizeLook`; v6 added the device's `audio` settings, v7 each player's
timer, difficulty settings and `stats`, v8 `mixMulDiv` and `blocks`, v9 `blocksDelay`). Never ask for, commit, store or
log photos of the children, and keep the children's names out of the repo. No network calls, ever.
