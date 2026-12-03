import { askToLeave } from './leaveMenu';

/**
 * The in-game menu button: opens the shell's "Back to the main menu?" card. A game styles it
 * with its own small-button class; it draws three bars so it never reads as a game's own ⌂.
 */
export function MenuButton({ className = 'icon-button' }: { className?: string }) {
  return (
    <button type="button" className={className} aria-label="Menu" onClick={askToLeave}>
      <svg width={40} height={40} viewBox="0 0 40 40" aria-hidden>
        {[10, 20, 30].map((y) => (
          <line
            key={y}
            x1={8}
            x2={32}
            y1={y}
            y2={y}
            stroke="currentColor"
            strokeWidth={5}
            strokeLinecap="round"
          />
        ))}
      </svg>
    </button>
  );
}
