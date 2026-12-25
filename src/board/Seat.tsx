import type { ReactNode } from 'react';
import type { BoardKit } from './kit';
import type { Piece } from './rules';

/** One side's card: who it is, what they've taken, and a glow when it's their turn. */
export function Seat<P>({
  kit,
  who,
  name,
  taken,
  say,
}: {
  kit: BoardKit<P>;
  /** A picture of the player. */
  who: ReactNode;
  name: string;
  taken: readonly Piece[];
  /** Said on their turn; null when it isn't. */
  say: string | null;
}) {
  return (
    <div className={say !== null ? 'bg-seat bg-seat--on' : 'bg-seat'}>
      <div className="bg-seat__who">
        {who}
        <span className={name.length > 7 ? 'bg-seat__name bg-seat__name--long' : 'bg-seat__name'}>
          {name}
        </span>
      </div>
      <div className="bg-seat__taken">
        {taken.map((p, i) => (
          <span key={i}>
            <kit.Piece piece={p} size={34} />
          </span>
        ))}
      </div>
      <div className="bg-seat__turn">{say}</div>
    </div>
  );
}
