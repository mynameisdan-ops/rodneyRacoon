# src/games/magpie-map: Magpie on the Map

The suite's world-geography detective game (design: the "World detective game: design proposal"
doc, approved by the user on Dec 2, 2026). Countess Magpie and the Glitter Gang steal treasures;
the child's own hero, sent by Rodney's Lost and Found Bureau, follows the trail city to city by
asking three witnesses, picks the next city on a world map, and names the thief in a lineup.
An original game in the chase-a-thief-around-the-world genre: our own cast, names, art and text.

| File | What |
| --- | --- |
| `index.ts` | The `GameDefinition` (tile, save, summary, reset, parent tabs) |
| `content/places.ts` | The 60 places: region, continent, lat/lon, age band, flag, landmark, a postcard fact, clues, and the sources for each |
| `content/lessons.ts` | A plain fact and a "Learn more" text for every clue, keyed by clue tag (or `place:tag`) |
| `content/flags.ts`, `content/gang.ts` | Words for each flag; the gang, their looks (traits), witnesses, treasures, shrugs |
| `content/worldPaths.ts` | Generated continent outlines (Natural Earth 110m via `scripts/world-map.cjs`) |
| `logic/config.ts` | `MM`: every tunable number (trail lengths, choices, hours, days, coins, ranks, misses); Easy / Medium / Hard and the band each plays |
| `logic/plan.ts` | `planCase`: trail, decoys with no shared clue tag, witness lines, the thief |
| `logic/learn.ts`, `logic/mapView.ts` | A place's overview facts and intro line; the map's zoom and pan math |
| `logic/play.ts` | The case reducer: `ask`, `fly`, `accuse`, hours, stars, coins |
| `logic/progress.ts` | The save (`MagpieSave`, v1), `migrateSave`, `afterCase`, difficulty by age, ranks |
| `ui/MagpieGame.tsx`, `ui/CaseRunner.tsx` | The Bureau (region picker); a case: briefing, city, witness, map, flight, lineup, catch, postcard |
| `ui/PlaceCard.tsx`, `ui/ZoomMap.tsx` | The place overview on landing (tap the city's name to see it again); the zoomable map with continent names |
| `ui/parts.tsx`, `ui/voice.ts` | Clue pictures, the suns, notebook, passport; on-device speech for the witnesses |
| `art/` | World map, flags, the cast, clue pictures and landmarks, painted backdrops |
| `photos/`, `art/photos.ts`, `content/photoCredits.ts` | Real photos (WebP), `photoFor(key)`, and each photo's author, license and Commons page (generated) |
| `parent.tsx`, `Tile.tsx` | The parent's Settings (difficulty, voice, days) and Progress tabs; the menu tile |

## Rules for this game

- **Facts must be right and sourced.** Every place lists a country source and, for a landmark, its
  UNESCO page (`U(id)`) or another primary source. Never Wikipedia (a test checks). The CIA World
  Factbook stopped publishing in Feb 2026, so it isn't used. Facts that can change (a population,
  a "tallest") carry `changes: true`; recheck those yearly.
- **Unique answers:** a hop's two destination clues carry tags (`animal:penguin`, `flag:JP`,
  `continent:asia`); no decoy may share a tag with them. Young decoys are on other continents.
- **Pictures carry the clue:** every clue has a picture (flag, landmark, animal, continent map,
  or the kind's icon), so a pre-reader can play with the voice on. Captions stay under 110 chars.
- **Every clue has a lesson** in `content/lessons.ts` (a test checks): `fact` under 110 chars,
  `more` under 280, from the clue's own source unless the lesson names one. The overview shows up
  to `MM.overviewFacts` of the player's band, landmarks first, money last.
- **Photos:** a photo is keyed `place:<id>` or by a lesson key (`khufu`, `capetown:animal:penguin`)
  and replaces the drawn picture where it exists. Only Wikimedia Commons files under CC0, public
  domain, CC BY or CC BY-SA (never NC, ND, GFDL-only or GPL), shrunk to fit 760×570 as WebP, with
  the author and license shown under the photo and in the Progress tab (`art.test.ts` checks).
  Check each photo by eye for the right subject. Never hotlink: the app makes no network calls.
- **Voice:** only `localService` voices (on the device), so nothing goes over the network.
- **Difficulty:** the parent picks By age, Easy, Medium or Hard (as in Western Wagons). Inside,
  each maps to a clue band (Easy → `young`, Medium → `middle`, Hard → `older`) that places, clues,
  trail length and choices are tagged with. Old saves with an age `band` migrate to the matching one.
- Case 5 of each region is Countess Magpie herself; the gang take cases 1–4 by turns.

## Add a place

1. An entry in `PLACES` with a unique `id`, lat/lon, band (`young` places appear for every age),
   flag code (add it to `FLAG_WORDS` and `art/Flags.tsx` if new), and at least two clues of
   different kinds with tags and `src` URLs.
2. A landmark or clue picture needs art in `art/Pictures.tsx` (`art.test.ts` checks).
3. A lesson for each new clue tag in `content/lessons.ts`.
4. `npx vitest run src/games/magpie-map`: the planner test plays every region, band and case.
