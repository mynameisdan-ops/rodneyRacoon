import { memo } from 'react';
import { tint, shade } from '../../../art/style';
import { REGIONS, type Continent } from '../content/places';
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

interface Props {
  width: number;
  /** Only this continent in color (a continent clue); the rest gray. */
  only?: Continent;
  /** Draw the faint latitude lines and the equator. */
  grid?: boolean;
  children?: React.ReactNode;
}

/** The map in an SVG `width` wide; `children` draw on top in map units (1200×520). */
export const WorldMap = memo(function WorldMap({ width, only, grid = true, children }: Props) {
  const eq = project(0, 0).y;
  return (
    <svg
      width={width}
      height={(width * MAP_H) / MAP_W}
      viewBox={`0 0 ${MAP_W} ${MAP_H}`}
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
          transform="translate(3 5)"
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
          />
        );
      })}
      {children}
    </svg>
  );
});
