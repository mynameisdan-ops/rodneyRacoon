import type { Look } from '../content/avatar';
import type { ComponentType } from 'react';
import type { Gear } from '../content/shop';

/**
 * The contract every game in the suite follows. The shell (main menu, players, coins, shop,
 * sound volumes, parent settings, saves) only knows a game through its `GameDefinition`, and a
 * running game only knows the shell through `GameProps`. Games never import each other.
 *
 * Shared pieces a game may import directly: `src/ui/` (Stage, NumberPad, Stars, icons),
 * `src/audio/engine.ts` (`playSfx`, `setMusic`, `playSting`; the shell applies the device's
 * volumes and mute), `src/art/hero/` (`<Hero>` and gear), `src/art/style.ts`, `src/game/rng.ts`.
 *
 * Keep this file stable: a change here touches every game.
 */

/** A game's id: kebab-case, also its folder name under `src/games/`. Never renamed. */
export type GameId = string;

/** What a game may know about the player. Read only. */
export interface PlayerView {
  id: string;
  name: string;
  /** The player's color (the hero's tunic; a game's own creature can wear it too). */
  color: string;
  /** Set by the parent, 5 to 10 (10 means 10 and over); null when not set. */
  age: number | null;
  /** What the hero wears, from the shared shop. */
  gear: Gear;
  /** The hero's look (M8): skin, hair, eyes and the rest, drawn from parts. */
  look: Look;
  /** The shared wallet. */
  coins: number;
}

/**
 * A math family both games can report: the four operations plus rule families. Keys are
 * free strings so a game can add one; the parent's Math tab labels the known ones.
 */
export type FactFamily =
  'add' | 'sub' | 'mul' | 'div' | 'multiples' | 'factors' | 'primes' | 'even-odd' | (string & {});

/** One answer a child gave, for the shared math stats the parent sees. */
export interface FactAnswer {
  family: FactFamily;
  /** The fact itself, if it has one, written the way a parent reads it: "7×8", "multiple of 3: 24". */
  fact?: string;
  right: boolean;
  /** Right on the first try. */
  firstTry: boolean;
  /** Time taken, ms (0 if the game doesn't time single answers). */
  ms: number;
}

/** What the shell hands a running game. */
export interface GameProps<S> {
  player: PlayerView;
  /** This player's save for this game. */
  save: S;
  /** Replaces this player's save for this game; the shell writes it to IndexedDB. */
  update(next: S | ((prev: S) => S)): void;
  /**
   * Adds coins to the shared wallet. The shell scales them by the game's coin rate
   * (`CONFIG.suite.coinRate`) and returns what was actually added, for the results screen.
   */
  earn(coins: number): number;
  /** Feeds the shared math stats (the parent's Math tab). */
  logFacts(answers: readonly FactAnswer[]): void;
  /** True when progress could not be saved (storage full or blocked): show a small notice. */
  saveFailed: boolean;
  /** The device's mute, for a speaker button on the game's top screen. */
  muted: boolean;
  setMuted(muted: boolean): void;
  /** Back to the main menu. Call it from the game's top screen only, never mid-page. */
  exit(): void;
}

/** A game's badge on its menu tile. */
export interface GameSummary {
  stars: number;
  maxStars: number;
}

export interface GameDefinition<S> {
  id: GameId;
  /** Short, shown under the tile. */
  title: string;
  /** Ages the game suits, shown as a hint on the tile (never a lock). */
  ages: readonly [number, number];
  /** The tile's art, drawn in SVG to fill `size` × `size` design units. */
  Tile: ComponentType<{ size: number }>;
  /** Loads the game (its own JS chunk). The component fills the 1280×800 stage. */
  load(): Promise<{ default: ComponentType<GameProps<S>> }>;
  save: {
    /** Bump when `S` changes, and teach `migrate` the old shape. */
    version: number;
    /** A new player's save. */
    empty(player: PlayerView): S;
    /**
     * Turns whatever was stored (written at `fromVersion`, possibly damaged) into a valid `S`.
     * Throw nothing: drop what can't be read.
     */
    migrate(raw: unknown, fromVersion: number, player: PlayerView): S;
  };
  summary(save: S): GameSummary;
  /** "Start over" for this game: progress goes, settings stay. */
  reset(save: S, player: PlayerView): S;
  /** The parent's settings for this game, a tab in Settings. */
  Settings?: ComponentType<{ player: PlayerView; save: S; update(next: S): void }>;
  /** The parent's progress view for this game, a tab in Settings. */
  Progress?: ComponentType<{ player: PlayerView; save: S }>;
}

/** Ties a definition's save type together; use it to export a game. */
export function defineGame<S>(def: GameDefinition<S>): GameDefinition<S> {
  return def;
}
