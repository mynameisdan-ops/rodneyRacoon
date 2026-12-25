# Screens and UI

`src/App.tsx` is the suite's router: a `Screen` union and a switch (players, editor, settings,
main menu, shop, a game), with no URL routing. A game routes its own screens: A Long Way Home's
are in `src/games/long-way-home/LongWayHome.tsx`, which uses the screens here. Screens get data
and callbacks as props; state changes go through the store (`src/state/store.ts`).
`src/ui/` holds pieces shared by screens (`Stage`, `NumberPad`, `TrailStrip`, `Stars`, `Sticker`,
`icons`). Everything is laid out on the 1280×800 design canvas that `Stage` scales to the screen.

## CSS

Each screen and UI piece has its own CSS file next to it, imported in cascade order by
`src/styles.css` (base, stage, shared bits, screens, then `styles/chrome.css`, which restyles
chips and titles, then the sticker, shop and book files, and last `styles/cartoon.css`, the M7b
cartoon look: sunburst backdrops, outlined titles, buttons and cards lit along their tops). A
later file wins over an earlier one, so keep that order; `cartoon.css` changes looks only, never
sizes or layout. Class names follow BEM (`block__part--state`). Art components import their own
CSS (`hero.css`, `chasers.css`, `backdrop.css`, `cutscene.css`).

## Add a screen

1. A component in `src/screens/` (and its CSS file, added to `src/styles.css` before
   `styles/chrome.css`).
2. A suite screen: a variant in the `Screen` union in `App.tsx` and a `case` in the switch
   (screens that work before a player is picked go in `NO_PLAYER`). A game's screen: the same in
   the game's root component.
3. A `#demo/<name>` case in `src/dev/demo.ts`, so it can be opened directly.
4. Its music: `useMusic(...)` (`src/audio/CLAUDE.md`). Buttons click by themselves; a
   `data-sound` attribute picks another sound or `off`.

## Checking UI (dev server)

`#demo` opens the game with two made-up players in memory (Sam, 9, through level 19 with 640
coins and gear; Ava, 6, just starting). Nothing is saved. Reload after changing the hash:

`#demo` (main menu) · `#demo/profiles` · `#demo/editor` · `#demo/new` · `#demo/map` · `#demo/map/3` ·
`#demo/worlds/2` (walks on from world 2) · `#demo/shop` · `#demo/stickers/2` · `#demo/page/12` ·
`#demo/results/9` · `#demo/retry/9` · `#demo/scene/16` · `#demo/settings` · `#demo/settings/sam`
(Sam has made-up stats and missed facts) · `#demo/page/12/blocks`, `#demo/page/3/mix`,
`#demo/page/3/mix+blocks` (Sam with those settings on) · `#demo/opening` (the story opening, as
the map's twister button replays it) · `#demo/chess/easy`, `#demo/checkers/play`, `#demo/backgammon/easy` (`src/board/CLAUDE.md`), `#demo/mahjong/turtle` (`src/games/mahjong/CLAUDE.md`) · `#demo/map/1/new` (Sam with nothing played: level 1 starts
with the opening)

Settings (⚙ on the players screen and the main menu) is for the parent: this device's sound;
per player the age, name and delete, a Math page (every game's answers by family, the facts
missed most), and a page per game with its own settings, progress and start over; and
installing the app. The player editor (✎) changes a name, color and look (and an age when
creating a player): `LookPicker.tsx` is the Look picker (M8), icon tabs over big picture
buttons drawn with `LookHead`, so it needs no reading.

Check at 1280×800 and a phone size such as 915×412. Kid-UX rules are in the root `CLAUDE.md`.
Art-only dev pages (`#gallery-<section>`, `#scene-<level>-<ms>`, `#strip`) are listed in
`src/art/CLAUDE.md`; `ArtGallery`, `ScenePreview` and `StripDemo` are those dev screens.
