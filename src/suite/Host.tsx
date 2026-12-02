import { Pet } from '../art/hero/gear/pets';
import { getItem } from '../content/shop';

/**
 * The menu's raccoon host. A stand-in drawn from the shop's raccoon pet until Rodney's own art
 * (shared with Crunchy Numbers, in `src/art/rodney/`) lands.
 */
export function Host({ size }: { size: number }) {
  const item = getItem('raccoon');
  if (!item || item.slot !== 'pet') return null;
  return (
    <svg width={size} height={size} viewBox="66 112 60 60" aria-hidden className="host">
      <Pet item={item} />
    </svg>
  );
}
