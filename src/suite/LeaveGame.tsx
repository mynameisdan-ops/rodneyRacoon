import { useCallback, useEffect, useRef, useState } from 'react';
import { onAskToLeave, setShellPaused } from '../ui/leaveMenu';
import { LeaveGameCard } from './LeaveGameCard';

/** Marks the history entry pushed while a game runs, so the back gesture lands on it. */
const GAME_ENTRY = 'suite-game';

const isGameEntry = (state: unknown) =>
  typeof state === 'object' &&
  state !== null &&
  (state as { suite?: unknown }).suite === GAME_ENTRY;

/**
 * The shell's way back to the main menu from anywhere inside a game: a game's menu button
 * (`<MenuButton>`, src/ui), the Android back gesture, the browser's back button or Esc opens a
 * "Back to the main menu?" card, and games pause their clocks while it is up. While a game runs there is one extra history entry, so the back gesture
 * asks instead of closing the installed app.
 *
 * Returns the card (or null) and `leave`, which the host also hands the game as `exit`.
 */
export function useLeaveGame(onExit: () => void) {
  const [asking, setAsking] = useState(false);
  const left = useRef(false);

  useEffect(() => {
    if (!isGameEntry(history.state)) history.pushState({ suite: GAME_ENTRY }, '');
    const onPopState = () => {
      if (left.current) return;
      // The back gesture used up our entry: put it back so the next one asks again.
      history.pushState({ suite: GAME_ENTRY }, '');
      setAsking(true);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const leave = useCallback(() => {
    if (left.current) return;
    left.current = true;
    // Drop our history entry so the menu's own back gesture behaves as before.
    if (isGameEntry(history.state)) history.back();
    onExit();
  }, [onExit]);

  // A game's menu button asks too; while the card is up, games pause their clocks.
  useEffect(() => onAskToLeave(() => setAsking(true)), []);
  useEffect(() => {
    setShellPaused(asking);
  }, [asking]);
  useEffect(() => () => setShellPaused(false), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (asking) {
        // The card is modal: keys never reach the game under it (Enter, Space and Tab still
        // work the card's buttons).
        if (e.key === 'Escape') setAsking(false);
        if (e.key !== 'Enter' && e.key !== ' ' && e.key !== 'Tab') e.preventDefault();
        e.stopImmediatePropagation();
        return;
      }
      if (e.key === 'Escape' && !e.repeat) {
        e.preventDefault();
        e.stopImmediatePropagation();
        setAsking(true);
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [asking]);

  const card = asking ? <LeaveGameCard onStay={() => setAsking(false)} onLeave={leave} /> : null;
  return { card, leave };
}
