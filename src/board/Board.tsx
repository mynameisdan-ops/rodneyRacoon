import { useRef, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import type { BoardKit } from './kit';
import type { Placed } from './match';
import { fileOf, isDark, rankOf, squareName } from './rules';

/** A square's side in design units (over the 72px touch minimum). */
export const SQUARE = 88;

interface Props<P> {
  kit: BoardKit<P>;
  pieces: readonly Placed[];
  /** The second side sits at the bottom. */
  flipped: boolean;
  /** Squares of the last move. */
  trail: readonly number[];
  selected: number | null;
  targets: ReadonlySet<number>;
  /** Pieces to light because one of them must move. */
  movers: ReadonlySet<number>;
  danger: number | null;
  /** A piece that was tapped but can't move; `n` counts up so it shakes again. */
  shake: { sq: number; n: number } | null;
  /** A square was pressed. */
  onPress(sq: number): void;
  /** The press was let go over a square (another one after a drag). */
  onRelease(from: number, to: number): void;
}

/** The board: a button per square, and the pieces above them, sliding as they move. */
export function Board<P>({
  kit,
  pieces,
  flipped,
  trail,
  selected,
  targets,
  movers,
  danger,
  shake,
  onPress,
  onRelease,
}: Props<P>) {
  const root = useRef<HTMLDivElement>(null);
  const pressed = useRef<number | null>(null);
  const { Piece } = kit;

  const place = (sq: number): CSSProperties => {
    const col = flipped ? 7 - fileOf(sq) : fileOf(sq);
    const row = flipped ? rankOf(sq) : 7 - rankOf(sq);
    return { transform: `translate(${col * SQUARE}px, ${row * SQUARE}px)` };
  };
  const pieceOn = new Map(pieces.map((p) => [p.sq, p]));

  const squareAt = (e: PointerEvent): number | null => {
    const el = document
      .elementFromPoint(e.clientX, e.clientY)
      ?.closest<HTMLElement>('[data-square]');
    return el && root.current?.contains(el) ? Number(el.dataset.square) : null;
  };

  const onKeyDown = (e: KeyboardEvent) => {
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: 8, ArrowDown: -8 }[e.key];
    const at = (e.target as HTMLElement).dataset.square;
    if (step === undefined || at === undefined) return;
    e.preventDefault();
    const sq = Number(at);
    const to = sq + (flipped ? -step : step);
    const sameLine = Math.abs(step) === 8 || rankOf(to) === rankOf(sq);
    if (to >= 0 && to < 64 && sameLine)
      root.current?.querySelector<HTMLElement>(`[data-square="${to}"]`)?.focus();
  };

  // In reading order, so Tab goes left to right and down.
  const squares = Array.from({ length: 64 }, (_, i) => {
    const row = i >> 3;
    const col = i & 7;
    return (flipped ? row : 7 - row) * 8 + (flipped ? 7 - col : col);
  });

  return (
    <div
      ref={root}
      className="bg-board"
      onKeyDown={onKeyDown}
      onPointerUp={(e) => {
        const from = pressed.current;
        pressed.current = null;
        const to = squareAt(e);
        if (from !== null && to !== null) onRelease(from, to);
      }}
      onPointerCancel={() => (pressed.current = null)}
    >
      {squares.map((sq) => {
        const piece = pieceOn.get(sq);
        const cls = ['bg-square', isDark(sq) && 'bg-square--dark'];
        if (trail.includes(sq)) cls.push('bg-square--trail');
        if (sq === selected) cls.push('bg-square--selected');
        if (movers.has(sq)) cls.push('bg-square--mover');
        if (sq === danger) cls.push('bg-square--danger');
        if (targets.has(sq)) cls.push(piece ? 'bg-square--take' : 'bg-square--target');
        return (
          <button
            key={sq}
            type="button"
            className={cls.filter(Boolean).join(' ')}
            data-square={sq}
            data-sound="off"
            aria-label={
              squareName(sq) +
              (piece ? `, ${kit.sides[piece.side]} ${piece.kind}` : '') +
              (targets.has(sq) ? ', can move here' : '')
            }
            onPointerDown={(e) => {
              if (e.button !== 0) return;
              pressed.current = sq;
              onPress(sq);
            }}
            onClick={(e) => {
              // Only the keyboard's Enter and Space: a touch or mouse was handled as it landed.
              if (e.detail !== 0) return;
              onPress(sq);
              onRelease(sq, sq);
            }}
          />
        );
      })}
      {[...pieces]
        .sort((a, b) => a.id - b.id)
        .map((p) => (
          <div
            key={p.id}
            className={
              p.sq === selected || trail.at(-1) === p.sq ? 'bg-piece bg-piece--top' : 'bg-piece'
            }
            style={place(p.sq)}
          >
            <div
              key={shake?.sq === p.sq ? shake.n : 'still'}
              className={
                shake?.sq === p.sq
                  ? 'bg-piece__art bg-piece__art--shake'
                  : p.sq === selected
                    ? 'bg-piece__art bg-piece__art--up'
                    : 'bg-piece__art'
              }
            >
              <Piece piece={p} size={SQUARE} />
            </div>
          </div>
        ))}
    </div>
  );
}
