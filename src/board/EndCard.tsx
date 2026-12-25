import { avatarForProfile } from '../art/hero/avatar';
import { Hero } from '../art/hero/Hero';
import { Rodney } from '../art/rodney/Rodney';
import type { PlayerView } from '../suite/contract';
import { Coin } from '../ui/icons';
import type { BoardKit } from './kit';
import type { Outcome } from './rules';
import type { Foe } from './save';

interface Props<P> {
  kit: BoardKit<P>;
  player: PlayerView;
  foe: Foe;
  outcome: Outcome;
  coins: number;
  onLook(): void;
  onAgain(): void;
}

/** The end of a game: who won, always a "good game", and another go. */
export function EndCard<P>({ kit, player, foe, outcome, coins, onLook, onAgain }: Props<P>) {
  const { winner } = outcome;
  const iWon = foe !== null && winner === foe.side;
  const who =
    winner === null
      ? 'It’s a tie! Good game!'
      : foe === null
        ? `${kit.sides[winner]} wins!`
        : iWon
          ? 'You win!'
          : 'Good game! Rodney got this one.';
  return (
    <div className="bg-end">
      <div className="bg-end__card" role="dialog" aria-label="The end">
        <h2 className="bg-end__title">{kit.endings[outcome.reason]}</h2>
        <div className="bg-end__cast">
          {foe ? (
            <>
              <Hero avatar={avatarForProfile(player)} pose={iWon ? 'cheer' : 'idle'} size={190} />
              <Rodney pose={iWon ? 'wave' : 'cheer'} size={170} />
            </>
          ) : (
            (winner === null ? ([0, 1] as const) : [winner]).map((side) => (
              <kit.Piece key={side} piece={{ side, kind: kit.crest }} size={180} />
            ))
          )}
        </div>
        <p className="bg-end__who">
          {who}
          {coins > 0 && (
            <span className="bg-end__coins">
              <Coin size={44} /> +{coins}
            </span>
          )}
        </p>
        <div className="bg-end__buttons">
          <button type="button" className="big-button big-button--quiet" onClick={onLook}>
            See the board
          </button>
          <button type="button" className="big-button" onClick={onAgain} autoFocus>
            Play again ▶
          </button>
        </div>
      </div>
    </div>
  );
}
