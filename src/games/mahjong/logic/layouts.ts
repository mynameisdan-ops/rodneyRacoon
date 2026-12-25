/** A place for a tile. A tile is 2×2 in these units, so layers can sit half a tile over. */
export interface Slot {
  x: number;
  y: number;
  z: number;
}

export interface Layout {
  id: string;
  name: string;
  slots: readonly Slot[];
  /** Only picture tiles, for a first board. */
  pictures?: boolean;
  /** Fits beside the seats, for playing in turns. */
  versus?: boolean;
}

/** A solid block of tiles, `cols` × `rows`, with its corner at (x, y) in half tiles. */
function block(z: number, x: number, y: number, cols: number, rows: number): Slot[] {
  return Array.from({ length: cols * rows }, (_, i) => ({
    x: x + (i % cols) * 2,
    y: y + Math.floor(i / cols) * 2,
    z,
  }));
}

/** From small to big. Every layout has an even number of tiles. */
export const LAYOUTS: readonly Layout[] = [
  {
    id: 'pond',
    name: 'Pond',
    pictures: true,
    slots: [...block(0, 0, 0, 6, 4), ...block(1, 4, 2, 2, 2)],
  },
  {
    id: 'castle',
    name: 'Castle',
    pictures: true,
    versus: true,
    slots: [
      ...block(0, 0, 2, 8, 4),
      ...block(0, 0, 0, 2, 1),
      ...block(0, 12, 0, 2, 1),
      ...block(1, 0, 1, 2, 2),
      ...block(1, 12, 1, 2, 2),
      ...block(1, 6, 5, 2, 2),
    ],
  },
  {
    id: 'butterfly',
    name: 'Butterfly',
    versus: true,
    slots: [
      ...block(0, 0, 0, 3, 3),
      ...block(0, 14, 0, 3, 3),
      ...block(0, 2, 6, 3, 2),
      ...block(0, 12, 6, 3, 2),
      ...block(0, 6, 2, 1, 2),
      ...block(0, 12, 2, 1, 2),
      ...block(0, 8, 1, 2, 5),
      ...block(1, 1, 1, 2, 2),
      ...block(1, 15, 1, 2, 2),
      ...block(1, 9, 2, 1, 4),
    ],
  },
  {
    id: 'pyramid',
    name: 'Pyramid',
    versus: true,
    slots: [...block(0, 0, 0, 8, 6), ...block(1, 2, 2, 6, 4), ...block(2, 5, 4, 3, 2)],
  },
  {
    id: 'fort',
    name: 'Fort',
    slots: [
      ...block(0, 0, 0, 12, 7),
      ...block(1, 0, 0, 2, 2),
      ...block(1, 20, 0, 2, 2),
      ...block(1, 0, 10, 2, 2),
      ...block(1, 20, 10, 2, 2),
      ...block(1, 6, 4, 6, 3),
      ...block(2, 8, 5, 4, 2),
    ],
  },
  {
    // The classic pile of 144.
    id: 'turtle',
    name: 'Turtle',
    slots: [
      ...block(0, 2, 0, 12, 1),
      ...block(0, 6, 2, 8, 1),
      ...block(0, 4, 4, 10, 1),
      ...block(0, 2, 6, 12, 2),
      ...block(0, 4, 10, 10, 1),
      ...block(0, 6, 12, 8, 1),
      ...block(0, 2, 14, 12, 1),
      { x: 0, y: 7, z: 0 },
      { x: 26, y: 7, z: 0 },
      { x: 28, y: 7, z: 0 },
      ...block(1, 8, 2, 6, 6),
      ...block(2, 10, 4, 4, 4),
      ...block(3, 12, 6, 2, 2),
      { x: 13, y: 7, z: 4 },
    ],
  },
];

export const getLayout = (id: string): Layout | undefined => LAYOUTS.find((l) => l.id === id);

/** Per slot, the slots on top of it, and touching its left and right sides. */
export interface Neighbors {
  above: number[];
  left: number[];
  right: number[];
}

const known = new Map<string, Neighbors[]>();

export function neighbors(layout: Layout): Neighbors[] {
  let all = known.get(layout.id);
  if (!all) {
    const find = (test: (s: Slot) => boolean) =>
      layout.slots.flatMap((s, i) => (test(s) ? [i] : []));
    all = layout.slots.map((a) => {
      const sameRow = (s: Slot) => s.z === a.z && Math.abs(s.y - a.y) < 2;
      return {
        above: find((s) => s.z > a.z && Math.abs(s.x - a.x) < 2 && Math.abs(s.y - a.y) < 2),
        left: find((s) => sameRow(s) && s.x === a.x - 2),
        right: find((s) => sameRow(s) && s.x === a.x + 2),
      };
    });
    known.set(layout.id, all);
  }
  return all;
}

/** How big a layout is, in half tiles. */
export const extent = (layout: Layout): { w: number; h: number; layers: number } => ({
  w: Math.max(...layout.slots.map((s) => s.x)) + 2,
  h: Math.max(...layout.slots.map((s) => s.y)) + 2,
  layers: Math.max(...layout.slots.map((s) => s.z)) + 1,
});
