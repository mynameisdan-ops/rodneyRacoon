# Status: Mr. Rodgers' Neighborhood (rodneyRacoon)

Last updated: Dec 18, 2026 (M15 and M8, the Look picker, merged).
History: `docs/decisions.md`.

## Goals

A timed mental-math adventure for the kids (ages 6 and 9), inspired by *Rodney the Raccoon*. The
child's own avatar travels home across 40 levels (5 worlds × 8, from addition within 5 up to all
four operations); each level is a 60-second page of problems and then an obstacle cut scene.

- An offline PWA (Vite, TypeScript, React, SVG art) for a Windows PC and an Android tablet, hosted
  on GitHub Pages. No network calls, analytics or trackers.
- Adaptive difficulty with weak-fact practice, gentle retries and no "game over".
- Rewards: coins, stars, combos, an avatar shop and a sticker book.
- Each child's own look, built in the app from drawn parts (no photos, ever).

**Done means:** M10 is finished: the game is installed on the PC and the tablet, and all 40 levels
are playable with rewards, audio and parent settings.

## Current state

- **Every branch is merged into `main`** (checked Dec 18), including the suite, all five games,
  the Dec 2 trails, the Dec 3 wagon art and the menu's ☰ button; the "on `…`" notes below say
  where each piece was built.
- **M11, the suite (built on `claude/project-thread-fd3ej7`):** the app is now a suite of
  learning games behind a main menu (`src/suite/CLAUDE.md`: the game contract and how to add a
  game). Shared: players, one wallet and the shop (moved to the menu), the hero, sound, and math
  stats by family (Settings → a player → Math). Save v10 splits each player from their game
  save; old saves migrate on first launch.
- **Crunchy Numbers (built on `claude/project-thread-skxxv2`):** the second
  game, all three age bands, critters, Calm mode, parent tabs (`src/games/crunchy-numbers/CLAUDE.md`).
  Needs a play-test with the kids: critter speed, how often the why card appears, rule mix.
- **Magpie on the Map (on `main`):** the world-geography detective game: 60 sourced places,
  6 regions × 5 cases, Easy / Medium / Hard, on-device witness voices, notebook, passport, parent
  tabs (`src/games/magpie-map/CLAUDE.md`). Landing shows a place overview with "Learn more" on each
  fact; the map zooms and pans and names the continents. 200 credited Wikimedia Commons photos
  show in the overview, Learn more and the postcard (credits in its Progress tab). Needs a
  play-test: clue difficulty, the 7-day budget, the voices on the tablet.

- **Western Wagons (on `claude/project-thread-mqywm6`):** the third game, a 1849 wagon trip
  from Missouri to Oregon with sourced fact cards, river crossings, hunting and store math
  (`src/games/western-wagons/CLAUDE.md`). Needs a play-test with the kids: trip length, how
  often events come, store math difficulty.
  Dec 3 (on `claude/project-thread-d8edrs`): richer backdrops and models, a family story at
  each stop, Grandma June's diary on the trail, and a Real place card with a credited photo.

- **Library After Dark (built on `claude/project-thread-oo2u38`):** the reading mystery game:
  find which wind-up toy Smudge the Ink Weasel hides in before midnight, by reading passages for
  clues and photographing toys; 36 original passages, Easy / Medium / Hard, tablet-first controls
  (`src/games/library-after-dark/CLAUDE.md`). Needs a play-test: clock length, toy speed, passages.

- **On `main`:** M0–M7b, M9 and most of M10. All 40 levels with cut scenes; adaptive difficulty;
  a danger chasing the hero on each page; the world overview; coins, the shop (67 items in 6 tabs since Dec 4) and the
  40-sticker book; the Saturday-morning cartoon look (M7b) in all five worlds and the UI.
- **M9, audio:** synthesized effects for every screen and cut scene, a theme per world (no tune
  under a timed page), stings, per-device volumes and a mute button on the map (save v6).
  `#sounds` plays and measures everything.
- **M10 so far:** Settings (⚙ on the players screen): sound; per player the age, answers,
  levels, time per page, difficulty adapts/stays put and a ceiling, start over and delete; a
  Progress view (by fact family, the facts to practise, recent pages) (save v7). PNG icons drawn
  from the hero's cut-in, a polished manifest, an Install button, and a Pages build under
  `/rodneyRacoon/` that Chrome reports installable. `deploy.yml` deploys on pushes to `main`
  once Pages is on.
