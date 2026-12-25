# src/suite: the shell every game plugs into

The app is a suite ("Mr. Rodgers' Neighborhood"): players pick themselves, land on the main
menu, and open a game from its tile. The shell owns players, the shared wallet and shop, device
sound, the parent's Settings and the save; each game owns its own screens, rules and save.

| File | What |
| --- | --- |
| `contract.ts` | `GameDefinition` (what a game exports) and `GameProps` (what a running game gets). Keep it stable |
| `registry.ts` | `GAMES`, the menu's tiles in order |
| `facts.ts` | Shared math stats every game feeds (`logFacts`): answers by family, the facts missed most |
| `MainMenu.tsx` | The menu: host, the player's hero, a tile per game, shop, mute, Settings |
| `LeaveGame.tsx`, `LeaveGameCard.tsx` | "Back to the main menu?" over any game, on Esc or the back gesture/button (`GameHost` wires it) |
| `Host.tsx` | The raccoon host (a stand-in until Rodney's art in `src/art/rodney/`) |

The router is `src/App.tsx` (`Screen`: players, editPlayer, settings, menu, shop, game) and
`GameHost` there hands a game its props. The store is `src/state/store.ts` (`useSuite`).

## Add a game

1. A folder `src/games/<id>/` with its own `CLAUDE.md`. Its `index.ts` exports
   `defineGame<MySave>({...})`: id, title, ages, `Tile` (SVG art), `load: () => import('./Game')`
   (its own JS chunk), `save` (`version`, `empty`, `migrate`), `summary` (the tile's stars),
   `reset` ("start over" keeps settings), and optional `Settings` and `Progress` tabs (build them
   from `src/ui/SettingsParts.tsx`).
2. One line in `GAMES` (`registry.ts`), and its coin rate in `CONFIG.suite.coinRate` (default 1).
3. The game's component gets `GameProps`: call `update` to save, `earn` for coins, `logFacts`
   for the parent's Math tab, and `exit` from its top screen only (never mid-page). The shell offers a way out from any
   screen: Esc or back, and `<MenuButton>` (`src/ui/MenuButton.tsx`), which a game puts on its main
   play screens. While that card is up a game with a clock pauses (`shellPaused()` /
   `onShellPause` in `src/ui/leaveMenu.ts`). It plays
   sound through `src/audio/engine.ts`; the shell applies volumes and mute.
4. Games never import each other or the shell's screens. Shared pieces: `src/ui/`,
   `src/audio/engine.ts`, `src/art/hero/`, `src/art/style.ts`, `src/game/rng.ts`, and for a
   two-sided board game `src/board/` (its `CLAUDE.md` has the recipe).

A game's save changes need no suite version bump: bump the game's own `save.version` and teach
its `migrate` the old shape. A save from a newer game version blocks loading (never overwritten).
