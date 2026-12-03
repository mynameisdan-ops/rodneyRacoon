# Decisions and session log

A dated entry per session or milestone: what was built or decided, and why. Newest last. Keep each
entry under 10 lines, and when this file passes about 150 lines move the older entries to
`docs/archive/`. Earlier entries: `docs/archive/decisions-2026-09.md` (Sep 27–30, 2026: M0–M7)
and `docs/archive/decisions-2026-10.md` (Oct 2–3, 2026: M7b, the restructure, M9 audio and M10
settings). The design is in `docs/PLAN.md`; the current snapshot is in `STATUS.md`.

- **2026-11-06: The repo goes public; the game is live on Pages.** The user chose a public repo
  over a paid plan. A scan of the whole history first found no photos (only the generated icons),
  no secrets and no names; the only personal data is the commit author email. Pages is on with
  Source: GitHub Actions. The first three Pages deployments were GitHub's own doing: one sat
  queued 10 min, two were cancelled after ~12 s (a brand-new Pages site still provisioning); the
  next push deployed fine. Live at https://mynameisdan-ops.github.io/rodneyRacoon/.

- **2026-11-06: Feedback: × and ÷ in every page, and blocks** (`fb-mul-div-blocks`, save v8).
  - **× and ÷:** read as "mix them into the journey", not "skip ahead" (Levels: All open already
    does that). 30% of a page on levels 1–24 (`CONFIG.mulDiv`), each table at the player's own
    rating (capped by Hardest), only tables up to 2 years past their age (always ×0/1/2/10 and
    ÷1/2/5/10). Missed × ÷ facts come back on mixed pages. Mixed-in misses count toward the page.
  - **Blocks:** `blockLayout.ts` (pure, tested) + `BlockAid`. Under a second of CSS motion; a
    fixed box so nothing shifts. × shows one array grouped both ways (rows on one side, columns
    on the other). Borrowing is drawn pre-regrouped; carrying fills a column of ten. The blocks
    show the answer by counting: that's the point of this parent opt-in, not a breach of "never
    hint at the answer" (which is about the ✓ and the answer box). M8 moves to save v9.
  - **Deploy:** Pages had been switched to "Deploy from a branch", which served the raw source
    (`/src/main.tsx`); set back to GitHub Actions at the user's OK. Commits now use the GitHub
    no-reply email (repo-local `user.email`), since the account blocks pushes with a private one.

- **2026-11-13: Feedback: blocks wait, and clearer − × ÷** (`fb-blocks-refine`, save v9).
  - A child was counting the blocks instead of reading the problem, so the blocks now fade in
    after a per-player wait, "Blocks after" (right away / 3 / 5 / 10 s, `CONFIG.blocks`; 5 s for
    every player and every older save). The wait is CSS `animation-delay` only (no timer); a new
    problem or a resumed page starts it again. The clock runs meanwhile: that's the incentive.
  - Picked from mockups: − keeps every starting block and grays the taken ones in place (S1);
    × is `a` framed rows (columns if more groups than blocks in each) of `b`, one color,
    arriving a group at a time (M2), replacing the both-ways view whose four alternating colors
    confused; ÷ deals one color onto framed plates, then the first plate lights up (D1).
  - Gray and lit are an `::after` layer fading in (opacity only). M8's avatar moves to save v10.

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
