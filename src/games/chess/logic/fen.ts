import { KING, type ChessPos } from './rules';

/** Reads a position in FEN, the standard notation; for tests and dev pages. */
export function fromFen(fen: string): ChessPos {
  const [rows = '', turn, castle = '-', ep = '-', quiet = '0'] = fen.split(' ');
  const b = new Int8Array(64);
  const kings: [number, number] = [-1, -1];
  rows.split('/').forEach((row, i) => {
    let sq = (7 - i) * 8;
    for (const c of row) {
      if (/\d/.test(c)) {
        sq += Number(c);
        continue;
      }
      const type = 'pnbrqk'.indexOf(c.toLowerCase()) + 1;
      const side = c === c.toLowerCase() ? 1 : 0;
      b[sq] = side * 8 + type;
      if (type === KING) kings[side] = sq;
      sq++;
    }
  });
  return {
    b,
    turn: turn === 'b' ? 1 : 0,
    castle: [...'KQkq'].reduce((n, c, i) => n + (castle.includes(c) ? 1 << i : 0), 0),
    ep: ep === '-' ? -1 : 'abcdefgh'.indexOf(ep[0]!) + (Number(ep[1]) - 1) * 8,
    quiet: Number(quiet),
    kings,
  };
}
