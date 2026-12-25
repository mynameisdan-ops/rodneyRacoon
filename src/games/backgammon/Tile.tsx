import { BackgammonPiece, Die } from './art/Pieces';

/** The menu tile: the board's points, two checkers and a die. */
export function BackgammonTile({ size }: { size: number }) {
  const at = (left: number, top: number) => ({
    position: 'absolute' as const,
    left: size * left,
    top: size * top,
  });
  return (
    <div style={{ position: 'relative', width: size, height: size, overflow: 'hidden' }}>
      <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden>
        <rect width={100} height={100} fill="#2f7a63" />
        {[0, 1, 2, 3].map((i) => (
          <g key={i}>
            <path
              d={`M${i * 25} 0 h25 L${i * 25 + 12.5} 48 Z`}
              fill={i % 2 ? '#f3dcae' : '#c9553f'}
            />
            <path
              d={`M${i * 25} 100 h25 L${i * 25 + 12.5} 52 Z`}
              fill={i % 2 ? '#c9553f' : '#f3dcae'}
            />
          </g>
        ))}
      </svg>
      <div style={at(0.04, 0.06)}>
        <BackgammonPiece piece={{ side: 1, kind: 'man' }} size={size * 0.44} />
      </div>
      <div style={at(0.5, 0.5)}>
        <BackgammonPiece piece={{ side: 0, kind: 'man' }} size={size * 0.46} />
      </div>
      <div style={{ ...at(0.12, 0.52), transform: 'rotate(-14deg)' }}>
        <Die value={5} side={0} size={size * 0.36} />
      </div>
    </div>
  );
}
