import { memo } from 'react';
import { INK } from '../../../art/style';
import { STOPS, type StopId } from '../content/stops';
import { MAP, project } from '../logic/mapPos';

/*
 * A parchment map of the trail, west on the left. Rivers and coast are rough outlines (not to
 * exact scale). Stops already reached are bright and can be tapped to see their card again.
 */

const line = (pts: [number, number][]) =>
  pts
    .map(
      (p, i) =>
        `${i ? 'L' : 'M'}${project(p)
          .map((v) => v.toFixed(1))
          .join(' ')}`,
    )
    .join(' ');

const RIVERS: [number, number][][] = [
  // Missouri
  [
    [-94.4, 39.1],
    [-95.0, 39.6],
    [-95.9, 40.6],
    [-96.0, 41.3],
    [-96.4, 42.5],
    [-98.2, 42.8],
    [-100.4, 44.4],
  ],
  // Kansas
  [
    [-94.6, 39.1],
    [-95.7, 39.05],
    [-96.6, 39.2],
    [-97.6, 39.0],
  ],
  // Big Blue
  [
    [-96.6, 39.2],
    [-96.7, 39.9],
    [-97.0, 40.6],
  ],
  // Platte and North Platte
  [
    [-95.9, 41.0],
    [-97.0, 41.3],
    [-98.4, 40.8],
    [-99.0, 40.7],
    [-100.8, 41.1],
    [-102.0, 41.2],
    [-103.7, 41.85],
    [-104.6, 42.2],
    [-106.3, 42.85],
  ],
  // Sweetwater
  [
    [-106.9, 42.45],
    [-107.5, 42.45],
    [-108.6, 42.4],
  ],
  // Green
  [
    [-110.0, 43.1],
    [-110.1, 41.8],
    [-109.5, 41.0],
  ],
  // Snake
  [
    [-110.8, 43.6],
    [-112.0, 43.15],
    [-112.7, 42.95],
    [-114.0, 42.6],
    [-115.3, 42.95],
    [-116.5, 43.6],
    [-117.0, 43.9],
    [-116.9, 44.6],
    [-117.0, 45.6],
    [-117.0, 46.4],
    [-118.9, 46.2],
  ],
  // Columbia
  [
    [-118.9, 46.2],
    [-119.3, 45.9],
    [-120.5, 45.7],
    [-121.2, 45.6],
    [-122.0, 45.6],
    [-122.8, 45.8],
    [-123.2, 46.2],
    [-124.0, 46.25],
  ],
  // Willamette
  [
    [-122.6, 45.36],
    [-122.75, 45.6],
    [-123.0, 44.6],
  ],
];

const COAST: [number, number][] = [
  [-124.0, 47.4],
  [-124.1, 46.9],
  [-124.0, 46.25],
  [-123.95, 45.5],
  [-124.1, 44.6],
  [-124.3, 43.4],
  [-124.4, 42.2],
  [-124.2, 41.0],
  [-124.1, 40.2],
  [-123.8, 39.0],
  [-123.6, 38.2],
];

const PEAKS: [number, number][] = [
  [-109.5, 43.2],
  [-108.8, 43.0],
  [-107.5, 44.2],
  [-106.2, 41.2],
  [-110.8, 43.7],
  [-118.2, 45.3],
  [-117.8, 45.1],
  [-121.7, 45.37],
  [-121.8, 44.1],
  [-122.2, 46.85],
  [-121.5, 46.2],
];

/** Label places for stops that sit close together: dx, dy, anchor. */
const LABEL: Partial<Record<StopId, [number, number, 'start' | 'middle' | 'end']>> = {
  courthouse: [10, 36, 'start'],
  chimney: [14, -16, 'start'],
  scotts: [-12, 30, 'end'],
  laramie: [0, -20, 'middle'],
  kansas: [-14, 30, 'end'],
  bigBlue: [16, 6, 'start'],
  platte: [0, 34, 'middle'],
  independence: [-14, 34, 'middle'],
};

