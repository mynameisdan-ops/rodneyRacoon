import type { Problem } from '../game/problems';

/**
 * The block picture of a problem (a parent's "Blocks" setting, Nov 2026 feedback): pure
 * geometry, tested in `blockLayout.test.ts` and drawn by `BlockAid`. Every block has a place at
 * the end of the move and, when it moves, the place it starts from.
 *
 * - `+`: the two numbers as two groups that slide together into rows of ten.
 * - `+` with a blank (`3 + _ = 10`): the total as rows of ten, the known part filled, the
 *   rest empty outlines to count.
 * - `−`: the first number stays on show; the second number's blocks turn gray where they are.
 * - `×`: `a` groups of `b`, each group framed, all one color, dropping in one group at a time
 *   (rows, or columns when there are more groups than blocks in each).
 * - `÷`: a pile dealt into `b` framed groups; then one group lights up (that's the answer).
 * - `of` (a fraction of a number, "¾ of 12"): the whole dealt into `den` framed groups like
 *   `÷`; then `a` groups light up, and the lit blocks are the answer.
 *
 * Past 20, numbers are tens rods and ones. For taking away with borrowing, the first number is
 * drawn already regrouped (a rod fewer, ten more ones), so the only motion is taking away; for
 * adding with carrying, the ones fill a column of ten, which looks like a rod.
 */

export const BLOCK_BOX = { w: 760, h: 250 } as const;

/**
 * The picture's motion, in ms, counted from when the blocks appear (after the player's wait,
 * `CONFIG.blocks`): when blocks start moving, how long a move takes, and for ×, the wait
 * between groups arriving (at most `stagger`, and all of them within `groups`).
 */
export const BLOCK_TIMING = {
  fadeIn: 300,
  start: 450,
  move: 600,
  stagger: 220,
  groups: 1400,
} as const;

/** Colors by role: the first number and the second. */
export type BlockTone = 'a' | 'b';

export interface Block {
  /** Final place (top-left) and size, in design units inside `BLOCK_BOX`. */
  x: number;
  y: number;
  w: number;
  h: number;
  /** Where it starts, when it moves. */
  from?: { x: number; y: number };
  tone: BlockTone;
  /** Taken away: turns gray where it is, so the starting number stays on show. */
  taken?: boolean;
  /** Lights up once it has moved (the one shared group that is the answer). */
  lit?: boolean;
  /** Slides in from `from` (a group arriving), rather than moving from one place to another. */
  enters?: boolean;
  /** Extra wait before this block's move, in ms (groups arriving one after another). */
  delay?: number;
  /** An empty place to count (a missing addend). */
  ghost?: boolean;
  /** A tens rod (ten ones tall). */
  rod?: boolean;
}

/** An outline around a group, shown once the blocks have moved. */
export interface GroupFrame {
  x: number;
  y: number;
  w: number;
  h: number;
  /** When it appears, in ms after the blocks start (default: once they have moved). */
  delay?: number;
  /** The group that is the answer. */
  lit?: boolean;
}

export interface BlockPicture {
  blocks: Block[];
  frames: GroupFrame[];
}

/** Gap between blocks as a share of the pitch. */
const GAP = 0.16;
/** The largest pitch, so small problems don't get giant blocks. */
const MAX_PITCH = 56;

interface Cell {
  col: number;
  row: number;
}

/** Cells for `n` blocks in rows of `cols`. */
const rows = (n: number, cols: number): Cell[] =>
  Array.from({ length: n }, (_, i) => ({ col: i % cols, row: Math.floor(i / cols) }));

/** Cells for `n` blocks in columns of `per` (top to bottom, then the next column). */
const columns = (n: number, per: number): Cell[] =>
  Array.from({ length: n }, (_, i) => ({ col: Math.floor(i / per), row: i % per }));

const size = (cells: readonly Cell[]) => ({
  cols: cells.reduce((m, c) => Math.max(m, c.col + 1), 0),
  rows: cells.reduce((m, c) => Math.max(m, c.row + 1), 0),
});

/** Whether a problem is drawn with tens rods and ones. */
const usesTens = (p: Problem) => Math.max(p.a, p.b, p.result) > 20;

