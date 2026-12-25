import { useMemo, useState } from 'react';
import { playSfx } from '../audio/engine';
import { useMusic } from '../audio/hooks';
import type { GameProps } from '../suite/contract';
import type { BoardKit } from './kit';
import { newMatch, replay, type Match } from './match';
import { PlayScreen } from './PlayScreen';
import type { BoardSave } from './save';
import { TitleScreen } from './TitleScreen';
import './board.css';

/** Dev-only (`#demo/chess/...`): open a game after these moves. */
export interface BoardDevStart {
  moves: string[];
}

interface Props<P> extends GameProps<BoardSave> {
  kit: BoardKit<P>;
  devStart?: BoardDevStart;
}

/** A whole board game: the start screen and the board. Chess and checkers are each a `kit`. */
export function BoardGame<P>({
  kit,
  save,
  update,
  muted,
  setMuted,
  saveFailed,
  exit,
  devStart,
}: Props<P>) {
  const [game, setGame] = useState<{ n: number; start: Match<P> } | null>(() =>
    devStart ? { n: 0, start: replay(kit.rules, devStart.moves) ?? newMatch(kit.rules) } : null,
  );
  useMusic(kit.song, game ? 'quiet' : 'groove');
  const { current } = save;
  // A saved game these rules can't follow (a damaged save) isn't offered.
  const saved = useMemo(
    () => (current && !game ? replay(kit.rules, current.moves) : null),
    [current, game, kit],
  );

  const begin = (start: Match<P>) => {
    playSfx('go');
    setGame({ n: (game?.n ?? 0) + 1, start });
  };

  const changed = (match: Match<P>) =>
    update((s) =>
      match.outcome
        ? { ...s, friendGames: s.friendGames + 1, current: null }
        : { ...s, current: { moves: [...match.moves] } },
    );

  if (!game)
    return (
      <TitleScreen
        kit={kit}
        canContinue={saved !== null}
        muted={muted}
        saveFailed={saveFailed}
        setMuted={setMuted}
        onContinue={() => saved && begin(saved)}
        onFriend={() => begin(newMatch(kit.rules))}
        exit={exit}
      />
    );
  return (
    <PlayScreen
      key={game.n}
      kit={kit}
      start={game.start}
      muted={muted}
      setMuted={setMuted}
      onChange={changed}
      onAgain={() => begin(newMatch(kit.rules))}
      onHome={() => setGame(null)}
    />
  );
}
