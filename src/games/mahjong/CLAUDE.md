# src/games/mahjong: Mahjong (tile matching)

Clear the pile by taking matching pairs of free tiles: alone (six boards, stars), or in turns for
points with a friend or Rodney. The start screen, seats and end card are shared with the board
games: `src/board/CLAUDE.md`.

- `logic/tiles.ts`: the 42 faces, what matches (any flower with any flower, any season with any
  season) and what a pair is worth in turns: its number, or `MAHJONG.points`.
- `logic/layouts.ts`: the boards, in half tiles. **Add one:** an entry in `LAYOUTS`, in order of size,
  with an even number of tiles; `pictures` for an easy set, `versus` to use it in turns (it must fit
  beside the seats). At most 15 tiles wide and 8 high, or a tile drops under 72 units. The tests
  check the rest.
- `logic/pile.ts`: pure. Dealing (always solvable: it takes the board apart backwards), free tiles,
  shuffles, stars, Rodney's pick. `logic/config.ts` has the numbers.
- `logic/progress.ts`: the save (v1): stars per board, games by level, the pile being cleared.
- `art/MahjongTile.tsx`: the faces, all drawn; the Chinese characters are strokes, not text.

Alone, no hints or shuffles is three stars. In turns a stuck board shuffles itself. A tile that
isn't free is shaded, and only shakes.

`#demo/mahjong` (start), `/boards`, `/turtle` (any layout, alone), `/friend`, `/easy`, `/medium`, `/hard`.
The deal there is always the same.
