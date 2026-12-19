# Decisions and session log

A dated entry per session or milestone: what was built or decided, and why. Newest last. Keep each
entry under 10 lines, and when this file passes about 150 lines move the older entries to
`docs/archive/`. Earlier entries: `docs/archive/decisions-2026-09.md` (Sep 27–30, 2026: M0–M7),
`docs/archive/decisions-2026-10.md` (Oct 2–3, 2026: M7b, the restructure, M9 audio and M10
settings) `docs/archive/decisions-2026-11.md` (Nov 6–13, 2026: Pages, the blocks feedback) and
`docs/archive/decisions-2026-12.md` (Dec 2–4, 2026: the suite and its games, the shop). The design is in `docs/PLAN.md`; the current snapshot is in `STATUS.md`.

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

## 2026-12-18: The twister opening is built (`story-opening`)

- Three shots back to back (backyard → over the hills → the old mine), each a scene on its own
  backdrop, with a dust whirl over the cuts; 16.3 s. One reel of shots (`cutscenes/reel.ts`)
  instead of one long scene, because a scene has one backdrop and the level-scene rules (4–14 s,
  a caption) don't fit a wordless opening. A new painted backdrop kind, `backyard` (yard, hills).
- The twister is level 40's (moved to `art/obstacles/twister.tsx`, its frames unchanged) with a
  googly-eyed grin; he whoops as he spins, his ball comes along, no shake, flash or hit-stop.
- Once per player: `LwhSave.seenOpening` (no version bump). Old saves with progress count it as
  seen; Start over plays it again. It plays when level 1 is first tapped; replay: World 1's map.

## 2026-12-18: Play-test passed; M8 drops the photos

- Dan installed the app from the Pages URL on the PC and the Android tablet and played: it went
  well, no problems to log, so the tablet performance and audio gaps are closed.
- M8 no longer uses real photos (Dan's call): instead of drawing each child from shared photos,
  the kids build their look in the Look picker from drawn parts (face, hair, eyes, skin tone,
  glasses, freckles) and unnamed presets. Simpler privacy (no photos anywhere) and M8 is no
  longer blocked. PLAN §2 and §5, CLAUDE.md and `src/state/CLAUDE.md` updated; still save v11.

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

## 2026-12-18: M15 step 8: the fair is in play (merged)

- World 6's rows joined `WORLDS`, `LEVELS` and `STICKERS`; the dev-only `frac` page override is
  gone. `main` (the twister opening, M8's plan) was merged in first.
- Playing them turned up a gap: "× and ÷ in every page" would have mixed tables into the fair.
  It now skips pages of fractions (`FRACTION_SKILLS`), as §3a says (they are sharing already).
- Checked in the game at 1280×800 and 915×412: the walk on to the 6th card, World 6's map, a
  ⅓-of page with Blocks, the sticker tab, and 48's ending ("Hometown Fair complete!").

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
