import { useMemo, useState } from 'react';
import { playSfx } from '../../../audio/engine';
import { useMusic } from '../../../audio/hooks';
import type { BoardDevStart } from '../../../board/BoardGame';
import type { TableLook } from '../../../board/kit';
import { afterMove, gameCoins, type BoardSave, type Foe } from '../../../board/save';
import { TitleScreen } from '../../../board/TitleScreen';
import type { GameProps } from '../../../suite/contract';
import { BackgammonPiece } from '../art/Pieces';
import { newTable, replayLog, type Table } from '../logic/table';
import { TableScreen } from './TableScreen';
import '../../../board/board.css';
import './backgammon.css';

const look: TableLook = {
  title: 'Backgammon',
  theme: 'backgammon',
  song: 'board',
  sides: ['Orange', 'Blue'],
  Piece: BackgammonPiece,
  crest: 'man',
  endings: { home: 'All home!', gammon: 'Gammon!' },
};

/** Backgammon's root: the start screen and the table. */
export default function BackgammonGame({
  devStart,
  ...props
}: GameProps<BoardSave> & { devStart?: BoardDevStart }) {
  const { player, save, update, earn, muted, setMuted } = props;
  const [game, setGame] = useState<{ n: number; start: Table; foe: Foe } | null>(() =>
    devStart
      ? {
          n: 0,
          start: replayLog(devStart.moves) ?? newTable(),
          foe: devStart.level ? { level: devStart.level, side: 0 } : null,
        }
      : null,
  );
  useMusic(look.song, game ? 'quiet' : 'groove');
  const { current } = save;
  const saved = useMemo(
    () => (current && !game ? replayLog(current.moves) : null),
    [current, game],
  );
  const begin = (start: Table, foe: Foe) => {
    playSfx('go');
    setGame({ n: (game?.n ?? 0) + 1, start, foe });
  };

  if (!game)
    return (
      <TitleScreen
        {...props}
        look={look}
        sideNotes={['stars', 'rings']}
        onContinue={saved && (() => begin(saved, current!.foe))}
        onPlay={(foe) => {
          if (foe) update((s) => ({ ...s, side: foe.side }));
          begin(newTable(), foe);
        }}
      />
    );
  const { foe } = game;
  return (
    <TableScreen
      key={game.n}
      look={look}
      player={player}
      foe={foe}
      start={game.start}
      muted={muted}
      setMuted={setMuted}
      onChange={(t) => {
        update((s) => afterMove(s, foe, { moves: t.log, outcome: t.outcome }));
        return t.outcome ? earn(gameCoins(foe, t.outcome.winner, foe ? t.turns[foe.side] : 0)) : 0;
      }}
      onAgain={() => begin(newTable(), foe)}
      onHome={() => setGame(null)}
    />
  );
}
