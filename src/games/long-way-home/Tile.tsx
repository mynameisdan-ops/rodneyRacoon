import { INK } from '../../art/style';

/** A Long Way Home's menu tile: a trail winding over the hills to a little house. */
export function LongWayHomeTile({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" aria-hidden>
      <rect width={200} height={200} fill="#8fd3ff" />
      <circle cx={160} cy={42} r={20} fill="#ffe27a" />
      <path d="M0 110 Q50 70 100 100 T200 90 V200 H0 Z" fill="#6cbf5a" />
      <path d="M0 140 Q60 112 120 136 T200 128 V200 H0 Z" fill="#4fa64a" />
      <path
        d="M20 200 Q40 160 90 158 Q140 156 128 128 Q118 104 150 92"
        fill="none"
        stroke="#e9c98a"
        strokeWidth={14}
        strokeLinecap="round"
      />
      <path
        d="M20 200 Q40 160 90 158 Q140 156 128 128 Q118 104 150 92"
        fill="none"
        stroke="#9c6b3a"
        strokeWidth={3}
        strokeDasharray="2 12"
        strokeLinecap="round"
      />
      <g stroke={INK} strokeWidth={3} strokeLinejoin="round">
        <path d="M140 92 V70 H170 V92 Z" fill="#fff3d6" />
        <path d="M134 72 L155 54 L176 72 Z" fill="#e63946" />
        <rect x={151} y={78} width={9} height={14} fill="#8a5a2b" />
      </g>
      <g stroke={INK} strokeWidth={3}>
        <circle cx={40} cy={112} r={14} fill="#2e8b57" />
        <rect x={37} y={124} width={6} height={12} fill="#7a4b26" />
      </g>
    </svg>
  );
}
