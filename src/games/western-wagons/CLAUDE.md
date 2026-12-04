# src/games/western-wagons: Western Wagons

The suite's third game (design: the "Journey west game: design proposal" doc, approved by the
user on Dec 2, 2026). It is spring 1849: the child's own hero drives the family wagon from
Independence, Missouri to Oregon City, with Grandma June, Uncle Abe and little cousin Tess
walking alongside and Rodney the raccoon hiding in the flour barrel. Original game in the
trail-journey genre: our own family, events, text, art and sounds. Math is store math only.

| File | What |
| --- | --- |
| `index.ts`, `Tile.tsx`, `parent.tsx` | The `GameDefinition`, the menu tile, the parent's Settings (difficulty) and Progress tabs |
| `content/stops.ts` | The route: 17 stops with miles, kind, region, map place and fact card (each card cites its sources); the hunt, river and closing cards |
| `content/story.ts` | The family's story at each stop and Grandma June's diary lines for each stretch (made up, but never against a card) |
| `photos/`, `art/photos.ts`, `content/photoCredits.ts` | Real photos of the stops (WebP), `photoFor(stopId)`, and each one's author, license and Commons page |
| `content/nations.ts` | Native nations met along each stretch, as trade or a crossing fee, with sources |
| `logic/config.ts` | Every tunable number: dates, miles a day, food, energy, prices, budgets, fares, hunt |
| `logic/trip.ts` | The `Trip` and a day of travel (`travelDay`): food, energy, stops, events, snow, stars |
| `logic/events.ts` | Trail events, each with picture-button choices; nothing ever hurts anyone |
| `logic/river.ts` | River crossings (ford, float, ferry, guide, wait, south route) and The Dalles |
| `logic/store.ts` | Prices, purchases and the store's questions (cost, money left) |
| `logic/hunt.ts` | The hunt's animals, tap testing and the 100 lb carry limit |
| `logic/progress.ts` | The save (`WagonSave`, v1), migration, difficulty by age, stars and coins |
| `logic/mapPos.ts` | Map projection and the wagon's place between stops |
| `ui/WagonGame.tsx` | The root (lazy chunk): title, store, travel loop, stops, overlays, arrival |
| `ui/PlaceCard.tsx` | The "Real place" snapshot on each stop, its card (photo or painting, fact, `learn`, quote), the story line |
| `ui/Travel.tsx`, `ui/Stop.tsx`, `ui/Store.tsx`, `ui/Hunt.tsx`, `ui/Bits.tsx` | The screens and shared pieces |
| `art/` | Wagon and oxen, the family, the painted regions (scrolling, three lights, the next landmark on the horizon), landmarks, animals, icons, the map |

Sounds: `moo`, `pop`, `whipcrack` in the shared `src/audio/sfx.ts`; the theme is `wagons` in
`src/content/music.ts`.

## Rules for this game

- **History is sourced.** Every fact card lists the pages it was checked against (NPS, BLM,
  state historical societies, Oregon Encyclopedia, emigrant diaries). Wikipedia alone is not a
  source. Don't add a fact without a source; mileages are approximate game miles.
- **Gentle.** Setbacks cost days, energy or supplies, never a life. No game over: out of food
  brings a hunt or a neighbor's help, worn out means rest, snow means wintering at a fort.
- **Native nations** are named and shown as the sources describe them (trading, guiding,
  asking a fee to cross their land), never as a threat. Trades are drawn as the goods that
  change hands, not as caricatures of people. The arrival ends with a card on what the trail
  meant for the nations whose land it crossed.
- **Photos:** keyed by `StopId`; only Wikimedia Commons files under CC0, public domain, CC BY or
  CC BY-SA (never NC, ND, GFDL-only or GPL), shrunk to fit 760×570 as WebP, credited under the
  photo. Check each by eye. Never hotlink (`logic/content.test.ts` checks licenses and files).
- **Story:** each stop's story is at most three sentences and diary lines at most 70 characters.
  A card's `learn` text (the Real place card) is under 300 characters, from the card's sources.
- **Silent:** no read-aloud voice. Captions are short; pictures carry play.

## Difficulty (parent setting, default by age)

- **Easy** (age ≤ 7): food, oxen and spare parts; whole-dollar prices drawn as coin piles to
  count; two choices at every river; no shot to buy (8 shots a hunt).
- **Medium** (8–9): all five supplies; the cost is a times-table sum, then the money left.
- **Hard** (10+): bigger prices, and the child picks the month to leave.

## Recipes

- **Add a stop:** an entry in `STOPS` (its `StopId`, mile between its neighbors, region, `at`
  for the map, a card with sources), art in `art/Landmarks.tsx`, a label offset in
  `art/TrailMap.tsx` if it crowds another. `logic.test.ts` checks order and sources.
- **Add an event:** its id in `EventId`, an entry in `EVENTS` (when, weight, choices, resolve),
  and a picture in `EventPicture` (`art/Icons.tsx`).
- **Change the save:** bump `SAVE_VERSION` and teach `migrateSave` the old shape.

## Checking it

`#demo/wagons` (title), `#demo/wagons/store`, `/travel`, `/stop/7` (Fort Laramie),
`/river/12` (Three Island), `/hunt`, `/map`, `/event`, `/end`; add `/easy`, `/medium` or
`/hard` last to pick a difficulty. `logic/sim.test.ts` plays whole trips at every difficulty.
