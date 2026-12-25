# src/games/checkers: Checkers

American checkers with a friend or against Rodney. The screens, save and search are shared: read
`src/board/CLAUDE.md` first.

- `logic/rules.ts`: red goes first; jumps must be taken and chains finished; a man that reaches
  the far row is crowned and stops; no moves left loses; 40 quiet moves each is a tie.
- `logic/thinker.ts`: `CHECKERS_SKILL` (depth and slips per level) and how a position is scored.
- `art/CheckersPiece.tsx`: the man and the king.
