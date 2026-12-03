import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { MAP_H, MAP_W, WorldMap } from '../art/WorldMap';
import { MM } from '../logic/config';
import { clampView, fitView, zoomAt, type MapView } from '../logic/mapView';

/**
 * The world map, zoomable and pannable: drag to move, pinch or scroll to zoom, or the + / − / world
 * buttons. `overlay` draws pins and lines in screen units (design px inside the map's box), so
 * they stay the same size at any zoom; `toScreen` turns map units into those.
 */

export type ToScreen = (mx: number, my: number) => { x: number; y: number };

interface Props {
  /** The map's width in design px. */
  width: number;
  /** Map-unit points the first view should show (zoomed in as far as `MM.startZoom`). */
  focus: { x: number; y: number }[];
  labels?: boolean;
  overlay(toScreen: ToScreen, zoom: number): ReactNode;
}

export function ZoomMap({ width, focus, labels, overlay }: Props) {
  const height = (width * MAP_H) / MAP_W;
  const [view, setView] = useState<MapView>(() => fitView(focus));
  const box = useRef<HTMLDivElement>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const drag = useRef({ moved: 0, suppress: false });

  /** A pointer's position in design px inside the map box (the stage may be scaled). */
  const local = useCallback(
    (clientX: number, clientY: number) => {
      const r = box.current!.getBoundingClientRect();
      const s = r.width / width;
      return { x: (clientX - r.left) / s, y: (clientY - r.top) / s };
    },
    [width],
  );

  useEffect(() => {
    const el = box.current!;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const p = local(e.clientX, e.clientY);
      setView((v) => zoomAt(v, Math.exp(-e.deltaY * 0.0015), p.x, p.y, width));
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [local, width]);

  const onPointerDown = (e: React.PointerEvent) => {
    pointers.current.set(e.pointerId, local(e.clientX, e.clientY));
    if (pointers.current.size === 1) drag.current = { moved: 0, suppress: false };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const prev = pointers.current.get(e.pointerId);
    if (!prev) return;
    const now = local(e.clientX, e.clientY);
    const pts = [...pointers.current.entries()];
    if (pts.length >= 2) {
      const other = pts.find(([id]) => id !== e.pointerId)![1];
      const d0 = Math.hypot(prev.x - other.x, prev.y - other.y);
      const d1 = Math.hypot(now.x - other.x, now.y - other.y);
      const m0 = { x: (prev.x + other.x) / 2, y: (prev.y + other.y) / 2 };
      const m1 = { x: (now.x + other.x) / 2, y: (now.y + other.y) / 2 };
      setView((v) => {
        const z = zoomAt(v, d0 > 0 ? d1 / d0 : 1, m0.x, m0.y, width);
        const k = z.w / width;
        return clampView({ ...z, x: z.x - (m1.x - m0.x) * k, y: z.y - (m1.y - m0.y) * k });
      });
      drag.current.moved = 99;
    } else {
      const dx = now.x - prev.x;
      const dy = now.y - prev.y;
      drag.current.moved += Math.hypot(dx, dy);
      if (drag.current.moved > 10) {
        if (!box.current!.hasPointerCapture(e.pointerId))
          box.current!.setPointerCapture(e.pointerId);
        setView((v) => {
          const k = v.w / width;
          return clampView({ ...v, x: v.x - dx * k, y: v.y - dy * k });
        });
      }
    }
    pointers.current.set(e.pointerId, now);
  };
  const onPointerUp = (e: React.PointerEvent) => {
    pointers.current.delete(e.pointerId);
    if (drag.current.moved > 10) drag.current.suppress = true;
  };

  const zoomBy = (f: number) => setView((v) => zoomAt(v, f, width / 2, height / 2, width));
  const k = width / view.w;
  const toScreen: ToScreen = (mx, my) => ({ x: (mx - view.x) * k, y: (my - view.y) * k });
  const zoom = MAP_W / view.w;

  return (
    <div className="mm-zoomwrap" style={{ width }}>
      <div
        ref={box}
        className="mm-zoom"
        style={{ width, height }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onClickCapture={(e) => {
          if (drag.current.suppress) {
            e.stopPropagation();
            e.preventDefault();
            drag.current.suppress = false;
          }
        }}
      >
        <WorldMap width={width} view={view} labels={labels} />
        {overlay(toScreen, zoom)}
      </div>
      <div className="mm-zoom__btns">
        <button
          type="button"
          className="mm-btn mm-btn--small"
          onClick={() => zoomBy(1.6)}
          disabled={zoom >= MM.maxZoom - 0.01}
          aria-label="Zoom in"
        >
          +
        </button>
        <button
          type="button"
          className="mm-btn mm-btn--small"
          onClick={() => zoomBy(1 / 1.6)}
          disabled={zoom <= 1.01}
          aria-label="Zoom out"
        >
          −
        </button>
        <button
          type="button"
          className="mm-btn mm-btn--small"
          onClick={() => setView(zoom > 1.01 ? { x: 0, y: 0, w: MAP_W } : fitView(focus))}
          aria-label={zoom > 1.01 ? 'Whole world' : 'Back to the trail'}
        >
          {zoom > 1.01 ? '🌍' : '🔍'}
        </button>
      </div>
    </div>
  );
}