- **Nov 6 feedback (save v8):** two per-player settings: **× and ÷ in every page** (30% of
  pages on levels 1–24) and **Blocks** (each problem drawn as blocks that join, leave, close up
  or split; `#demo/page/12/blocks`, `#demo/page/3/mix`).
- **Nov 13 feedback (save v9):** the blocks fade in after a per-player wait ("Blocks after",
  default 5 s, so the problem is tried first); − grays out the taken blocks in place, × is
  framed groups in one color arriving one at a time, ÷ lights up the answer's plate.
- **Dec 2 feedback (on `claude/project-thread-6nbmtd`):** A Long Way Home's **Math: + and −
  only** setting (worlds 4–5 play making 100 and 3-digit + and − instead of × ÷) and, after the
  trip home, a **Harder** then a **Faster** trail picked on the world map
  (`#demo/worlds/5/home`, `#demo/page/30/addsub`). Needs a play-test: is Harder hard enough early on?
- **M8, the Look picker (built Dec 18 on `m8-look-picker`, approved and merged):** the player
  editor builds the hero from drawn parts (8 hair styles, skin, hair and eye colors, lashes,
  freckles, glasses, pants, shoes) with icon tabs and picture buttons, starting from 6 unnamed
  presets; save v11 adds `Player.look` (older players keep the hero they had). Needs a try with
  the kids: can they find their own look, and does long hair hold up in the cut scenes? (Every
  hat on every hair style checked out in `#gallery-look-hats`.)
- **Checks:** 805 unit tests, lint and build pass; CI runs them on every push.
- **Live:** https://mynameisdan-ops.github.io/rodneyRacoon/ (public repo, Pages Source: GitHub
  Actions, since Nov 6). Every push to `main` deploys. The game, manifest, service worker and
  icons load there with no console errors.
- **Play-tested Dec 18:** installed from the Pages URL on the PC and the Android tablet and played;
  it went well (scenes, sound and Settings at tablet size raised no problems). The main JS chunk
  is 760 kB (about 210 kB gzipped), fine for a precached PWA.
- **Menu and leaving a game (on `claude/project-thread-1rtruf`):** the menu fits all four tiles
  (scrolls past four); a ☰ menu button (or Esc, or the back gesture) in every game asks "Back to the
  main menu?" and pauses the game's clock.
- **Decided Dec 18:** the names are final: the app is "Mr. Rodgers' Neighborhood", the math
  game "The Long Way Home". The story opens with a wordless twister scene (backyard → a silly
  twister → gently down the old mine shaft), mirroring the twister clearing at level 40. After
  level 40 comes a **fractions world** (8 bonus levels, whole-number answers such as "½ of 12"),
  besides the Harder and Faster trails.
- **The Hometown Fair (M15, built Dec 18 on `m15-hometown-fair`, merged):** World 6, levels
  41–48 of fractions of a number ("¾ of 12", whole answers, Blocks too), opens once he is home
  (level 40) on every trail: the overview's 6th card, a painted fair, a pumpkin chaser and eight
  scenes ending in a balloon ride home through the fireworks (PLAN §3a). Needs a play-test with
  the 9-year-old: are the fractions the right size, and do the scenes hitch on the tablet?
- **The twister opening (built Dec 18 on `story-opening`):** a wordless 16 s scene before level 1's
  first page, once per player (`seenOpening`), skippable, replayed by the twister button on World
  1's map (`#scene-opening`, `#demo/opening`, `#demo/map/1/new`). Needs a play-test: is it fun,
  and does the first frame of each shot hitch on the tablet?

## Next steps

1. Try the new settings with the kids: is 30% × ÷ the right amount, does the 5 s wait stop
   the counting, and are the blocks readable on the tablet (`config.ts` / `blockLayout.ts`)?
2. Let the kids build their looks (✎ on the players screen); note anything to redraw in
   `docs/feedback.md`.
3. Play-test the Hometown Fair (levels 41–48) with the 9-year-old; note it in `docs/feedback.md`.
4. Swap the menu's raccoon stand-in (`src/suite/Host.tsx`) for Rodney's art.

## Handoff

- **Branch:** `main`, pushed (the twister opening, M15's fair and M8's Look picker merged). On the user's
  PC, `handover.md` is the user's own old file (out of date; leave it).
- **Waiting on the user:** trying the new settings with the kids (next step 1).
