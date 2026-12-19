# src/content: game data

**Data only** (types, tables and lookups; no game logic). Changing content never needs a logic
change. `content.test.ts` checks that every world and level has everything it needs.

| File | What |
| --- | --- |
| `levels.ts` | `WORLDS`, and one row per level: world, skill, `problems` (page size at the lowest and highest rating), `band` (the slice of the skill's 0..1 difficulty), `obstacle` (title on the map's boss stop), `caption`, `boss` |
| `skills.ts` | The age each skill is typically mastered at, and the ages a parent can pick |
| `stickers.ts` | One sticker per level: a name and a `moment` (0..1 through the level's cut scene) |
| `shop.ts` | One row per shop item: slot, `art` (which drawing), name, price, colors |
| `cutscenes/` | One cut-scene script file per world (see `cutscenes/CLAUDE.md`) |
| `avatar.ts`, `profiles.ts` | The Look's parts (skin, hair styles and colors, eyes, lashes, freckles, glasses, pants, shoes), `DEFAULT_LOOK` and the unnamed `LOOK_PRESETS`; player colors |
| `music.ts` | The themes (title and one per world) and stings, in the notation of `audio/notation.ts` |
| `sounds.ts` | What each cut-scene prop state and emote sounds like (every prop state needs a row) |

Ids are saved in players' progress, so never renumber or reorder levels, and never rename a shop
item id. New levels go at the end (in a new world).

## Add a world

1. `levels.ts`: a `WORLDS` row and its level rows (ids continue from the last level; the last
   one has `boss: true`). Home stays `HOME_LEVEL` (40): a world after it is a bonus world, and
   trail unlocks and stretch never look past home. A world can be staged first (rows kept
   out of `WORLDS` / `LEVELS` until its art and scenes exist, as M15 did). New skills first: `src/game/CLAUDE.md`.
2. `stickers.ts`: a row per level (pick moments later with the `#moments-<from>-<to>` sheet).
3. `cutscenes/<world>.ts`: a script per level, added to `cutscenes/index.ts`.
4. `art/obstacles/<world>/`: the obstacle art, added to `art/obstacles/registry.ts`
   (`src/art/obstacles/CLAUDE.md`).
5. `art/worlds/`: a theme in `themes.ts`, backdrop layers in `<kind>.tsx` (or reuse a kind with
   new colors), a chaser in `art/chasers.tsx`, and an entry in `registry.ts` (`src/art/CLAUDE.md`).
6. Screens: `WorldsMap.tsx` has a card spot per world (5, plus the bonus card) and `TrailMap.tsx` has 8 stops per
   world; more of either needs a layout change there.
7. `npm test` (content.test.ts names anything missing), then check `#demo/map/<world>` and
   `#gallery`.

## Add a shop item

A row in `shop.ts` (cheapest first within its slot). A recolor is just a row. A new look also
needs its `art` key in the slot's type (`HatArt`, `SpecsArt`, `CapePattern`, `PackArt`,
`BootArt`, `PetArt`), a drawing in `art/hero/gear/<slot>.tsx` and an icon frame in
`gear/layout.ts` (and a `HAT_LINE` for a hat that covers hair). Check it in `#gallery-icons`,
`#gallery-gear-poses` and `#demo/shop`.

## Add a shop slot

Add it to `GEAR_SLOTS` (the order is the shop's tab order) and `ShopItem`, a tab name in
`ShopScreen.tsx`, a drawing file in `art/hero/gear/` placed in `Hero.tsx`, and its marker in
`art.test.ts`. Saves need no migration: gear is a map of slot to item id.

## Writing rules

Captions are a few words (24 characters at most; a test checks) and never needed to play.
Scenes are thrilling but never scary for a 6-year-old.
