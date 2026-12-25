import type { ComponentType } from 'react';
import type { SongId } from '../content/music';
import type { BoardRules, Piece } from './rules';

/** Everything the shared screens need to know about one board game. */
export interface BoardKit<P> {
  rules: BoardRules<P>;
  title: string;
  /** Styles the board: `bg--<theme>` in `board.css`. */
  theme: 'chess' | 'checkers';
  song: SongId;
  /** What the two sides are called; the first one starts. */
  sides: readonly [string, string];
  /** A piece drawn to fill `size` × `size`. */
  Piece: ComponentType<{ piece: Piece; size: number }>;
  /** The piece kind that stands for a side on cards and buttons. */
  crest: string;
  /** What to say when a game ends, by `Outcome.reason` ("Checkmate!"). */
  endings: Record<string, string>;
  /** Shown while `danger` is on ("Check!"). */
  dangerText?: string;
  /** Said when a jump must be taken; the pieces that can are lit. */
  mustTakeText?: string;
}
