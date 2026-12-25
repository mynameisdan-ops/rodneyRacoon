import { MahjongTile } from './art/MahjongTile';

/** The menu tile: a small pile of tiles on green felt. */
export function MahjongMenuTile({ size }: { size: number }) {
  const at = (face: number, left: number, top: number, turn: number) => (
    <div
      style={{
        position: 'absolute',
        left: size * left,
        top: size * top,
        transform: `rotate(${turn}deg)`,
      }}
    >
      <MahjongTile face={face} width={size * 0.4} />
    </div>
  );
  return (
    <div
      style={{
        position: 'relative',
        width: size,
        height: size,
        overflow: 'hidden',
        background: 'radial-gradient(circle at 50% 40%, #4fb890, #2a7f61)',
      }}
    >
      {at(31, 0.06, 0.06, -8)}
      {at(39, 0.54, 0.02, 9)}
      {at(34, 0.31, 0.42, -3)}
    </div>
  );
}
