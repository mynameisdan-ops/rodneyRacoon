import { MAP_H, MAP_W } from '../content/worldPaths';
import { MM } from './config';

/** The world map's zoom and pan, in map units (1200×520). Pure. */

/** A part of the map, in map units: its top-left corner and width (its height follows). */
export interface MapView {
  x: number;
  y: number;
  w: number;
}

const MIN_W = MAP_W / MM.maxZoom;
const RATIO = MAP_H / MAP_W;

/** Keeps a view inside the map, no closer than `MM.maxZoom`. */
export function clampView(v: MapView): MapView {
  const w = Math.max(MIN_W, Math.min(MAP_W, v.w));
  const h = w * RATIO;
  return {
    w,
    x: Math.max(0, Math.min(MAP_W - w, v.x)),
    y: Math.max(0, Math.min(MAP_H - h, v.y)),
  };
}

/** The view that shows all the `focus` points with room around them. */
export function fitView(focus: { x: number; y: number }[], pad = 110): MapView {
  if (!focus.length) return { x: 0, y: 0, w: MAP_W };
  const xs = focus.map((p) => p.x);
  const ys = focus.map((p) => p.y);
  const x0 = Math.min(...xs) - pad;
  const x1 = Math.max(...xs) + pad;
  const y0 = Math.min(...ys) - pad;
  const y1 = Math.max(...ys) + pad;
  const w = Math.max(x1 - x0, (y1 - y0) / RATIO, MAP_W / MM.startZoom);
  return clampView({ x: (x0 + x1) / 2 - w / 2, y: (y0 + y1) / 2 - (w * RATIO) / 2, w });
}

/** Zooms `v` by `factor` (> 1 zooms in) keeping the map point under (sx, sy) in place. */
export function zoomAt(v: MapView, factor: number, sx: number, sy: number, width: number): MapView {
  const k = v.w / width;
  const mx = v.x + sx * k;
  const my = v.y + sy * k;
  const w = Math.max(MIN_W, Math.min(MAP_W, v.w / factor));
  return clampView({ x: mx - sx * (w / width), y: my - sy * (w / width), w });
}
