# src/games/chess: Chess

Chess with a friend or against Rodney. The screens, save and search are shared: read
`src/board/CLAUDE.md` first.

- `logic/rules.ts`: the full rules (castling, en passant, promotion, checkmate, stalemate, fifty
  quiet moves, too few pieces). Ties are called by themselves; nobody has to claim one.
- `logic/thinker.ts`: `CHESS_SKILL` (depth and slips per level) and how a position is scored.
- `logic/fen.ts`: reads a FEN position, for tests. `art/ChessPiece.tsx`: the six pieces.