export function blockPicture(p: Problem): BlockPicture | null {
  // Hundreds (the "+ and − only" worlds 4 and 5) would need too many rods to read.
  if (Math.max(p.a, p.b, p.result) > 100) return null;
  switch (p.op) {
    case '+':
      if (p.unknown === 'b') return usesTens(p) ? null : missingAddend(p.a, p.result);
      return usesTens(p) ? addTens(p.a, p.b) : addOnes(p.a, p.b);
    case '−':
      return usesTens(p) ? subTens(p.a, p.b) : subOnes(p.a, p.b);
    case '×':
      return p.result === 0 ? null : times(p.a, p.b);
    case '÷':
      return p.result === 0 ? null : share(p.a, p.b);
    case 'of':
      // A group of more than 20 (½ of 64) would be blocks too small to count: none.
      if (p.result === 0 || !p.den || p.b / p.den > MAX_GROUP) return null;
      return share(p.b, p.den, p.a);
  }
}

/** A block of one pitch at a cell, with an origin. */
function unit(cell: Cell, pitch: number, x0: number, y0: number) {
  return {
    x: x0 + cell.col * pitch,
    y: y0 + cell.row * pitch,
    w: pitch * (1 - GAP),
    h: pitch * (1 - GAP),
  };
}

/** Left/top origin that centers a `cols × rows` area of `pitch` in a span. */
const center = (span: number, count: number, pitch: number) =>
  (span - (count * pitch - pitch * GAP)) / 2;

// ---- Adding and taking away, up to 20: single blocks ----

function addOnes(a: number, b: number): BlockPicture {
  // Before: two groups in rows of 5, apart. After: one group in rows of 10.
  const before = { a: rows(a, 5), b: rows(b, 5) };
  const after = rows(a + b, 10);
  const tallest = Math.max(size(before.a).rows, size(before.b).rows, size(after).rows);
  const pitch = Math.min(MAX_PITCH, BLOCK_BOX.h / tallest, BLOCK_BOX.w / 13);
  const split = 3 * pitch; // the space between the two groups at the start
  const startW = 10 * pitch + split;
  const sx = (BLOCK_BOX.w - startW) / 2;
  const sy = center(BLOCK_BOX.h, tallest, pitch);
  const ex = center(BLOCK_BOX.w, Math.min(10, a + b), pitch);
  const ey = center(BLOCK_BOX.h, size(after).rows, pitch);
  const blocks: Block[] = after.map((cell, i) => {
    const mine = i < a;
    const start = mine ? before.a[i]! : before.b[i - a]!;
    const from = unit(start, pitch, mine ? sx : sx + 5 * pitch + split, sy);
    return { ...unit(cell, pitch, ex, ey), from: { x: from.x, y: from.y }, tone: mine ? 'a' : 'b' };
  });
  return { blocks, frames: [] };
}

function missingAddend(a: number, total: number): BlockPicture {
  const cells = rows(total, 10);
  const pitch = Math.min(MAX_PITCH, BLOCK_BOX.h / size(cells).rows, BLOCK_BOX.w / 10);
  const x0 = center(BLOCK_BOX.w, Math.min(10, total), pitch);
  const y0 = center(BLOCK_BOX.h, size(cells).rows, pitch);
  const blocks: Block[] = cells.map((cell, i) => ({
    ...unit(cell, pitch, x0, y0),
    tone: 'a',
    ...(i >= a ? { ghost: true } : {}),
  }));
  return { blocks, frames: [] };
}

function subOnes(a: number, b: number): BlockPicture {
  const cells = rows(a, 10);
  const pitch = Math.min(MAX_PITCH, BLOCK_BOX.h / size(cells).rows, BLOCK_BOX.w / 10);
  const x0 = center(BLOCK_BOX.w, Math.min(10, a), pitch);
  const y0 = center(BLOCK_BOX.h, size(cells).rows, pitch);
  const blocks: Block[] = cells.map((cell, i) => ({
    ...unit(cell, pitch, x0, y0),
    tone: 'a',
    ...(i >= a - b ? { taken: true } : {}),
  }));
  return { blocks, frames: [] };
}

// ---- Past 20: tens rods and ones ----

