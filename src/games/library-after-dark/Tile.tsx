import { Toy } from './art/Toys';

/** The menu tile: a moonlit window and a wind-up toy with glowing eyes. */
export function LibraryTile({ size }: { size: number }) {
  return (
    <div
      style={{
        width: size,
        height: size,
        position: 'relative',
        background: 'linear-gradient(#141030 0%, #2a2450 70%, #5e3c2a 70%, #3a2418 100%)',
        borderRadius: size * 0.12,
        overflow: 'hidden',
      }}
    >
      <svg
        viewBox="0 0 100 100"
        width={size}
        height={size}
        style={{ position: 'absolute', inset: 0 }}
        aria-hidden
      >
        <path
          d="M58 64 L58 26 A16 16 0 0 1 90 26 L90 64Z"
          fill="#2a3470"
          stroke="#4e3428"
          strokeWidth={3}
        />
        <circle cx={80} cy={24} r={7} fill="#fff4c8" />
        {[6, 12, 18, 24, 30, 36, 42].map((x, i) => (
          <rect
            key={x}
            x={x}
            y={20 + (i % 3) * 3}
            width={5}
            height={46 - (i % 3) * 3}
            fill={['#7a3a4a', '#3a5a7a', '#5a7a4a', '#8a6a3a'][i % 4]}
          />
        ))}
      </svg>
      <div style={{ position: 'absolute', left: size * 0.2, bottom: size * 0.04 }}>
        <Toy toy="tumbler" keyColor="gold" carry="drum" paint="stripes" size={size * 0.7} />
      </div>
    </div>
  );
}
