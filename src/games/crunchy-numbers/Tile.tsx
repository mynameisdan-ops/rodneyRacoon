import { Rodney } from '../../art/rodney/Rodney';
import './ui/crunchy.css';

/** The menu tile: Rodney munching on a night picnic blanket. */
export function CrunchyTile({ size }: { size: number }) {
  return (
    <div className="cn-tile" style={{ width: size, height: size }}>
      <Rodney pose="chew" size={size * 0.8} shadow={false} />
    </div>
  );
}
