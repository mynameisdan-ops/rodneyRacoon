# Status: Mr. Rodgers' Neighborhood (rodneyRacoon)

Last updated: Dec 25, 2026 (Backgammon and Mahjong, M17, built, not merged yet).
History: `docs/decisions.md`.

## Goals

A timed mental-math adventure for the kids (ages 6 and 9), inspired by *Rodney the Raccoon*. The
child's own avatar travels home across 40 levels (5 worlds × 8, from addition within 5 up to all
four operations), then a bonus world of fractions (levels 41–48); each level is a 60-second page
of problems and then an obstacle cut scene.

- An offline PWA (Vite, TypeScript, React, SVG art) for a Windows PC and an Android tablet, hosted
  on GitHub Pages. No network calls, analytics or trackers.
- Adaptive difficulty with weak-fact practice, gentle retries and no "game over".
- Rewards: coins, stars, combos, an avatar shop and a sticker book.
- Each child's own look, built in the app from drawn parts (no photos, ever).

**Done means:** the game is installed on the PC and the tablet, and every level is playable with
rewards, audio and parent settings. (Met Dec 18; what's left is play-testing and polish.)

## Current state

- **Everything but M17 is on `main`** and live at https://mynameisdan-ops.github.io/rodneyRacoon/ (every
  push to `main` deploys). No open PRs.
- **A suite of nine games** behind a main menu, sharing players, one wallet, the shop, the hero,
  sound and math stats (save v11): The Long Way Home, Crunchy Numbers, Magpie on the Map, Western
  Wagons, Library After Dark, Chess, Checkers, Backgammon and Mahjong (each has a `CLAUDE.md` in `src/games/<id>/`).
- **Chess and Checkers (M16):** full rules, with a friend on one device or against Rodney at three
  levels; take-back, a saved game to pick up, a star per level beaten (`src/board/CLAUDE.md`).
- **Backgammon and Mahjong (M17, on `claude/blissful-ritchie-nwb0eo`):** backgammon with a friend or
  Rodney; Mahjong is the tile-matching game: six boards alone (28 to 144 tiles, always solvable),
  or taking turns for points with a friend or Rodney. Both pick up where they were left.
- **The Long Way Home:** M0–M10 built: 40 levels with cut scenes, the twister opening, adaptive
  difficulty, the chaser, rewards, audio, Settings and stats, the × ÷ mix, Blocks, "+ and −
  only", and the Harder and Faster trails after home.
- **M15, the Hometown Fair (merged Dec 18):** World 6, levels 41–48 of fractions of a number
  ("¾ of 12", whole answers, Blocks too), opens once he's home, on every trail (PLAN §3a).
- **M8, the Look picker (merged Dec 18):** the player editor (✎) builds the hero from drawn parts:
  8 hair styles, skin, hair and eye colors, lashes, freckles, glasses, pants and shoes, from 6
  unnamed presets (save v11, `Player.look`). Every hat checked on every hair style
  (`#gallery-look-hats`).
- **Play-tested Dec 18** on the PC and the tablet (installed from Pages): it went well.
- **Checks:** 888 unit tests, lint (7 old fast-refresh warnings) and build pass; CI runs them.

## Waiting on a play-test

- Chess and Checkers: can each child beat Easy; is Hard quick enough on the tablet; the menu's
  smaller tiles (three a row now).
- Backgammon: is tapping a point clear without help; is "to go" (steps left) understood? Mahjong:
  are the Turtle's tiles big enough on the tablet; is the matching game the one that was wanted?
- The × ÷ mix (30%), the Blocks wait (5 s) and readability on the tablet.
- The Look picker: can each child find a look that's theirs? Long hair in the cut scenes (wind)
  hasn't been looked at.
- The Hometown Fair with the 9-year-old: are the fractions the right size; do scenes hitch?
- The twister opening: fun, and no hitch on each shot's first frame?
- The Harder trail early on; Crunchy Numbers' critter speed and rule mix; Magpie's clue
  difficulty and voices; Western Wagons' trip length and store math; Library After Dark's clock.

## Next steps

1. Merge M17 to `main`, then try the four board games on the tablet.
2. Play with the kids: each builds their look (✎ on the players screen), and the 9-year-old plays
   the Hometown Fair. Note what they say in `docs/feedback.md`.
3. Work through `docs/feedback.md` (one branch per batch, as before).
4. Swap the menu's raccoon stand-in (`src/suite/Host.tsx`) for Rodney's art.

## Handoff

- M17 waits on its branch for a go-ahead to merge. New work starts a fresh branch from `main`. On the user's PC, the untracked `handover.md` (out of date) and
  `m7b-worlds-4-5.png` are the user's own: leave them. `.claude/worktrees/` was cleared Dec 19;
  lint ignores `.claude`, so future session worktrees there don't break `npm run check`.
- Gotchas: in a worktree the dev server can't load the bundled font (a harmless 403); run
  `npx prettier --write` on the files you changed only, since some files in `src/` aren't
  formatted and a folder-wide run reformats them.
