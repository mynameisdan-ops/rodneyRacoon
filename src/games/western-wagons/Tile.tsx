import { Wagon } from './art/Wagon';

/** The menu tile: the covered wagon and its oxen on a prairie sky. */
export function WagonTile({ size }: { size: number }) {
  return (
    <div
      style={{
        width: size,
        height: size,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(#8ec8ef 0%, #e8f4f4 62%, #86b45e 62%, #6d9a48 100%)',
        borderRadius: size * 0.12,
        overflow: 'hidden',
      }}
    >
      <Wagon oxen={2} width={size * 1.15} />
    </div>
  );
}
