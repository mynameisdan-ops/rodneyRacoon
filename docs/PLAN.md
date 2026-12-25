# Project Plan: "The Long Way Home"

Last updated Dec 25, 2026 (M17, Backgammon and Mahjong, and M16, Chess and Checkers, built; M15, the Hometown Fair, §3a, and M8, the Look picker, §5, built and
merged; M10 done after the tablet play-test; the game is the first of a suite, `src/suite/CLAUDE.md`). The forward plan: design, milestones with their status, and open
questions. Update it when a design decision changes or a milestone moves. Current state:
`STATUS.md`. History: `docs/decisions.md` (older entries in `docs/archive/`). Where code lives
and how to extend it: `CLAUDE.md` and the area guides it lists.

A timed mental-math adventure inspired by the classic *Rodney the Raccoon* math game. The player
only does math; the game tells the story. Each correct answer moves the hero along the trail, and
each finished page ends in a cut scene where he gets past a big obstacle on his way home.

## 1. Decisions

| Topic | Decision |
|---|---|
| Hero | The child's own avatar: a young adventurer (tunic in the player's color, satchel, boots, cape) making his own journey home; from M7b a three-quarter view (the lean build) with anime eyes and expressions |
| Platforms | Windows PC and Android tablet, as one installable web app (PWA) that works offline |
| Stack | Vite, TypeScript, React; art drawn in code as SVG; CSS animation; cut scenes sample a pure timeline on a `requestAnimationFrame` clock (no animation library) |
| Art style | **Saturday-morning cartoon** (M7b, Oct 2, 2026; Pokémon is the reference), replacing M4b's cel-shaded adventure: painted, detailed backgrounds (drawn once as images) with only the hero and his props lined; directed scenes with squash and stretch, crouches and leans, wind in his cape and hair, smears and afterimages, impact bursts and freeze frames, focus lines, close-ups and tilts, slow motion, emotes and anime cut-ins. No `filter`. It should engage a 9-year-old, not look preschool |
| Avatar | **Built in the app from drawn parts** (decided Dec 18, 2026, replacing Oct 2's "drawn from the parent's photos"): each child picks a face shape, hair, eyes, skin tone, glasses and freckles, then the clothing colors, in a small Look picker. No photos are used anywhere |
| Profiles | Local profiles on each device (IndexedDB). No accounts, no cloud |
| Page | A fixed number of problems in a **60-second** page; the count grows across levels |
| Failing | **Gentle retry**: the hero is knocked back, sees an encouraging message and replays the level with new problems. No lives, no game over |
| Structure | **5 worlds × 8 levels = 40 levels**; each level is 1 page + 1 obstacle cut scene; every 8th level is a bigger boss scene. Level 40 is home; a bonus 6th world (levels 41–48, fractions, M15) opens after it |
| Age tuning | Adaptive difficulty inside each level's allowed range. A parent sets each player's age (5 to 10+), which sets where every skill starts |
| Unlocking | Levels unlock strictly in order. A per-player "levels: one by one / all open" switch in Settings opens them all |
| Submitting | Enter / ✓ checks the answer; auto-submit is a per-profile switch |
| Rewards | Coins spent in an avatar shop, 1–3 stars per level, combo streaks, and a sticker per level |
| Audio | Sound effects and music only (no voice), all synthesized with Web Audio (M9): a theme per world plus the title, played without its tune on a timed page; stings for results and bosses; scene sounds worked out from each scene's beats. Volumes are per device. Scenes tell the story through visuals and very short captions |
| Parent tools | Stats and difficulty settings live in the normal **Settings** screen (⚙ on the players screen, not locked) |
| Hero look before M8 | The player's chosen shirt color on the default avatar, plus shop gear |

## 2. Core game loop

```
Profile select → Trail map → Level intro (3-2-1)
  → Timed page (60s, N problems; the hero walks the trail strip at the top)
     ├─ pass → reward tally (coins, stars, sticker) → obstacle cut scene → map (next level unlocked)
     │         (after a world's boss: "Next world ▶" → the overview of all worlds, where the hero
     │          walks on to the next world; tap a world to open its trail map)
     └─ fail → "knocked back" + encouragement → retry (new problems)
```

**Page layout (landscape):**
- **Top strip (about 30%)**: the world scene. The hero dashes toward the obstacle a step per
  correct answer (a crouch, a dash with dust and a smear, a springy landing) and stumbles on a
  wrong one while the strip shakes; 5, 10 and 15 in a row slam in a cut-in of his face, and his
  face watches the danger behind him (M7b). The timer is a sun crossing the sky (a lantern glow
  in the mine), with a small countdown. A **danger chases him** (boulder, bee swarm, flood wave,
  snowball, dust devil: one per world) at 85% of the pace that finishes the page at time's up, so
  a child on pace pulls away and a slow one sees it close in, but it never reaches him; after a
  passed page it falls back and fades.
- **Center**: the problem in very large type (`7 × 8 = __`), with a small "3 / 15" count.
- **Bottom/right**: a big number pad (keys at least 72px) with ⌫ and ✓; a keyboard works too.

**Answer rules:**
- Correct: a chime, coins, the combo counter goes up, the hero steps forward.
- Wrong: a gentle buzz, the input shakes, one more try. A second miss briefly shows the answer,
  moves on, counts as a miss and goes to the weak-facts tracker.
- **Pass** = every problem answered before time runs out, with at least 80% correct.
- **Stars**: ★ pass · ★★ at least 90% · ★★★ 100% first try with at least 10s left.
- A ⏸ button pauses; the page also pauses when the app is hidden or the tablet turns to portrait.
  Leaving with ✕ records nothing (quitting shouldn't lower a rating).

All thresholds live in `src/game/config.ts`.

## 3. Worlds and math progression

Each level has a fixed *skill* and a *difficulty band* that the adaptive engine moves within
(`src/content/levels.ts`); pages grow from about 10 to about 20 problems (8–13 for two-digit
mental math). Typical ages per skill run from 5 to 10 (`src/content/skills.ts`).

| World | Levels | Skills | Boss (levels 8/16/24/32/40) |
|---|---|---|---|
| 1. Old Mine Shaft | 1–8 | + within 5 → within 10 → doubles → make-10 → within 20 → review | Escape the mine: the mine train jumps the canyon |
| 2. Whispering Forest | 9–16 | − within 10 → within 20 → mixed +/− → missing addend (`3 + _ = 8`) → review | Night falls; fireflies lead him through the deep forest |
| 3. Rushing River | 17–24 | ± whole tens → 2-digit +/− without, then with regrouping → review | He builds a raft and surfs a giant wave |
| 4. Misty Mountains | 25–32 | × 0/1/2/10 → × 5 → × 3/4 → × 6–9 → mixed tables | Up the peak in a storm, then down on a sled |
| 5. Canyon to Home | 33–40 | ÷ by 1/2/5/10 → ÷ 3/4 → ÷ 6–9 → mixed × and ÷ → all four operations | Home: a twister clears, family, porch light, fireworks |
| 6. Hometown Fair (bonus, M15) | 41–48 | ½ of → ¼ of → ⅓ of → ½ ¼ ⅓ review → ¾ and ⅔ of → all fractions (§3a) | A balloon ride over the fair through the fireworks, down in his own backyard |

**+ and − only** (Dec 2026 feedback, a per-player setting): the × and ÷ levels play bigger adding
and taking away instead (each row's `addSub` in `levels.ts`), so a child can walk all 40 levels
without them. World 4: making 100 (`35 + _ = 100`) → 3-digit + (hundreds, then no carrying, then
one carry) → 3-digit − → review. World 5: the same skills further up their bands → all + and −.

**Trails** (Dec 2026 feedback): reaching home opens a **Harder** trail, a replay of all 40 levels
with each band raised 0.3, 2 more problems a page and 30% of a page from the level a world ahead;
home on that opens **Faster** (the same, with 75% of the time). Each trail keeps its own level
progress and first-pass coins; stickers come from the first trip. Numbers: `CONFIG.trails`.

Every level's scene is described in its script (`src/content/cutscenes/`) and its obstacle's
layout comments (`src/art/obstacles/<world>/layout.ts`).

**Scene recipe (from the M4 playtest: obstacles must be epic).** Every cut scene has a threat, an
escalation, a hero action and a triumph: not "hop over a puddle" but "the gully floods and he
swings across on a vine". Thrilling but never scary for a 6-year-old: nobody gets hurt, animals
run off, and it ends in a cheer.

## 3a. World 6: the Hometown Fair (M15, designed and built Dec 18, 2026)

A bonus world of **fractions of a number** after the homecoming, aimed at the 9-year-old. Every
answer is a whole number typed on the usual pad ("¾ of 12 = __" → 9).

**Setting and story.** The morning after he gets home, the town throws a welcome-home fair on
the meadow below his house. The world is one fair day: the sun comes up at level 41 and sets
over level 47; level 48 is the fireworks. Pies, pizzas and cakes cut into halves, thirds and
quarters are everywhere, so the fractions are things a child can see. Peril is silly, not
scary: runaway rides and escaped prize animals, nobody hurt, everything ends in a cheer. On the
world overview a 6th card (with a "bonus" ribbon) appears once level 40 is passed and the hero
walks down the hill to it; before that the card is not shown.

**Levels** (rows for `levels.ts`; obstacle, then caption):

| Level | Skill | Problems | Band | Obstacle: the scene | Caption | + and − only plays |
|---|---|---|---|---|---|---|
| 41 | `half-of` | [10, 14] | [0, 0.5] | Runaway pie cart: it rolls down the midway, he rides it and catches the flying pies on a stack of plates | Catch the pies! | (same) |
| 42 | `half-of` | [11, 15] | [0.4, 1] | Bumper cars: the whole rink breaks loose onto the grass; he bounces car to car | Bump through! | (same) |
| 43 | `quarter-of` | [10, 14] | [0, 1] | Corn maze: crows lift his hat, the walls close in; he vaults the rows on a pitchfork pole | Through the maze! | `add-to-100` [12, 16] [0.6, 1] |
| 44 | `third-of` | [10, 14] | [0, 1] | Piglet stampede: the prize piglets escape and the hay bales roll; he rides a bale through | Ride the hay! | `add-3digit` [9, 13] [0.6, 1] |
| 45 | `unit-fractions` (mix) | [11, 15] | [0.2, 1] | Runaway Ferris wheel: it pops off its stand and rolls; he runs inside it like a hamster wheel and steers it into the pond | Roll the wheel! | `sub-3digit` [9, 13] [0.6, 1] |
| 46 | `part-of` | [9, 13] | [0, 0.5] | Pumpkin catapult: the contest catapult fires him across the fairground onto the bouncy castle | Fly! | `big-add-sub-review` [10, 14] [0.6, 1] |
| 47 | `part-of` | [10, 14] | [0.4, 1] | Coaster loop: his car jumps the track; he rides it round the loop and back onto the rails at sunset | Loop the loop! | `add-sub-all` [11, 15] [0.6, 1] |
| 48 (boss) | `fractions-review` (mix) | [11, 15] | [0.3, 1] | Balloon over the fair: a gust frees the hot-air balloon with him in it; he steers through the fireworks and lands in his own backyard, where the family pins a blue ribbon on him | Fireworks! | `add-sub-all` [12, 16] [0.7, 1] |

**Skills** (rows for `problems.ts` and `skills.ts`; the whole is always a multiple of the
denominator, so answers stay whole and under 100):

| Skill | Age | Parent's name | Difficulty 0 → 0.5 → 1 |
|---|---|---|---|
| `half-of` | 8 | Halves | ½ of evens to 20 → to 40 and whole tens to 100 → any even to 100 (½ of 74) |
| `quarter-of` | 9 | Quarters | ¼ of 4–20 → to 40 → to 100 (¼ of 72) |
| `third-of` | 9 | Thirds | ⅓ of 3–15 → to 30 → to 60, and 90 (⅓ of 48) |
| `fifth-tenth-of` | 9 | Fifths and tenths | ⅕ of 5–25 and ⅒ of tens to 100 → ⅕ to 50 → ⅕ to 100 (used in the mixes only) |
| `part-of` | 10 | ¾, ⅔ and more | ⅔ of 3–15, ¾ of 4–20 → to 36 / 40 → to 60, plus ⅖ ⅗ ⅘ of fives to 50 |
| `unit-fractions` (mix) | 9 | — | `half-of`, `quarter-of`, `third-of`, `fifth-tenth-of` |
| `fractions-review` (mix) | 10 | — | `half-of`, `quarter-of`, `third-of`, `part-of` ×2 |

A 6-year-old reaching the fair starts `half-of` at the bottom of its band (two years under its
age), where "½ of 8" is undoing a double they already know.

**The problem.** A new op `of` in `Problem`: `a` is the numerator, a new field `den` the
denominator, `b` the whole, `result = a × b / den`; key `3/4of12`; fact text "3/4 of 12 = 9".
Weak facts, de-duping and the second-try reveal work as for other ops. The fraction is drawn
stacked (numerator over a bar over denominator, each about 55% of the problem's type size, in
a fixed-width box so nothing shifts), not with the small Unicode ½ glyphs. "of" is the one word
on the page; the level 41 intro card shows a pie halved beside "½ of", and the Blocks drawing
shows what it means, so it is learnt from pictures.

**Trails.** The fair is part of **every** trail. Level 40 stays **home** (a fixed `HOME_LEVEL`,
no longer "the last level"): passing it on a trail opens that trail's next trail **and** the
fair on that trail, so fractions never stand between a child and Harder. On Harder and Faster,
levels 41–48 get the trail's `bandUp`, `extraProblems` and `timeScale` like the rest. **No
stretch past home**: world 5's Harder pages never pull in fractions, and the fair's own Harder
pages have no stretch (nothing lies ahead of it). Each trail's progress map simply holds 41–48.

**Settings.**
- **+ and − only**: levels 41–42 still play halves (halving is undoing a double, which adding
  children know); 43–48 play bigger + and − at the top of their bands (the table's last
  column), so every child gets the fair's scenes.
- **× and ÷ in every page**: doesn't apply here (it mixes into levels 1–24 only, and fair pages
  are sharing already).
- **Blocks** (built in step 4): "¾ of 12" reuses ÷'s drawing: the 12 blocks are dealt into 4
  framed rows, then 3 rows light up (one for a unit fraction); the answer is the lit blocks.
  Ones only (no tens rods), so a fraction whose group would hold more than 20 (½ of 64) shows
  no blocks. The pie over the rows was dropped: the stacked fraction above already shows ¾.
- **Levels: all open** opens 41–48 too.

**Art and sound.** Backdrop kind `fair`: painted bunting, striped tents, the Ferris wheel and his
house on the far hill (the porch from level 40); the page timer is the sun crossing the sky. The
chaser is the **giant prize pumpkin**, rolling loose (spins like the boulder). Obstacles in
`src/art/obstacles/fair/`, scripts in `src/content/cutscenes/fair.ts`, following the scene
recipe above. A 6th world theme in `music.ts`: a calliope-style tune (a waltz if the notation
takes 3/4, else a bouncy 4/4), plus scene-sound rows.

**Rewards.** Coins as everywhere (first pass +10, boss +25). 8 stickers (41–48) on a 6th page
of the sticker book (48 in all). The parent's "Levels passed" reads "40 + 8 bonus" totals; the
menu tile's star total grows to 144 on its own (`LEVELS.length × 3`). No new reward mechanic;
fair-themed shop items (a blue-ribbon pin, a cotton-candy pet) could come later.

**Saves.** No version change. Progress is keyed by level id, ratings and stats accept new skill
ids, and `sanitizeWeakFact` learns the `of` op additively (an older app just drops those weak
facts). The suite stays v10, `FactFamily` already takes any string (a new `fractions` family,
labelled "Fractions of a number" in the Math tab), and M8 keeps v11.

**Build steps** (branch `m15-hometown-fair`; each ends green under `npm run check`):

1. **Home is level 40**: `HOME_LEVEL` in `levels.ts`, used by `isTrailOpen` and `stretchFor`
   (`trails.ts`), `WorldsMap.tsx` and `CutSceneScreen.tsx` (all now take the last level), and
   the parent's "Levels passed". Tests: Harder opens at 40, the fair opens per trail, no
   stretch past 40.
2. **Fractions problems**: the `of` op and `den`, five generators and two mixes, `factHolds`,
   the save's weak-fact check, `FAMILY` / `factText`, `SKILL_AGE` / `SKILL_LABEL`, the family
   label; tests per skill (whole answers, ranges by difficulty).
3. **The page**: the stacked fraction in the problem display (no layout shift at 1280×800 or
   tablet size); `#demo/page/41`.
4. **Blocks** for `of` in `blockLayout.ts` with tests; `#demo/page/46/blocks`.
5. **Content** (done): the world row, 8 level rows (with `addSub` on 43–48) and 8 stickers,
   staged as `FAIR_WORLD`, `FAIR_LEVELS` and `FAIR_STICKERS` (tested, not yet in play, since
   every level in `LEVELS` needs its scene and art); the `world6` theme (a 4/4 calliope tune).
   Scene-sound rows move to step 7, as they follow the scripts' props.
6. **Art** (done): the painted `fair` backdrop (`fair.tsx`, `fairPalette.ts`: the Ferris wheel,
   striped tents, bunting, his house on the far hill, sunflowers and hay bales on the midway) and
   theme, the prize-pumpkin chaser, the overview's 6th card (up the trail past home, shown once
   he's home or every level is open) and room for a 6th tab in the sticker book; checked in
   `#gallery-worlds-6`. The 8 obstacles move to step 7: their motion follows the scripts' props.
7. **Cut scenes** (done): the 8 obstacles in `obstacles/fair/`, `fair.ts` and its scene-sound
   rows, checked frame by frame with `#scene-41` … `#scene-48` (with the rows joined for the
   check only). Level 47 changed: the hero can't turn upside down, so the empty car runs the
   loop on its own and comes down to him, and he rides it over a broken gap in the track.
8. **Into play** (done): the staged rows joined `WORLDS`, `LEVELS` and `STICKERS` (the `frac`
   demo override is gone; `#demo/page/41` … `48` play the real levels); browser check, merged.

## 4. Adaptive difficulty

- Each profile keeps a rating (0–1) per **skill**. A level turns it into a problem count and a
  difficulty inside its band; two levels on one skill split the band, so the same rating plays
  harder on the later one.
- **Start from age**: 0.5 for a child of the skill's typical age, ±0.25 per year older or younger.
  Changing a player's age restarts their ratings. Players saved before ages existed use age 7.
- **Older players reach further**: per year past a skill's typical age, the band's top rises 0.1
  (at most 0.3) and the page gets one more problem (at most 3), scaled by the rating.
- After each page: 3 stars → up a step; pass → up a small step; fail → down.
- **Weak facts**: every missed fact is logged and comes back more often (up to 30% of a page)
  until it's answered right and quickly 3 times in a row. This is what builds fluency.
- The 60-second timer never changes by default; a setting can override it per profile (for
  example 90s for a 6-year-old starting out).
- Settings (M10) shows the ratings and lets a parent pin a minimum or maximum, or turn adapting off.

Numbers in `CONFIG.adaptive`.

## 5. Avatar (M8, changed Dec 18, 2026)

- **Drawn parts, no photos** (Dec 18, replacing Oct 2's plan to draw each child from photos):
  Claude draws a set of generic head parts in the M7b style (face shapes, hair styles and colors,
  eyes, brows, skin tones, freckles, glasses, smiles) and a few unnamed starting presets in
  `content/avatar.ts`; the parent approves them in `#gallery`. No photos are taken, shared or
  used, and the app has no camera or photo feature.
- **Look picker** in the player editor: start from a preset, change each part with big picture
  buttons (no reading), then the shirt, pants and shoe colors.
- **Built Dec 18** (`m8-look-picker`): skin (5), hair styles (8: short, spiky, curly, buzz, bob,
  long, ponytail, pigtails), hair colors (5), eye colors (5), lashes, freckles and their own
  glasses (shop specs replace them while worn), pants and shoes; the shirt stays the player's
  color. Six unnamed presets set the face and hair only. The picker is a row of icon tabs (start
  from, skin, hair, hair color, eyes, extras, clothes, and age for a new player) over picture
  buttons. Left out: face shapes (hats, glasses and the ear are placed on the one face) and brows
  (the bangs hide them); smiles stay with the expressions. Saved as `look` in v11.
  Shop items (hats, glasses, capes, packs, shoes, pets) are extra layers on top. A new save version adds
  `avatar` (v6 went to M9's sound settings, v8 to the × ÷ and blocks settings, v9 to the
  blocks' wait, v10 to the suite, so it is v11).
- The same `<Hero>` is used everywhere (map, page strip, cut scenes, shop), posed by a prop and
  (from M7b) given an expression.

## 6. Rewards (built in M7)

- **Coins**: +1 per right answer (even on a page that needs a retry), combo bursts at 5, 10 and 15
  right first try in a row (+2, +3, +5), and on a pass +1 per 5 seconds left, +10 for a level's
  first pass (+25 for a boss) and +5 per star above the level's best. Replays pay too. A great
  first page pays about 50; the shop's items total about 2,800.
- **Results tally**: a row per kind of coin, then the total counts up; a first pass shows the new
  sticker.
- **Avatar shop**: hats, capes, packs and pets worn on the hero (pets stay out of cut scenes).
  Tap to try on, tap again to buy; owned items can be worn or taken off.
- **Sticker book**: one sticker per level, collected on the first pass: a still of the level's
  cut scene with the player's own hero (and gear) in it, shown by world, 8 to a page.

## 7. Settings (built in M10, includes the parent tools)

- **Sound** (this device): effects and music, each off / low / medium / high. The map's speaker
  button mutes both.
- **Each player**: age (a new age restarts the difficulty), answers (press ✓ / automatic), levels
  (one by one / all open), time per page (60 / 90 / 120 s: the 3-star time and time coins scale
  with it, so more time doesn't pay more), difficulty (adapts / stays put; missed facts are
  practised either way) and the hardest it gets (easy / medium / hard / no limit). Added Nov 6
  (save v8): **× and ÷** (in their levels / in every page: 30% of a page on levels 1–24 is
  times and sharing, each table at the player's own rating, the easier tables only for younger
  players) and **blocks** (off / show each problem: + joins two groups into rows of ten, −
  grays out the taken blocks in place, a missing number shows empty places, × shows `a` framed
  groups of `b` in one color arriving one at a time, ÷ deals a pile onto framed plates and
  lights up one; past 20, tens rods and ones). Added Nov 13 (save v9): **blocks after** (right
  away / 3 / 5 / 10 s, default 5), so the problem is tried before the blocks appear. Name & color
  (the player editor), **start over** (levels, stars, stickers, difficulty and stats; coins, gear
  and settings are kept) and delete, each confirmed.
- **Progress**: levels passed, stars, pages played, right %, seconds per answer; a row per fact
  family (answered, right, right first try, seconds per answer); the 10 most-missed facts; the
  last 10 pages. Stats begin with save v7 (older pages count in levels and stars only).
- **The app**: an Install button where the browser offers one, what offline and privacy mean, the
  build date.

## 8. Technical notes

- **Rendering**: a fixed 1280×800 (16:10) design canvas scaled to fit, landscape only. Target
  60fps on a mid-range Android tablet.
- **Offline/PWA**: `vite-plugin-pwa` precaches everything, including the bundled font. After the
  first load no network is needed.
- **Hosting**: GitHub Pages (HTTPS is needed to install). `deploy.yml` builds with
  `--base=/<repo>/` and publishes on every push to `main` once Pages is on (Settings → Pages →
  Source: GitHub Actions); the repo is public, and Pages has been on since Nov 6. On Windows, install from Edge or Chrome; on
  Android, Chrome → "Install app" / "Add to Home screen". A later option is Capacitor for an APK.
- **Install polish (M10)**: PNG icons drawn from the hero's cut-in (192 and 512, a maskable 512,
  the Apple touch icon, a favicon; `npm run icons`), a manifest with a stable `id`, fullscreen
  landscape, and relative `start_url`/`scope` so any base path works. Chrome reports it
  installable with no errors. A new version installs in the background and takes over on the
  next launch, never mid-page.
- **Privacy**: no analytics, no network calls at runtime, no photos; saves only in local IndexedDB.

## 9. Milestones

Each milestone ends in something playable and gets a browser check before moving on, on a branch
per milestone (`mN-short-name`) merged to `main` afterwards. Status: ✅ merged, 🟡 on its
branch, ⬜ not started.

| # | Milestone | Playable result | Status |
|---|---|---|---|
| M0 | Scaffold: Vite, TS, React, ESLint, Prettier, Vitest, PWA plugin | Blank app runs, tests run | ✅ |
| M1 | Core loop: World 1 generators, 60s page, pad and keyboard, pass/retry | Levels 1–8 as plain pages | ✅ |
| M2 | Profiles, saving, trail map, level unlocks | Two kids with separate progress | ✅ |
| M3 | Art system: `<Hero>` with poses, world backdrops, trail strip | The hero walks as you answer | ✅ |
| M4 | Cut-scene player, obstacle art, World 1 scenes, pause | World 1 end to end | ✅ |
| M4b | Art direction: cel-shaded style kit, adventurer hero, dramatic scene steps, epic World 1 | World 1 looks like an adventure | ✅ |
| M5 | Skills for Worlds 2–5, all 40 levels, the remaining scenes, world overview | All 40 levels playable | ✅ |
| M6 | Adaptive difficulty, weak facts, the age setting | Difficulty adjusts for each kid | ✅ (parent controls in M10) |
| M7 | Rewards: coins, stars, combos, shop, sticker book | Full reward loop | ✅ |
| M7b | Saturday-morning cartoon look: style test (approved) → the new hero and animation beats (Phase B) → each world's backdrop, obstacles, chaser and scenes repainted (Phase C) → the UI to match (D) → the tablet check (E) | The game looks and moves like a cartoon | ✅ (Phase E, the tablet check, moved to M10's tablet testing at the user's request) |
| M8 | A Look picker of drawn parts (no photos), a new save version | Kids make a hero that looks like them | ✅ (built Dec 18 on `m8-look-picker`; parts approved and merged Dec 18) |
| M9 | Audio: synthesized SFX and music loops, the map's speaker button, save v6 | Sound on | ✅ |
| M10 | Settings and stats (with the unlock switch), PWA polish (PNG icons 192/512, Pages `base` path), final deploy, tablet testing (including M7b's: scene frame rate and the first-frame hitch) | Installed on PC and tablet | ✅ Settings, stats and PWA polish merged (Oct 3); deployed to GitHub Pages (public repo, Nov 6); installed and play-tested on the PC and the tablet (Dec 18) |
| M11 | The suite: main menu, game contract, shared players, wallet, shop and math stats, save v10 | The Long Way Home opens from a menu tile | ✅ (built on `claude/project-thread-fd3ej7`, Dec 2) |
| M12 | Crunchy Numbers: the grid math game (rules for ages 6–12, critters, why cards, parent tabs) | A child clears boards from the menu's second tile | ✅ (built on `claude/project-thread-skxxv2`, Dec 2) |
| M13 | Western Wagons: the 1849 trail game (store math, rivers, hunting, sourced history) | A child drives the wagon to Oregon from the menu's third tile | ✅ (built on `claude/project-thread-mqywm6`, Dec 2) |
| — | Dec 2 feedback: "+ and − only" and the Harder/Faster trails (A Long Way Home) | A child walks home without × and ÷, then replays harder | ✅ (built on `claude/project-thread-6nbmtd`, Dec 2) |
| M14 | Magpie on the Map: the world-geography detective game (60 places, 6 regions × 5 cases, 3 age bands, voices, parent tabs) | A child catches a thief from the menu's Magpie tile | ✅ (built on `claude/project-thread-lypi34`, Dec 2) |
| M15 | The fractions world after level 40 (decided Dec 18): 8 bonus levels with whole-number answers ("½ of 12"), the Hometown Fair, on every trail (design: §3a) | A child who got home plays fractions at the fair | ✅ (built Dec 18 on `m15-hometown-fair`; play-test with the 9-year-old) |
| M16 | Chess and Checkers: two players on one device, then against Rodney (three levels), on a shared board kit (`src/board/`) | A child plays a sibling or Rodney from the menu | ✅ (built and merged Dec 25) |
| M17 | Backgammon (a friend or Rodney), and Mahjong as tile matching: boards alone, or in turns for points | A child clears a board alone and plays a sibling or Rodney at either | ✅ (built Dec 25 on `claude/blissful-ritchie-nwb0eo`) |

**Open gaps:** none for the deploy (live on Pages since Nov 6; every push to `main` deploys). The repainted scenes
and the new audio haven't been checked on the tablet yet (M10); if the first frame of a scene
hitches there, warm its backdrop images during the results screen.

## 10. Open items

- Names (final, Dec 18): the suite is "Mr. Rodgers' Neighborhood", the game "The Long Way Home".
- Story opening (decided Dec 18, built the same day: `content/cutscenes/opening.ts`): a wordless
  16 s scene before level 1's first page (three shots with dust whirls between), shown
  once per player, skippable and replayable from the map. He plays in his backyard, a silly
  cartoon twister scoops him up and spins him over the hills, and sets him down gently in the old
  mine shaft. It mirrors level 40, where a twister clears and he is home. Never scary. Its
  backyard backdrop (`art/worlds/backyard.tsx`) can serve M15's ending in his own backyard.
- After level 40: the Harder and Faster trails (Dec 2), then a **fractions world** (M15, Dec 18):
  8 bonus levels unlocked by reaching home, whole-number answers on the number pad (½, ¼, ⅓ of a
  number, then ¾ and ⅔ of), aimed at the 9-year-old. Designed Dec 18 (§3a): the Hometown Fair,
  on every trail, home stays level 40. Still open, for the play-test: whether the 6-year-old
  should be able to skip it (a per-player switch would be a small add), and "½ of __ = 7"
  (the whole missing) as a later skill. Money and time are not planned.