/** Places tens rods and ones in columns of ten (rods first), from a left edge. */
function tensAndOnes(
  tens: number,
  ones: number,
  pitch: number,
  x0: number,
  y0: number,
  tone: BlockTone,
): Block[] {
  const out: Block[] = [];
  for (let t = 0; t < tens; t++) {
    out.push({
      x: x0 + t * pitch,
      y: y0,
      w: pitch * (1 - GAP),
      h: 10 * pitch - pitch * GAP,
      tone,
      rod: true,
    });
  }
  for (const cell of columns(ones, 10))
    out.push({ ...unit(cell, pitch, x0 + (tens + cell.col) * pitch, y0), tone });
  return out;
}

const colsFor = (tens: number, ones: number) => tens + Math.ceil(ones / 10);

function addTens(a: number, b: number): BlockPicture {
  const [ta, oa, tb, ob] = [Math.floor(a / 10), a % 10, Math.floor(b / 10), b % 10];
  const startCols = colsFor(ta, oa) + colsFor(tb, ob);
  const pitch = Math.min(BLOCK_BOX.h / 10, BLOCK_BOX.w / (startCols + 4));
  const split = 3 * pitch;
  const sx = (BLOCK_BOX.w - (startCols * pitch + split)) / 2;
  const y0 = center(BLOCK_BOX.h, 10, pitch);
  const startA = tensAndOnes(ta, oa, pitch, sx, y0, 'a');
  const startB = tensAndOnes(tb, ob, pitch, sx + colsFor(ta, oa) * pitch + split, y0, 'b');
  // After: all the rods, then all the ones in columns of ten (a full column is a new ten).
  const endCols = ta + tb + Math.ceil((oa + ob) / 10);
  const ex = center(BLOCK_BOX.w, endCols, pitch);
  const rodsA = startA.filter((k) => k.rod);
  const rodsB = startB.filter((k) => k.rod);
  const onesA = startA.filter((k) => !k.rod);
  const onesB = startB.filter((k) => !k.rod);
  const blocks: Block[] = [];
  [...rodsA, ...rodsB].forEach((k, i) =>
    blocks.push({ ...k, x: ex + i * pitch, y: y0, from: { x: k.x, y: k.y } }),
  );
  const onesX = ex + (ta + tb) * pitch;
  columns(oa + ob, 10).forEach((cell, i) => {
    const k = i < oa ? onesA[i]! : onesB[i - oa]!;
    blocks.push({ ...k, ...unit(cell, pitch, onesX, y0), from: { x: k.x, y: k.y } });
  });
  return { blocks, frames: [] };
}

function subTens(a: number, b: number): BlockPicture {
  let [tens, ones] = [Math.floor(a / 10), a % 10];
  const [tb, ob] = [Math.floor(b / 10), b % 10];
  // Borrow up front: one rod is already ten ones, so taking away is the only motion.
  if (ones < ob) [tens, ones] = [tens - 1, ones + 10];
  const cols = colsFor(tens, ones);
  const pitch = Math.min(BLOCK_BOX.h / 10, BLOCK_BOX.w / (cols + 2));
  const x0 = center(BLOCK_BOX.w, cols, pitch);
  const y0 = center(BLOCK_BOX.h, 10, pitch);
  const placed = tensAndOnes(tens, ones, pitch, x0, y0, 'a');
  const rods = placed.filter((k) => k.rod);
  const units = placed.filter((k) => !k.rod);
  // The last rods and the last ones are taken away.
  const blocks = [
    ...rods.map((k, i) => (i >= rods.length - tb ? { ...k, taken: true } : k)),
    ...units.map((k, i) => (i >= units.length - ob ? { ...k, taken: true } : k)),
  ];
  return { blocks, frames: [] };
}

// ---- Times and sharing ----

/** The most blocks in one shared group (a fraction's whole ÷ its denominator) worth drawing. */
const MAX_GROUP = 20;

/** Space between groups, in pitches, so each group's frame stands apart. */
const GROUP_GAP = 0.4;
/** How far a group slides in from, in pitches. */
const SLIDE = 1.5;

/**
 * `a` groups of `b`: one array split into framed groups, all one color (the frames carry the
 * grouping). Groups are rows, or columns when there are more groups than blocks in each, so
 * the array stays wider than tall. Each group slides in after the one before.
 */
