import { SuspectArt } from './art/Cast';
import { getSuspect, MAGPIE_ID } from './content/gang';
import './ui/magpie.css';

/** The menu tile: Countess Magpie with her bag of loot, on a sky-blue map. */
export function MagpieTile({ size }: { size: number }) {
  return (
    <div className="mm-tile" style={{ width: size, height: size }}>
      <SuspectArt suspect={getSuspect(MAGPIE_ID)} size={size * 0.9} pose="laugh" />
    </div>
  );
}
