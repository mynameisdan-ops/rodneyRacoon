import { useState } from 'react';
import { playSfx } from '../../../audio/engine';
import { useMusic } from '../../../audio/hooks';
import type { Level } from '../../../board/config';
import type { TableLook } from '../../../board/kit';
import { gameCoins } from '../../../board/save';
import { TitleScreen } from '../../../board/TitleScreen';
import { createRng, randomSeed } from '../../../game/rng';
import type { GameProps } from '../../../suite/contract';
import { CrestTile, MahjongTile } from '../art/MahjongTile';
import { getLayout, LAYOUTS, type Layout } from '../logic/layouts';
import { cleared, newPile, soloCoins, type Pile } from '../logic/pile';
import { afterPile, fromSaved, winnerOf, type MahjongSave, type Mode } from '../logic/progress';
import { LayoutPicker } from './LayoutPicker';
import { PileScreen } from './PileScreen';
import '../../../board/board.css';
import './mahjong.css';

/** Dev-only (`#demo/mahjong/...`): a layout alone, or in turns; `seed` fixes the deal. */
export interface MahjongDevStart {
  layout?: string;
  level?: Level | 'friend';
  seed: number;
}

const look: TableLook = {
  title: 'Mahjong',
  theme: 'mahjong',
  song: 'board',
  sides: ['Red', 'Green'],
  Piece: CrestTile,
  crest: 'tile',
  endings: {},
};

type Screen =
  { name: 'title' } | { name: 'boards' } | { name: 'pile'; n: number; start: Pile; mode: Mode };

function devScreen({ layout, level, seed }: MahjongDevStart): Screen {
  const l = layout ? getLayout(layout) : level ? getLayout('castle') : undefined;
  if (!l) return { name: 'boards' };
  const mode: Mode = !level ? 'solo' : { foe: level === 'friend' ? null : { level, side: 0 } };
  return { name: 'pile', n: 0, start: newPile(l, createRng(seed)), mode };
}

/** Mahjong's root: the start screen, the boards to pick from, and a pile being cleared. */
export default function MahjongGame({
  devStart,
  ...props
}: GameProps<MahjongSave> & { devStart?: MahjongDevStart }) {
  const { player, save, update, earn, muted, setMuted } = props;
  const [screen, setScreen] = useState<Screen>(() =>
    devStart ? devScreen(devStart) : { name: 'title' },
  );
  useMusic(look.song, screen.name === 'pile' ? 'quiet' : 'groove');

  const open = (start: Pile, mode: Mode) => {
    playSfx('go');
    setScreen((s) => ({ name: 'pile', n: s.name === 'pile' ? s.n + 1 : 0, start, mode }));
  };
  const deal = (layout: Layout, mode: Mode) => open(newPile(layout, createRng(randomSeed())), mode);
  /** In turns, on one of the middling boards. */
  const versus = (mode: Mode) => {
    const boards = LAYOUTS.filter((l) => l.versus);
    deal(createRng(randomSeed()).pick(boards), mode);
  };

  if (screen.name === 'title')
    return (
      <TitleScreen
        {...props}
        look={look}
        solo={{
          name: '1 player',
          art: (
            <>
              <MahjongTile face={34} width={110} />
              <MahjongTile face={34} width={110} />
            </>
          ),
          onPick: () => setScreen({ name: 'boards' }),
        }}
        onContinue={save.current && (() => open(fromSaved(save.current!), save.current!.mode))}
        onPlay={(foe) => versus({ foe })}
      />
    );
  if (screen.name === 'boards')
    return (
      <LayoutPicker
        save={save}
        onPick={(layout) => deal(layout, 'solo')}
        onBack={() => setScreen({ name: 'title' })}
      />
    );
  const { mode, start } = screen;
  return (
    <PileScreen
      key={screen.n}
      look={look}
      player={player}
      mode={mode}
      start={start}
      muted={muted}
      setMuted={setMuted}
      onChange={(p) => {
        update((s) => afterPile(s, p, mode));
        if (!cleared(p)) return 0;
        if (mode === 'solo') return earn(soloCoins(p));
        // Rodney's games always start with the player, so half the pairs are theirs.
        return earn(gameCoins(mode.foe, winnerOf(p), Math.ceil(p.taken.length / 2)));
      }}
      onAgain={() => (mode === 'solo' ? deal(start.layout, mode) : versus(mode))}
      onHome={() => setScreen(mode === 'solo' ? { name: 'boards' } : { name: 'title' })}
    />
  );
}