function times(a: number, b: number): BlockPicture {
  const asColumns = a > b;
  // Across the groups (with gaps) and along each group.
  const across = a + (a - 1) * GROUP_GAP;
  const [spanW, spanH] = asColumns ? [across, b] : [b, across];
  const pitch = Math.min(
    MAX_PITCH * 0.8,
    // Room for the frames' padding on both sides, and for the slide in.
    BLOCK_BOX.w / (spanW + 0.3 + (asColumns ? 0 : SLIDE)),
    BLOCK_BOX.h / (spanH + 0.3 + (asColumns ? SLIDE : 0)),
  );
  const x0 = (BLOCK_BOX.w - (spanW * pitch - pitch * GAP)) / 2;
  const y0 = (BLOCK_BOX.h - (spanH * pitch - pitch * GAP)) / 2;
  const stagger = Math.min(BLOCK_TIMING.stagger, BLOCK_TIMING.groups / a);
  const step = pitch * (1 + GROUP_GAP);
  const pad = pitch * 0.12;
  const blocks: Block[] = [];
  const frames: GroupFrame[] = [];
  for (let g = 0; g < a; g++) {
    const delay = g * stagger;
    const gx = asColumns ? x0 + g * step : x0;
    const gy = asColumns ? y0 : y0 + g * step;
    for (let i = 0; i < b; i++) {
      const cell = asColumns ? { col: 0, row: i } : { col: i, row: 0 };
      const end = unit(cell, pitch, gx, gy);
      // Rows slide in from the left, columns drop from above.
      const from = asColumns
        ? { x: end.x, y: end.y - SLIDE * pitch }
        : { x: end.x - SLIDE * pitch, y: end.y };
      blocks.push({ ...end, from: clampFrom(from, end), tone: 'a', enters: true, delay });
    }
    const len = b * pitch - pitch * GAP;
    const thick = pitch * (1 - GAP);
    frames.push({
      x: gx - pad,
      y: gy - pad,
      w: (asColumns ? thick : len) + 2 * pad,
      h: (asColumns ? len : thick) + 2 * pad,
      delay: delay + BLOCK_TIMING.move,
    });
  }
  return { blocks, frames };
}

/** Keeps a sliding block's start inside the box (the slide just gets shorter). */
const clampFrom = (from: { x: number; y: number }, end: { w: number; h: number }) => ({
  x: Math.min(Math.max(0, from.x), BLOCK_BOX.w - end.w),
  y: Math.min(Math.max(0, from.y), BLOCK_BOX.h - end.h),
});

/**
 * A pile of `a` dealt into `b` equal groups (rows), each group framed, all one color. Then the
 * first `lit` groups light up: how many in one group is the answer to `a ÷ b`, and in `lit`
 * groups the answer to `lit/b of a`.
 */
function share(a: number, b: number, lit = 1): BlockPicture {
  const q = a / b;
  const pileCols = a > 50 ? 20 : 10;
  const pile = rows(a, pileCols);
  const spread = 0.5;
  const pitch = Math.min(
    MAX_PITCH * 0.75,
    BLOCK_BOX.h / (b + (b - 1) * spread + 0.3), // + room for the frames' padding
    BLOCK_BOX.h / size(pile).rows,
    BLOCK_BOX.w / pileCols,
    BLOCK_BOX.w / (q + 0.3), // a group's row, with its frame
  );
  const px = center(BLOCK_BOX.w, Math.min(pileCols, a), pitch);
  const py = center(BLOCK_BOX.h, size(pile).rows, pitch);
  const gx = center(BLOCK_BOX.w, q, pitch);
  const gy = center(BLOCK_BOX.h, b + (b - 1) * spread, pitch);
  const rowY = (r: number) => gy + r * pitch * (1 + spread);
  // Dealt out like cards: block i goes to group i mod b.
  const blocks: Block[] = pile.map((cell, i) => {
    const group = i % b;
    const slot = Math.floor(i / b);
    const end = unit({ col: slot, row: 0 }, pitch, gx, rowY(group));
    const from = unit(cell, pitch, px, py);
    return {
      ...end,
      from: { x: from.x, y: from.y },
      tone: 'b',
      ...(group < lit ? { lit: true } : {}),
    };
  });
  const pad = pitch * 0.12;
  const frames = Array.from({ length: b }, (_, r) => ({
    x: gx - pad,
    y: rowY(r) - pad,
    w: q * pitch - pitch * GAP + 2 * pad,
    h: pitch * (1 - GAP) + 2 * pad,
    ...(r < lit ? { lit: true } : {}),
  }));
  return { blocks, frames };
}
