/**
 * Pieces for the parent's Settings screen that every game's own Settings and Progress tabs use,
 * so they all look alike (styles in `screens/SettingsScreen.css`).
 */

/** A row of big radio buttons with a label in front. */
export function Choices<T extends string | number | boolean | null>({
  label,
  value,
  options,
  onPick,
}: {
  label: string;
  value: T;
  options: { value: T; text: string }[];
  onPick: (value: T) => void;
}) {
  return (
    <div className="settings__row">
      <div className="settings__label">{label}</div>
      <div className="settings__choices" role="radiogroup" aria-label={label}>
        {options.map((o) => (
          <button
            key={String(o.value)}
            type="button"
            role="radio"
            aria-checked={value === o.value}
            className={value === o.value ? 'choice choice--on' : 'choice'}
            onClick={() => onPick(o.value)}
          >
            {o.text}
          </button>
        ))}
      </div>
    </div>
  );
}

/** A big number with a label under it, for a progress summary row. */
export function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="progress__stat">
      <div className="progress__value">{value}</div>
      <div className="progress__label">{label}</div>
    </div>
  );
}
