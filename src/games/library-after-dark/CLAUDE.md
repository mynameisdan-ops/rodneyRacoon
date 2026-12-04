# src/games/library-after-dark: Library After Dark

The suite's reading game (asked for by the user on Dec 4, 2026, in the timed explore-and-read
mystery genre). Smudge the Ink Weasel sneaks into the town library at night with vanishing ink
and hides inside one of five wind-up tin toys (the Clockwork Critters). The child's own hero
walks the five rooms, reads glowing books (a passage and one question) for clues, photographs
the toys (the halls are dark: only a photo shows a toy's key, what it carries and its paint),
and names the right toy in the album before midnight. Rodney is the custodian who calls for
help. All original: our own names, story, passages, art and music.

| File | What |
| --- | --- |
| `index.ts`, `Tile.tsx`, `parent.tsx` | The `GameDefinition`, menu tile, the parent's Settings (difficulty) and Progress tabs |
| `content/passages.ts` | The 36 passages (12 a band): kind, title, text, question, choices (`choices[0]` is right) |
| `content/toys.ts` | The five toys, how each moves, and the key colors, items and paints a toy can have |
| `logic/config.ts` | `LAD`: every tunable number (clock, real time, clues, toys, costs, speeds, hall sizes) |
| `logic/mystery.ts` | `planMystery`: toy looks, Smudge's toy and clues that leave only his toy, each one needed |
| `logic/night.ts` | The night, pure: `step` (walk, jump, toys, yarn balls, bumps, clock), `snap`, `answer`, `accuse`, stars, coins |
| `logic/progress.ts`, `logic/words.ts` | The save (`LibrarySave`, v1), migration, difficulty by age; clue sentences |
| `art/` | The toys (lit or dark), Smudge, the painted rooms (`rooms.ts` names them), book stands, yarn |
| `ui/LibraryGame.tsx` | The root (lazy chunk): title, briefing, play, the catch, midnight |
| `ui/Play.tsx` | The halls: the rAF loop, camera, keyboard and touch controls, HUD, overlays |
| `ui/Reader.tsx`, `ui/Album.tsx`, `ui/Bits.tsx` | An open book; the album (clues, lineup, accuse); clock, clue pictures, icons |

Theme: `library` in `src/content/music.ts` (quiet while playing). Sounds are shared ones.

## Rules for this game

- **Passages are original and self-contained:** the answer is on the page. Easy under 50 words
  with 3 choices, Medium under 100, Hard under 150 with why and what-it-means questions. No em
  dashes or ampersands. `logic/library.test.ts` checks length, uniqueness and characters.
- **Every clue counts:** a night's clues leave exactly one toy, and dropping any clue leaves
  two or more (the test plays 300 seeds a difficulty). Only Hard uses "not" clues.
- **Gentle:** a bump or a wrong answer costs 5 minutes, a wrong toy 15; the clock stops while a
  book or the album is open. Midnight ends with Smudge tripping and spilling his ink, the books
  safe, and his toy shown. Never "wrong" or "game over".
- **Tablet first:** hold-to-walk pads bottom left, Jump and Camera bottom right (124px), a big
  Read button when a book is in reach (the book itself is tappable too). Keyboard: arrows or
  A/D walk, Up/W jumps, Space photographs, Enter/Down reads, L opens the album.

## Difficulty (parent setting, default by age)

- **Easy** (≤ 7): 4 toys, 2 clues (key and item only), slow toys that never throw, 8 minutes.
- **Medium** (8–9): 5 toys, 3 clues (paint and rolling too), yarn balls, 7 minutes.
- **Hard** (10+): 5 toys, 4 clues with at least one "not", faster toys, 6 minutes.

## Checking it

`#demo/library` (title), `/intro`, `/play`, `/read`, `/album`, `/caught`, `/midnight`; add
`/easy`, `/medium` or `/hard` last.
