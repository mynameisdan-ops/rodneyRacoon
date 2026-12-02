import { STOPS } from '../content/stops';

/** Where things go on the trail map (pure). West is on the left. */
export const MAP = { x: 40, y: 110, w: 1200, h: 560 } as const;
const LON: [number, number] = [-125, -93.5];
const LAT: [number, number] = [38.2, 47.4];

export function project([lon, lat]: [number, number]): [number, number] {
  return [
    MAP.x + ((lon - LON[0]) / (LON[1] - LON[0])) * MAP.w,
    MAP.y + ((LAT[1] - lat) / (LAT[1] - LAT[0])) * MAP.h,
  ];
}

/** The wagon's place between two stops, by miles. */
export function wagonAt(mile: number, next: number): [number, number] {
  const b = STOPS[Math.min(next, STOPS.length - 1)]!;
  const a = STOPS[Math.max(0, next - 1)]!;
  if (b.mile === a.mile) return b.at;
  const t = Math.max(0, Math.min(1, (mile - a.mile) / (b.mile - a.mile)));
  return [a.at[0] + (b.at[0] - a.at[0]) * t, a.at[1] + (b.at[1] - a.at[1]) * t];
}
