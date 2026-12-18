# Decisions and session log

A dated entry per session or milestone: what was built or decided, and why. Newest last. Keep each
entry under 10 lines, and when this file passes about 150 lines move the older entries to
`docs/archive/`. Earlier entries: `docs/archive/decisions-2026-09.md` (Sep 27–30, 2026: M0–M7),
`docs/archive/decisions-2026-10.md` (Oct 2–3, 2026: M7b, the restructure, M9 audio and M10
settings) and `docs/archive/decisions-2026-11.md` (Nov 6–13, 2026: Pages, the blocks feedback). The design is in `docs/PLAN.md`; the current snapshot is in `STATUS.md`.

- **2026-12-02: The suite: a main menu every game plugs into** (`claude/project-thread-fd3ej7`, save v10).
  - The app becomes "Mr. Rodgers' Neighborhood", a suite of 1990s-style learning games; The Long
    Way Home is its first game and Crunchy Numbers (a grid math game, another thread) its second.
  - A small contract (`src/suite/contract.ts`): a game exports a `GameDefinition` and gets
    `GameProps` (player, its own save, `update`, `earn`, `logFacts`, `exit`). Games load lazily.
  - Shared (the user's answers in the plan doc): players, one wallet and shop, the hero, device
    sound, and math stats by family (the parent's Math tab). Per game: stars, levels, difficulty,
    settings. Every tile shows for every child. A raccoon host greets on the menu (a stand-in
    until Rodney's art, which Crunchy Numbers owns).
  - Save v10 splits each v9 profile into a `Player` and the game's save; same IndexedDB, same
    manifest `id`, so installed apps update in place. The shop moved from the trail map to the menu.
  - The game's files stayed where they were (no big move) to keep this change reviewable.

- **2026-12-02: Crunchy Numbers, the suite's second game** (`claude/project-thread-skxxv2`).
  - A grid-muncher-style math game with our own cast: Rodney the raccoon crunches number snacks
    on a 6×5 picnic blanket; Pip the Crow, Bramble the Badger, Whiff the Skunk and Dot's ants roam.
  - The user's answers on the design doc: Rodney crunches (not the child's hero; he wears a scarf
    in the player's color); a wrong crunch costs a heart; all three age bands now; critters on by
    default with a Calm mode; tap-to-walk.
  - No game over: out of hearts is a snack break and a fresh board, points kept. A wrong crunch
    shows why (times track, number line, pairs of dots, remainders, factor pairs, fraction bars).
  - Ants don't bump (they swap snacks), a small change from the doc that keeps them silly.
  - The interlude is a CSS parade, not the cut-scene engine: cheap, and enough for now.
  - Rodney's art lives in `src/art/rodney/` and also replaces the menu host's stand-in.


- **2026-12-02: Western Wagons, the suite's third game** (`claude/project-thread-mqywm6`).
  - A journey-west game in the trail genre with our own cast: the child's hero drives, Grandma
    June, Uncle Abe and Tess walk, Rodney hides in the flour barrel. 17 real stops, 1849.
  - The user's answers on the design doc: name "Western Wagons"; own hero; include hunting;
    store math only; named Native nations; silent; Rodney in; difficulty easy/medium/hard.
  - Every fact card cites NPS, BLM, state or emigrant sources (research done in the thread).
    Native trades are drawn as goods, not people; a closing card covers the trail's impact.
  - Added two river stops beyond the doc's 14 (Big Blue, Green River) so crossings recur.
  - The hunt keeps the 100 lb carry limit and thins game per hunt, tied to the buffalo card.

- **2026-12-02: Magpie on the Map, the world-geography detective game** (`claude/project-thread-lypi34`).
  - Our own cast and names (Countess Magpie, the Glitter Gang, Rodney's Lost and Found Bureau);
    the child's hero is the detective. The user's answers: skippable voices, the lineup for all
    ages, a 7-day week, all six regions and three age bands at once.
  - 60 places with clues from UNESCO and Britannica pages (no Wikipedia; the CIA Factbook is gone).
    A decoy never shares a clue tag with the right city, so every hop has one answer.
  - A wrong flight is never a dead end: the witnesses shrug and the only way is back (a lost day).
  - Witness voices use only on-device speech voices, so the privacy rule holds.
  - The world map is Natural Earth 110m (public domain), generated once into `worldPaths.ts`.

- **2026-12-02: "+ and − only" and harder trails in A Long Way Home** (`claude/project-thread-6nbmtd`).
  - The user's feedback: progress without × and ÷, and replay harder after beating the game.
  - "+ and − only" swaps levels 25–40 for new skills (making 100, 3-digit + and −, two mixes)
    instead of skipping them, so the trail and its scenes stay whole. Blocks skip numbers past 100.
  - Trails: Harder (band +0.3, +2 problems, 30% from a world ahead), then Faster (also 75% time).
    "Harder problems" alone barely changes world 1 (its skills top out), hence the look-ahead mix.
  - Each trail keeps its own progress (`trailProgress`) and pays first-pass coins again; stickers
    and the menu's stars count the first trip only. No save version bump: new fields default.

## 2026-12-02: Magpie on the Map uses Easy / Medium / Hard

- Dan's play-test feedback: the "Clues for ages" setting (6–7, 8–9, 10–12) becomes Difficulty
  (By age, Easy, Medium, Hard), worded and shown like Western Wagons, with a chip on the Bureau.
- The places and clues keep their internal bands; Easy/Medium/Hard map to young/middle/older, so
  no content changed. A saved `band` migrates to the matching difficulty; the save stays v1.
- **2026-12-02: Main menu fits every game; a way back to the menu from anywhere** (`claude/project-thread-1rtruf`).
  - Tiles are smaller (190 art) so four fit in two rows above the shop; the tile area scrolls if
    a fifth game is added.
  - The shell (not each game) asks "Back to the main menu?" on Esc, the browser back button or
    the Android back gesture, from any screen of any game. Dan asked for a menu option rather
    than an on-screen button; a shell-level card keeps game code untouched. A running game holds
    one history entry, so the back gesture no longer closes the installed app mid-game.
  - Then a visible way too (iPad has no back gesture; kids won't find Esc): a ☰ `<MenuButton>` on
    the main play screens (Crunchy board, Wagons stops, Magpie cities; Long Way Home's pause card
    has "Main menu"). `src/ui/leaveMenu.ts` links games to the card by window events, so no
    props are threaded; while it is up the page, critters, hunt and wagon clocks pause.

## 2026-12-03: Magpie on the Map: place overviews, Learn more, a zoomable map

- Dan's feedback: landing in a city (right or wrong) shows an overview: where it is and up to four
  facts it is known for, each with "Learn more". The facts are the place's clues told plainly, so
  the child learns what the witnesses will later hint at. 266 clues, one lesson each, sourced like
  the clues (the clue's UNESCO or Britannica page, or a named primary source).
- The flight map has small city tags on dots, continent names, and drag / pinch / scroll zoom with
  + / − / world buttons below it. It opens fitted to the trail (at most 2.2× in).
- Photos from Wikimedia Commons: not reachable from this session's network; a "rodneyRacoon"
  cloud environment allowing commons and upload.wikimedia.org was created for a later session.
- Dec 3 fix: the map gave each country one continent by the average of all its parts, so France
  (with French Guiana) was painted as Africa. Now each country goes by its biggest part, and a
  far part (French Guiana, Alaska) by where it is. The Bureau's ⌂ was under the title; fixed.

## 2026-12-03: Magpie on the Map gets real photos

- Dan asked for real-life photos of the places and facts. 200 photos from Wikimedia Commons (one
  per place and lesson key, each picked by eye for the right subject), all CC0, public domain,
  CC BY or CC BY-SA; NC, ND, GFDL-only and GPL files were left out. Shrunk to 760x570 WebP (11 MB)
  and stored in `src/games/magpie-map/photos/`, so the app stays offline.
- Each photo shows its author and license under it, and Settings, a player, Magpie, Progress lists
  every credit with its Commons page. A test checks every credit's license and file.
- Where no good photo was found, the drawn picture stays.


## 2026-12-03: Western Wagons gets richer art, a family story and real places

- Dan asked for more detailed, varied backgrounds and models, real-life pictures and references,
  and more storytelling. Backdrops gained layered ridges, bluffs, herds, far wagon trains,
  flowers, rocks and three lights (one per stretch); the next landmark rises on the horizon.
  The wagon, oxen (yokes, bows, coats), family (bonnets, goad, rag doll) and landmarks are redrawn.
- Each stop has a short family story (`content/story.ts`) and Grandma June's diary lines show on
  the trail. A pinned "Real place" snapshot opens a card with a Commons photo (credited like
  Magpie's), the fact, a longer `learn` text and an emigrant's words, all from the cards' sources.

## 2026-12-04: Library After Dark, the reading mystery game

- Dan asked for a game in the timed explore-and-read mystery genre (he named a 1989 game; ours
  is original): Smudge the Ink Weasel hides in one of five wind-up toys; the hero reads glowing
  books for clues, photographs toys in the dark halls, and names the toy before midnight.
- 36 original passages (12 per band, word limits by band); clues are planned so that every one
  is needed. Gentle costs in minutes; the clock stops while reading. Easy / Medium / Hard by age.
- Dan asked for tablet-first controls with keyboard support: hold pads, Jump and Camera, a big
  Read button; arrows, Up, Space, Enter, L on a keyboard.

## 2026-12-04: The shop triples (21 to 67 items)

- Dan asked for about three times the shop. 46 new items: 43 new drawings (8 hats, 8 glasses, 6 capes, 6 packs, 8 shoes,
  7 pets) and 3 recolors (school bag, snow cape, black cat).
- Two new slots, chosen because they show on the hero in every pose and in the cut-in:
  Glasses (`specs`, drawn in head units like hats) and Shoes (`boots`, drawn in a shin's frame,
  replacing his own boots). Saves need no migration since gear is a slot-to-id map.
- Prices keep the old 20 to 350 range so every tab has something cheap; each tab is cheapest
  first. The shelf is now 4 columns and scrolls, with 6 tabs.

## 2026-12-18: Final names, the twister opening, and fractions after level 40

- Dan settled the three open questions. Names are final: the app is "Mr. Rodgers' Neighborhood",
  the math game "The Long Way Home" (no rename, nothing to rebuild).
- Story opening: a wordless twister scene before level 1 (backyard → a silly twister → set down
  gently in the mine), chosen over a balloon ride, chasing a pet, or none, because it explains the
  mine start and mirrors the twister clearing at level 40. Once per player, skippable. Not built.
- After level 40: a fractions world (M15), 8 bonus levels with whole-number answers ("½ of 12")
  so the number pad still works; chosen over money, time, or stopping at the trails. To plan first.

## 2026-12-18: M15 designed: the Hometown Fair, fractions on every trail

- Dan picked the setting and the trail placement from three options each. Setting: a
  welcome-home fair below his house (pies cut in halves and thirds make fractions visible;
  runaway rides, silly peril), over Sky Islands or a treasure cove. Trails: the fair is on
  every trail and home stays level 40, so fractions never block Harder for the 6-year-old.
- Skills: ½ of → ¼ of → ⅓ of → a unit review → ¾ and ⅔ of → a review; a new `of` op with a
  stacked fraction, whole answers. + and − only keeps halves (undoing doubles) and plays big
  + and − on 43–48. Blocks reuse ÷'s plates. No save version change. Design: PLAN §3a.

## 2026-12-18: M15 step 1: home is level 40, not the last level

- `HOME_LEVEL` and `isBonusLevel` in `levels.ts`; trail unlocks, the overview's home stop, the
  home sting, the Harder-trail button and the parent's "Levels passed" use them, so adding
  levels 41–48 can't move the homecoming. Stretch never looks past home (both ways).
- The parent's Progress shows bonus levels apart ("Bonus levels n / 8") once any exist.
- No behaviour change today (40 is still the last level); tests pin it for when the fair lands.

## 2026-12-18: M15 step 2: fractions of a number as problems

- A new op `of` with an optional `den` on `Problem` (numerator in `a`, whole in `b`), kept in
  the `a op b` shape so pages, weak facts and de-duping work unchanged. Key `3/4of12`.
- Five skills (`half-of`, `quarter-of`, `third-of`, `fifth-tenth-of`, `part-of`) and two mixes
  with PLAN §3a's ranges; ages 8–10. A new `fractions` family in the shared Math tab.
- Saves: weak fractions keep `den` and are checked (denominator 2/3/4/5/10, whole shared
  evenly, answer right); no version bump. Blocks return none for `of` until step 4.

## 2026-12-18: M15 step 3: the fraction on the page

- "⅔ of 9 = __": the fraction is stacked (digits at 0.55em over a bar), no taller than the
  answer box (148 px in a 151 px row at 1280×800), so a fraction page never shifts the layout;
  "of" is a little smaller than the numbers. Checked at 1280×800 and 1024×768, with Blocks on.
- A dev-only `skill` on the page screen lets `#demo/page/30/frac` play fractions before
  World 6 has level rows (step 5).

## 2026-12-18: M15 step 4: Blocks for fractions

- "¾ of 40" deals the 40 blocks into 4 framed rows like ÷, then lights 3 rows; the lit blocks
  are the answer (`share` takes how many groups light). A row is capped to the box's width.
- No blocks when a group would hold more than 20 (½ of 64): too small to count, and those are
  the "halve the tens, halve the ones" facts. The planned pie was dropped (the fraction above
  says ¾ already). Checked at 1280×800 and 1024×768 with the animations fast-forwarded.

## 2026-12-18: M15 step 5: the fair's rows, staged

- Levels 41–48 (PLAN §3a's table, `addSub` on 43–48), the world row and 8 stickers are written
  but staged (`FAIR_WORLD`, `FAIR_LEVELS`, `FAIR_STICKERS`), because every level in `LEVELS`
  must have its scene and art. They join in step 8; tests check them now.
- The `world6` theme: a calliope-style tune in C (bell lead, oom-pah bass, off-beat chords);
  the notation is 4/4 only, so no waltz. Scene sounds move to step 7, with the scripts.

## 2026-12-18: M15 step 6: the fair's art

- The `fair` backdrop, painted: a fair-day sky with a tethered balloon (it gets loose at 48), far
  hills with his own house on one, the fairground (a Ferris wheel, striped tents, booths, bunting)
  and a meadow with the dirt midway, sunflowers, hay bales and pumpkins. Seen in `#gallery-worlds-6`.
- The chaser is the fair's runaway prize pumpkin, ribbon and all: silly, not scary.
- The overview puts World 6's card up the trail past the house, shown once he's home; the hero
  walks on to it. Sticker-book tabs got narrower so six fit with the count at 1024×768.
- The 8 obstacles move to step 7, drawn with their scripts, as obstacle motion follows the props.

## 2026-12-18: M15 step 7: the fair's scenes

- 8 obstacles (`obstacles/fair/`) and scripts (`cutscenes/fair.ts`), every anchor at 300: the
  pie cart (pies stack on his head), bumper cars, the corn-maze pole vault, the hay-bale ride with
  the piglets, the Ferris wheel he runs inside, the catapult onto a bouncy castle, the coaster,
  and the balloon at dusk through fireworks into his backyard (family, dog, a blue ribbon).
- Level 47: the hero can't turn upside down, so the empty car runs the loop and he rides it over
  a broken gap instead. The canyon home's `Person`, `Dog` and `Firework` are now exported for 48.
- The backdrop's tall front post is now low pumpkins: scenes ending at the right had it over him.
- The Library After Dark mystery test gets 20 s: 2.5 s alone, it timed out with the suite.
