import type { ComponentType } from 'react';
import type { SongId } from '../content/music';
import type { Brain } from './brain';
import type { BoardRules, Piece } from './rules';

/** What the start screen, the seats and the end card need to know about a two-sided game. */
export interface TableLook {
  title: string;
  /** Colors the board and the table: `bg--<theme>` in `board.css`. */
  theme: 'chess' | 'checkers' | 'backgammon' | 'mahjong';
  song: SongId;
  /** What the two sides are called. */
  sides: readonly [string, string];
  /** A piece drawn to fill `size` × `size`. */
  Piece: ComponentType<{ piece: Piece; size: number }>;
  /** The piece kind that stands for a side on cards and buttons. */
  crest: string;
  /** What to say when a game ends, by `Outcome.reason` ("Checkmate!"). */
  endings: Record<string, string>;
}

/** Everything the shared screens need to know about a game on the 8×8 board. */
export interface BoardKit<P> extends TableLook {
  rules: BoardRules<P>;
  /** How the computer plays it, and a worker that thinks with it (`serveBrain`). */
  brain: Brain<P>;
  makeWorker(): Worker;
  /** Shown while `danger` is on ("Check!"). */
  dangerText?: string;
  /** Said when a jump must be taken; the pieces that can are lit. */
  mustTakeText?: string;
}
