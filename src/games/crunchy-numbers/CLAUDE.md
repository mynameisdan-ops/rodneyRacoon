# src/games/crunchy-numbers: Crunchy Numbers

The suite's second game (design: the "Crunchy Numbers: design proposal" doc, approved by the user
on Dec 2, 2026). Rodney the raccoon walks a 6×5 picnic blanket and crunches every snack that fits
the rule at the top ("Multiples of 3", "= 10"). Critters roam and bump him. Three hearts: a wrong
crunch or a bump costs one; out of hearts is a "Snack break!" and the same rule on a fresh board,
points kept. A wrong crunch shows a "why" card (the game waits). Original game in the grid-muncher
genre: our own characters, names, art, sounds and text.

| File | What |
| --- | --- |
| `index.ts` | The `GameDefinition` (tile, save, summary, reset, parent tabs) |
| `logic/config.ts` | Every tunable number: grid, hearts, critter speeds and limits, points, coins, ratings |
| `logic/rules.ts` | Age bands, rule families, `makeRule(family, d)`, `makeSnack`, `fits`, the rule's sign and words |
| `logic/why.ts` | `explain(rule, snack)`: the picture data for a wrong crunch |
| `logic/play.ts` | The board reducer: `newBoard`, `walkTo`, `stepBy`, `crunch`, `dismissWhy`, `tick`, `drain` (events for sounds) |
| `logic/progress.ts` | The save (`CrunchSave`, v1), `migrateSave`, `nextRule`, `afterBoard`, worlds and stars |
| `ui/CrunchyGame.tsx` | The game's root (lazy chunk): start screen, boards, the cleared card, interludes |
| `ui/BoardScreen.tsx`, `ui/WhyCard.tsx` | A board being played (rAF clock, taps and keys), the why card |
| `art/` | Critters, snacks, the five painted settings (`scenes.ts`: names and blanket colors) |
| `parent.tsx`, `Tile.tsx` | The parent's Settings and Progress tabs; the menu tile |

Rodney's art is shared (`src/art/rodney/`): the menu host uses it too. Sounds are in the shared
`src/audio/sfx.ts` (`crunch`, `spit`, `pad`, `hop`, `puff`, `scurry`); the theme is `crunchy` in
`src/content/music.ts`.

## How it plays

- **Boards:** 6 per world, 5 worlds (Campsite, Backyard Barbecue, Farmers' Market, Boardwalk,
  Rooftop Pizza Party), then the scenery comes round again at World 5's speed. Boards 1–2 of a
  world have no critters; then up to 1, 2, 2, 3. Every 3 cleared boards, a short parade interlude.
- **Rules:** a family per board from the player's band (6–7, 8–9, 10–12 by age, or a parent's
  pick), never the same family twice running, leaning toward lower-rated families. Each family has
  a 0..1 rating that rises on clean boards and drops on messy ones (`CN.rating`).
- **Critters:** Pip the Crow hops straight across; Bramble the Badger walks toward Rodney, then
  leaves; Whiff the Skunk wanders and drops stink clouds that block a square; Dot and the ants
  swap snacks (never bump, and never take the last right snack). An entry square blinks 2 s first.
  Calm mode (parent setting): one critter at a time, slower.
- **Controls:** tap a square to walk there (around clouds); tap Rodney's square or Crunch! to eat.
  Arrows or WASD and Space or Enter. The snack under Rodney shows in a tag beside him.
- **Rewards:** points per crunch and per board (× world); stars 3/2/1 by hearts lost; coins
  `perBoard + perStar × stars` through `earn()`. Every crunch is logged to `logFacts` (+ − × ÷
  for sums, otherwise the rule family: multiples, factors, primes, even-odd, compare, fractions).

## Recipes

- **Add a rule family:** its id in `Family` and a band in `BAND_FAMILIES`; a case in `makeRule`,
  `ruleWords`, `ruleSign`, `ruleFact`, `factFamily`, `fits` and `makeSnack` (a new `Rule` kind if
  needed) and in `explain`; a label in `parent.tsx`. `rules.test.ts` checks every family.
- **Add a critter:** a kind in `CritterKind`, its step time in `CN.critterStepMs`, worlds in
  `CN.kindsByWorld`, its move in `moveCritter`, art in `art/Critters.tsx`.
- **Change the save:** bump `SAVE_VERSION` and teach `migrateSave` the old shape.

## Checking it

`#demo/crunchy` (start screen), `#demo/crunchy/12` (board 12, critters on, seed 7),
`#demo/crunchy/3/primes` (a family on board 3).
