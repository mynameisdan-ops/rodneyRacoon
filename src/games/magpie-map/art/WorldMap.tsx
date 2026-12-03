import { memo } from 'react';
import { tint, shade } from '../../../art/style';
import { CONTINENT_NAMES, REGIONS, type Continent } from '../content/places';
import type { MapView } from '../logic/mapView';
import { CONTINENT_PATHS, MAP_BOT, MAP_H, MAP_TOP, MAP_W } from '../content/worldPaths';

/*
 * The painted world map: real continent shapes (Natural Earth, see `worldPaths.ts`), a cartoon
 * color per continent, a soft sea. Painted, so no outlines. Places sit on it by `project()`.
 */

export { MAP_W, MAP_H };

/** Map units for a place. Below the map's last latitude (deep Antarctica) sits on its edge. */
export function project(lat: number, lon: number): { x: number; y: number } {
  return {
    x: ((lon + 180) / 360) * MAP_W,
    y: Math.min(MAP_H - 16, ((MAP_TOP - lat) / (MAP_TOP - MAP_BOT)) * MAP_H),
  };
}

const COLOR: Record<Continent, string> = {
  ...(Object.fromEntries(REGIONS.map((r) => [r.id, r.color])) as Record<string, string>),
  antarctica: '#e8f2f8',
} as Record<Continent, string>;

export const continentColor = (c: Continent) => COLOR[c];

/** Where each continent's name is written (lat, lon), over open land or the sea beside it. */
const LABEL_AT: Record<Continent, [number, number]> = {
  northAmerica: [47, -103],
  southAmerica: [-12, -60],
  europe: [60, 22],
  africa: [12, 18],
  asia: [52, 92],
  oceania: [-24, 134],
  antarctica: [-67, 20],
};

interface Props {
  width: number;
  /** Only this continent in color (a continent clue); the rest gray. */
  only?: Continent;
  /** Draw the faint latitude lines and the equator. */
  grid?: boolean;
  /** Write the continents' names on the map. */
  labels?: boolean;
  /** Show only this part of the map, scaled up to fill `width` (zoom). */
  view?: MapView;
  children?: React.ReactNode;
}

/** The map in an SVG `width` wide; `children` draw on top in map units (1200×520). */
export const WorldMap = memo(function WorldMap({
  width,
  only,
  grid = true,
  labels = false,
  view,
  children,
}: Props) {
  const eq = project(0, 0).y;
  const v = view ?? { x: 0, y: 0, w: MAP_W };
  const zoom = MAP_W / v.w;
  return (
    <svg
      width={width}
      height={(width * MAP_H) / MAP_W}
      viewBox={`${v.x} ${v.y} ${v.w} ${(v.w * MAP_H) / MAP_W}`}
      className="mm-map"
      aria-hidden
    >
      <defs>
        <radialGradient id="mm-sea" cx="50%" cy="45%" r="70%">
          <stop offset="0" stopColor="#7cc4e8" />
          <stop offset="1" stopColor="#3f86c2" />
        </radialGradient>
      </defs>
      <rect width={MAP_W} height={MAP_H} rx={28} fill="url(#mm-sea)" />
      {grid && (
        <g opacity={0.25} stroke="#fff" strokeWidth={1.5}>
          {[-60, -30, 30, 60].map((lat) => (
            <path key={lat} d={`M0 ${project(lat, 0).y}H${MAP_W}`} />
          ))}
          {[-120, -60, 0, 60, 120].map((lon) => (
            <path key={lon} d={`M${project(0, lon).x} 0V${MAP_H}`} />
          ))}
        </g>
      )}
      {grid && (
        <path
          d={`M0 ${eq}H${MAP_W}`}
          stroke="#fff6c8"
          strokeWidth={2.5}
          vectorEffect="non-scaling-stroke"
          strokeDasharray="10 8"
          opacity={0.7}
        />
      )}
      {(Object.keys(CONTINENT_PATHS) as Continent[]).map((c) => (
        <path
          key={`s-${c}`}
          d={CONTINENT_PATHS[c]}
          fill={shade('#3f86c2', 0.35)}
          opacity={0.5}
          transform={`translate(${3 / zoom} ${5 / zoom})`}
        />
      ))}
      {(Object.keys(CONTINENT_PATHS) as Continent[]).map((c) => {
        const base = only && only !== c ? '#c9cfd6' : COLOR[c];
        return (
          <path
            key={c}
            d={CONTINENT_PATHS[c]}
            fill={tint(base, 0.12)}
            stroke={shade(base, 0.2)}
            strokeWidth={1.2}
            vectorEffect="non-scaling-stroke"
          />
        );
      })}
      {labels && (
        <g
          className="mm-map__labels"
          fontSize={24 / Math.sqrt(zoom)}
          strokeWidth={6 / Math.sqrt(zoom)}
        >
          {(Object.keys(LABEL_AT) as Continent[]).map((c) => {
            const q = project(...LABEL_AT[c]);
            return (
              <text key={c} x={q.x} y={q.y} textAnchor="middle" dominantBaseline="middle">
                {CONTINENT_NAMES[c].toUpperCase()}
              </text>
            );
          })}
        </g>
      )}
      {children}
    </svg>
  );
});
