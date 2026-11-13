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
