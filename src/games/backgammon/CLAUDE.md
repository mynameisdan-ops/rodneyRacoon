# src/games/backgammon: Backgammon

Backgammon with a friend or against Rodney. The start screen, seats, end card, save and coins are
shared: read `src/board/CLAUDE.md` first.

- `logic/rules.ts`: pure. Points are 0 to 23 from side 0's home; each side counts by *distance* (1 to
  24, 25 the bar, 0 off). As many dice as can be played must be, the bigger if only one can.
  No doubling cube; a gammon is only a bigger cheer.
- `logic/table.ts`: a game from its log, which is the save: rolls (`"52"`; the first is one die each,
  the higher starts), steps (`"13.5"`: from distance 13 with a 5) and `"end"`. Changing these breaks
  saved games. Checkers have ids so they slide.
- `logic/thinker.ts`: `BACKGAMMON_SKILL` and how a position is scored. Hard also weighs every answer
  to every roll for its best few plays. Each level must beat the one below (its test).
- `logic/config.ts`: Rodney's pace. `ui/TableScreen.tsx`: the board; its measures are at the top.

A roll can't be taken back, only steps since it. The number by each side is the steps left to go.

`#demo/backgammon` (start), `/play`, `/easy`, `/medium` or `/hard`, then the log so far:
`#demo/backgammon/easy/31,8.3,6.1,end`.
