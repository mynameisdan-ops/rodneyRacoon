import type { ReactNode } from 'react';

/** A board game's menu tile: its board, close up and tilted, with pieces standing on it. */
export function BoardTile({
  size,
  light,
  dark,
  children,
}: {
  size: number;
  light: string;
  dark: string;
  children: ReactNode;
}) {
  return (
    <div style={{ position: 'relative', width: size, height: size, overflow: 'hidden' }}>
      <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden>
        <rect width={100} height={100} fill={light} />
        <g transform="rotate(-12 50 50)">
          {[-1, 0, 1, 2, 3].flatMap((r) =>
            [-1, 0, 1, 2, 3].map((c) =>
              (r + c) % 2 === 0 ? (
                <rect key={`${r}/${c}`} x={c * 34} y={r * 34} width={34} height={34} fill={dark} />
              ) : null,
            ),
          )}
        </g>
      </svg>
      {children}
    </div>
  );
}
