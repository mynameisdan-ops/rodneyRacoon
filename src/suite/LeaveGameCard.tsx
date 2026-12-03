import { useEffect, useRef } from 'react';
import { HomeIcon } from '../ui/icons';

/** The card `useLeaveGame` shows (LeaveGame.tsx). */
export function LeaveGameCard({ onStay, onLeave }: { onStay(): void; onLeave(): void }) {
  const stayRef = useRef<HTMLButtonElement>(null);
  useEffect(() => stayRef.current?.focus(), []);
  return (
    <div className="leave-game" role="dialog" aria-modal="true" aria-labelledby="leave-game-title">
      <div className="leave-game__card">
        <HomeIcon size={96} />
        <div id="leave-game-title" className="leave-game__title">
          Back to the main menu?
        </div>
        <div className="leave-game__buttons">
          <button
            ref={stayRef}
            type="button"
            className="big-button big-button--quiet"
            onClick={onStay}
          >
            Keep playing
          </button>
          <button type="button" className="big-button" onClick={onLeave}>
            Main menu
          </button>
        </div>
      </div>
    </div>
  );
}
