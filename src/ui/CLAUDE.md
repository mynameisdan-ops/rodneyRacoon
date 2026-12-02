# src/ui

Pieces shared by screens. Rules for screens and UI (CSS order, adding a screen, the `#demo`
links for checking) are in `src/screens/CLAUDE.md`. `trailLayout.ts` is the page strip's pure
geometry (the hero's pace and the chaser that never reaches him), tested in `TrailStrip.test.ts`;
`stripMotion.ts` is the pure motion of each answer on the strip (a dash, a stumble, the combo
cut-in), tested in `stripMotion.test.ts`. `#strip` plays the strip by itself (`src/art/CLAUDE.md`).
`blockLayout.ts` is the pure geometry of the "Blocks" picture of a problem (where each block ends
and starts, which are taken away or lit, group frames), tested in `blockLayout.test.ts`; `BlockAid` draws it in a
fixed-size box with CSS keyframes (transform and opacity only), fading in after the player's
"Blocks after" wait (all CSS delays, no timer). Check it on
`#demo/page/<level>/blocks`.

`MenuButton` (☰) and `leaveMenu.ts` link a game to the shell's "Back to the main menu?" card
(`src/suite/LeaveGame.tsx`) through window events; a game's clock checks `shellPaused()`.
