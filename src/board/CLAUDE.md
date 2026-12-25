# src/board: the board-game kit

Chess (`src/games/chess/`) and Checkers (`src/games/checkers/`) are thin: rules, how the computer
thinks, pieces and a tile. Everything else is here, so both look, save and play alike. Asked for
by the user on Dec 25, 2026: two players on one device first, then against the computer (Rodney).

Backgammon and Mahjong have their own boards and share the rest: `TitleScreen`, `Seat` and `EndCard`
(they need only a `TableLook`), the saves and coins in `save.ts`, and the worker in `brain.ts` (which
takes any `Answer`: a question in, a move as text out).

| File | What |
| --- | --- |
| `rules.ts` | Pure. `BoardRules<P>`, `Move` (a path of landings, what it takes, a second piece, a promotion), squares and saved move names |
| `match.ts` | Pure. A game so far (`Match`), `advance`, `replay` from saved moves, the repetition tie, and what a tap does (`tap`, `targets`) |
| `config.ts` | `BOARD` and `LEVELS`: thinking time, coins (for every two-sided game). Each game's depth and slips per level are in its `logic/thinker.ts` |
| `search.ts` | Pure. The computer: alpha-beta, a level deeper each time, seeded; a game supplies a `Thinker<P>` |
| `brain.ts` | Runs the search in a worker (`serveBrain` in a game's `logic/brain.worker.ts`), or on the page if a worker can't start |
| `save.ts` | Pure. `MatchSave` (games by level), `BoardSave` (v1: and the saved game as a list of moves); coins and stars |
| `define.tsx`, `kit.ts` | `defineBoardGame` (the menu's `GameDefinition`) and `TableLook` and `BoardKit` (what the screens need from a game) |
| `BoardGame.tsx` | The root: start screen or a game. `TitleScreen`, `PlayScreen`, `Board`, `Seat`, `EndCard` are its parts |
| `perft.ts` | Counts move sequences, for the rules tests |

## Rules

- **Moves are the save.** A game is its moves from the start (`e2e4`, `a3c5e7`, `e7e8=queen`);
  everything on screen comes from replaying them. Changing `moveKey` breaks saved games.
- **Test a rules change with perft:** both `rules.test.ts` files compare with published counts.
- **No reading needed:** a dot marks where a piece can go, a ring what it can take, a red square a
  king in check; pieces that must jump are lit. A piece that can't move just shakes.
- **Gentle:** any move can be taken back (against Rodney, his answer goes too), and every ending
  is a "good game".
- Tap or drag both work, on squares of 88 units. Keyboard: arrows move, Enter picks up and puts down.
- **Coins only against Rodney:** with a friend, only one of the two would get them.
- **Levels:** a new `Thinker` or `Skill` must still beat the level below it (`search.test.ts`).
  Easy often plays any old move so a beginner can win.

## Add a board game

On the 8×8 board: a folder like `src/games/checkers/`: `logic/rules.ts` (with perft tests), `logic/thinker.ts`,
`logic/brain.ts` and `brain.worker.ts`, `art/`, `Tile.tsx`, `ui/<Name>Game.tsx` (its `BoardKit`)
and `index.ts`; colors in `board.css` (`bg--<theme>`); a line in `src/suite/registry.ts`.

## Checking it

`#demo/chess` (start screen), `/play` (a friend), `/easy`, `/medium` or `/hard` (Rodney), then the
moves so far: `#demo/chess/play/f2f3,e7e5,g2g4`. The same for `#demo/checkers`,
and for `#demo/backgammon` with its own log (`src/games/backgammon/CLAUDE.md`).
