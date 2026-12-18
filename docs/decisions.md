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
