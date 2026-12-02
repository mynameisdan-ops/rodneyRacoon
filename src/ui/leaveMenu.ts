/**
 * The link between a game and the shell's "Back to the main menu?" card
 * (src/suite/LeaveGame.tsx), with no props to thread through a game's screens:
 *
 * - `askToLeave()` opens the card (what `<MenuButton>` calls); safe on any screen, mid-page too.
 * - While the card is up the shell is paused: a game's clock checks `shellPaused()` next to
 *   `document.hidden`, or listens with `onShellPause`.
 */
const ASK = 'suite:ask-to-leave';
const PAUSE = 'suite:pause';
let paused = false;

export function askToLeave(): void {
  window.dispatchEvent(new Event(ASK));
}

export function onAskToLeave(fn: () => void): () => void {
  window.addEventListener(ASK, fn);
  return () => window.removeEventListener(ASK, fn);
}

export const shellPaused = (): boolean => paused;

export function setShellPaused(next: boolean): void {
  if (paused === next) return;
  paused = next;
  window.dispatchEvent(new Event(PAUSE));
}

/** Calls `fn` with the new state each time the shell pauses or resumes. */
export function onShellPause(fn: (paused: boolean) => void): () => void {
  const listener = () => fn(paused);
  window.addEventListener(PAUSE, listener);
  return () => window.removeEventListener(PAUSE, listener);
}