interface Props {
  /** Stops reached on this trip. */
  seen: readonly StopId[];
  /** Where the wagon is, as [lon, lat]. */
  wagon: [number, number] | null;
  onPick?(id: StopId): void;
}

function TrailMapArt({ seen, wagon, onPick }: Props) {
  const trail = line(STOPS.map((s) => s.at));
  const w = wagon ? project(wagon) : null;
  return (
    <svg className="ww-map" viewBox="0 0 1280 800" aria-label="Trail map">
      <rect
        x={20}
        y={90}
        width={1240}
        height={600}
        rx={18}
        fill="#f1e2bc"
        stroke="#8a6a3a"
        strokeWidth={6}
      />
      <rect
        x={34}
        y={104}
        width={1212}
        height={572}
        rx={12}
        fill="none"
        stroke="#c8ab74"
        strokeWidth={2}
      />
      <path
        d={`${line(COAST)} L${MAP.x} ${MAP.y + MAP.h} L${MAP.x} ${MAP.y}Z`}
        fill="#b8d4dc"
        opacity={0.8}
      />
      {RIVERS.map((r, i) => (
        <path
          key={i}
          d={line(r)}
          fill="none"
          stroke="#6aa0c8"
          strokeWidth={4}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
      {PEAKS.map((p, i) => {
        const [x, y] = project(p);
        return (
          <path
            key={i}
            d={`M${x - 18} ${y + 12} L${x} ${y - 16} L${x + 18} ${y + 12}Z`}
            fill="#b09a78"
            stroke="#8a6a4a"
            strokeWidth={2}
          />
        );
      })}
      <path
        d={trail}
        fill="none"
        stroke="#8a4a2a"
        strokeWidth={5}
        strokeDasharray="14 10"
        strokeLinecap="round"
      />
      {STOPS.map((s) => {
        const [x, y] = project(s.at);
        const got = seen.includes(s.id);
        return (
          <g
            key={s.id}
            className={got && onPick ? 'ww-map__stop ww-map__stop--on' : 'ww-map__stop'}
            onClick={got && onPick ? () => onPick(s.id) : undefined}
          >
            <circle cx={x} cy={y} r={36} fill="transparent" />
            <circle
              cx={x}
              cy={y}
              r={11}
              fill={got ? '#e8a030' : '#fff6dc'}
              stroke={INK}
              strokeWidth={3}
            />
          </g>
        );
      })}
      {STOPS.map((s, i) => {
        const [x, y] = project(s.at);
        const [dx, dy, anchor] = LABEL[s.id] ?? [0, i % 2 === 0 ? 34 : -20, 'middle'];
        return (
          <text
            key={s.id}
            x={x + dx}
            y={y + dy}
            textAnchor={anchor}
            fontSize={17}
            fill="#4a3220"
            fontFamily="var(--font-display)"
          >
            {s.name.replace(', Missouri', '')}
          </text>
        );
      })}
      {w && (
        <g transform={`translate(${w[0]} ${w[1]})`}>
          <circle r={22} fill="#fff6dc" stroke={INK} strokeWidth={3} />
          <path d="M-14 4 C-14 -12 14 -12 14 4Z" fill="#f4ead2" stroke={INK} strokeWidth={2} />
          <rect x={-14} y={2} width={28} height={7} fill="#9a5f34" stroke={INK} strokeWidth={1.5} />
          <circle cx={-8} cy={12} r={4} fill="#3a3440" />
          <circle cx={8} cy={12} r={4} fill="#3a3440" />
        </g>
      )}
      <text
        x={640}
        y={662}
        textAnchor="middle"
        fontSize={20}
        fill="#6a4a2a"
        fontFamily="var(--font-display)"
      >
        Rivers and mountains are drawn roughly, not to exact scale.
      </text>
    </svg>
  );
}

export const TrailMap = memo(TrailMapArt);
