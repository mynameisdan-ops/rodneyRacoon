# Decisions and session log

A dated entry per session or milestone: what was built or decided, and why. Newest last. Keep each
entry under 10 lines, and when this file passes about 150 lines move the older entries to
`docs/archive/`. Earlier entries: `docs/archive/decisions-2026-09.md` (Sep 27–30, 2026: M0–M7),
`docs/archive/decisions-2026-10.md` (Oct 2–3, 2026: M7b, the restructure, M9 audio and M10
settings), `docs/archive/decisions-2026-11.md` (Nov 6–13, 2026: Pages, the blocks feedback),
`docs/archive/decisions-2026-12.md` (Dec 2–4, 2026: the suite and its games, the shop) and
`docs/archive/decisions-2026-12-18.md` (Dec 18, 2026: final names, the opening, M15). The design is in `docs/PLAN.md`; the current snapshot is in `STATUS.md`.

## 2026-12-18: M8 built: the Look picker (`m8-look-picker`, merged on approval)

- Parts: 8 hair styles (5 new), 5 skin, hair and eye colors, lashes, freckles, own glasses (shop
  specs replace them), pants, shoes; the shirt stays the player's color. 6 unnamed presets set the
  face and hair only. Saved as `Player.look` in v11; an old player gets `DEFAULT_LOOK`, the hero
  they already had, and a damaged part falls back to the default's.
- Left out: face shapes (hats, glasses, ear and eyes are placed on the one face) and brows (the
  bangs hide them at button size); smiles stay with the expressions.
- The picker: icon tabs (no reading) over picture buttons drawn by `LookHead`; age is a tab for a
  new player. The parent approved the parts in `#gallery-look` (PLAN §5), and it merged.

## 2026-12-18: Every hat on every hair style

- `#gallery-look-hats` (`LookHead` takes a `hat`) draws all 14 shop hats on all 8 hair styles. All
  112 look right: the tucked hats hide the top of the ponytail and its tie, and the long styles
  hang below every brim. No drawing changes needed.

## 2026-12-18: Wrap-up: M8 and M15 merged, M10 done

- M10 marked done: the Dec 18 install and play-test on the PC and the tablet was what it waited on.
- `heroSpecs` moved to `art/hero/avatar.ts` (exported from `Hero.tsx` it added a fast-refresh lint
  warning). STATUS rewritten as a short snapshot; what still needs the kids is listed there.
- Gotcha recorded in `CLAUDE.md`: format only changed files; a folder-wide Prettier run twice
  reformatted untouched files this session (reverted both times).

## 2026-12-19: Lint skips `.claude`

- `npm run check` failed: ESLint scanned session worktrees under `.claude/worktrees/` (955
  errors, none in `src/`). `eslint.config.js` now ignores `.claude`. The merged `story-opening`
  worktree was removed; the M15 one was kept (it had uncommitted work, since merged).

## 2026-12-19: Merged branches pruned

- Every branch was fully merged into `main` (none had unmerged commits), so after Dan confirmed
  the list, 18 local and 28 GitHub branches were deleted: the milestone branches (m3–m15),
  the `fb-` feedback branches, `story-opening` and old `claude/` session branches. Only `main`
  is left. Their history is all in `main`.
- Archived the Dec 18 entries (final names to M15) to `docs/archive/decisions-2026-12-18.md`.
- Also removed the leftover session worktrees in `.claude/worktrees/` (amazing-wright, whose
  commit was in `main` and held only build output, and an empty interesting-goldberg folder).

## 2026-12-25: Chess and Checkers (M16, `claude/blissful-ritchie-nwb0eo`, merged)

- Asked for: both games, two players first, then a computer opponent. They share a kit,
  `src/board/`; each game adds only its rules, thinking, pieces and tile. Move generators match the
  published perft counts.
- The opponent is Rodney, at Easy, Medium and Hard, picked before each game. He thinks in a worker
  for at most 1.2 s. In seeded trial games each level beat the one below nearly every time; Easy
  plays a random move a third of the time or more, so a beginner can win.
- American checkers rules: jumps must be taken. Ties (repetition, quiet moves) are called alone.
- Coins only against Rodney (with a friend only one child would get them); a star per level beaten.
- The menu now has three smaller tiles a row, or the new games would sit out of sight below the
  fold; the Settings tabs wrap. One new theme, `board`.

## 2026-12-25: Backgammon and Mahjong (M17, `claude/blissful-ritchie-nwb0eo`, merged Dec 26)

- Asked for: "mahjong and backgammon as well". Mahjong is read as tile matching (clear a pile by
  pairs), not the four-player game: that one needs hidden hands, so it can't share a screen, and
  is hard at 6. To keep two players and Rodney, it can also be played in turns for points.
- Every deal can be cleared (built by taking the board apart backwards); a stuck board is shuffled.
- The Chinese characters are drawn as strokes, with a small digit or letter, so no font is needed.
- Backgammon has no doubling cube. The dice are in the save, so leaving can't get a new roll; steps
  can be taken back until ✓ ends the turn, never the roll.
- In seeded games Medium beat Easy 262 of 300, Hard beat Medium 97 of 120 (dice even things out).
- `src/board/` split: `TableLook` and `MatchSave` hold what a game without an 8×8 board needs.
