import { useMemo, useState } from 'react';
import { playSfx } from '../audio/engine';
import { useMusic } from '../audio/hooks';
import type { GameProps } from '../suite/contract';
import type { Level } from './config';
import type { BoardKit } from './kit';
import { newMatch, replay, type Match } from './match';
import { PlayScreen } from './PlayScreen';
import { afterMove, gameCoins, type BoardSave, type Foe } from './save';
import { TitleScreen } from './TitleScreen';
import './board.css';

/** Dev-only (`#demo/chess/...`): open a game after these moves, against Rodney if `level` is set. */
export interface BoardDevStart {
  moves: string[];
  level?: Level;
}

interface Props<P> extends GameProps<BoardSave> {
  kit: BoardKit<P>;
  devStart?: BoardDevStart;
}

interface Game<P> {
  /** Counts up, so each game starts fresh. */
  n: number;
  start: Match<P>;
  foe: Foe;
}

/** A whole board game: the start screen and the board. Chess and checkers are each a `kit`. */
export function BoardGame<P>({ kit, devStart, ...props }: Props<P>) {
  const { player, save, update, earn, muted, setMuted } = props;
  const [game, setGame] = useState<Game<P> | null>(() => {
    if (!devStart) return null;
    const { moves, level } = devStart;
    return {
      n: 0,
      start: replay(kit.rules, moves) ?? newMatch(kit.rules),
      foe: level ? { level, side: 0 } : null,
    };
  });
  useMusic(kit.song, game ? 'quiet' : 'groove');
  const { current } = save;
  // A saved game these rules can't follow (a damaged save) isn't offered.
  const saved = useMemo(
    () => (current && !game ? replay(kit.rules, current.moves) : null),
    [current, game, kit],
  );

  const begin = (start: Match<P>, foe: Foe) => {
    playSfx('go');
    setGame({ n: (game?.n ?? 0) + 1, start, foe });
  };

  if (!game)
    return (
      <TitleScreen
        {...props}
        look={kit}
        sideNotes={['goes first', 'goes second']}
        onContinue={saved && (() => begin(saved, current!.foe))}
        onPlay={(foe) => {
          if (foe) update((s) => ({ ...s, side: foe.side }));
          begin(newMatch(kit.rules), foe);
        }}
      />
    );
  const { foe } = game;
  return (
    <PlayScreen
      key={game.n}
      kit={kit}
      player={player}
      foe={foe}
      start={game.start}
      muted={muted}
      setMuted={setMuted}
      onChange={(match) => {
        update((s) => afterMove(s, foe, match));
        const mine = match.moves.filter((_, i) => i % 2 === foe?.side).length;
        return match.outcome ? earn(gameCoins(foe, match.outcome.winner, mine)) : 0;
      }}
      onAgain={() => begin(newMatch(kit.rules), foe)}
      onHome={() => setGame(null)}
    />
  );
}
