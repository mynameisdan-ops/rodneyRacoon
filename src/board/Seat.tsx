import type { ReactNode } from 'react';
import { avatarForProfile } from '../art/hero/avatar';
import { Hero } from '../art/hero/Hero';
import { Rodney } from '../art/rodney/Rodney';
import type { PlayerView } from '../suite/contract';
import type { TableLook } from './kit';
import type { Side } from './rules';
import type { Foe } from './save';

/** One side's card: who it is, how they're doing (`children`), and a glow on their turn. */
export function Seat({
  look,
  player,
  foe,
  side,
  on,
  children,
}: {
  look: TableLook;
  player: PlayerView;
  foe: Foe;
  side: Side;
  /** It's their turn. */
  on: boolean;
  children?: ReactNode;
}) {
  const isRodney = foe !== null && side !== foe.side;
  const name = !foe ? look.sides[side] : isRodney ? 'Rodney' : player.name;
  return (
    <div className={on ? 'bg-seat bg-seat--on' : 'bg-seat'}>
      <div className="bg-seat__who">
        {!foe ? (
          <look.Piece piece={{ side, kind: look.crest }} size={84} />
        ) : isRodney ? (
          <Rodney size={88} />
        ) : (
          <Hero avatar={avatarForProfile(player)} pose="idle" size={106} pet={false} />
        )}
        <span className={name.length > 7 ? 'bg-seat__name bg-seat__name--long' : 'bg-seat__name'}>
          {name}
        </span>
      </div>
      {children}
      <div className="bg-seat__turn">{on && (isRodney ? 'Hmm…' : 'Your turn!')}</div>
    </div>
  );
}
