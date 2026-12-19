import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ComponentType,
  type LazyExoticComponent,
} from 'react';
import { installAudio, setAudioSettings } from './audio/engine';
import { ProfileEditor } from './screens/ProfileEditor';
import { ProfileSelect } from './screens/ProfileSelect';
import { SettingsScreen } from './screens/SettingsScreen';
import { ShopScreen } from './screens/ShopScreen';
import { playerView, type Player } from './state/schema';
import { useActivePlayer, useSuite } from './state/store';
import type { FactAnswer, GameProps } from './suite/contract';
import { useLeaveGame } from './suite/LeaveGame';
import { MainMenu } from './suite/MainMenu';
import { GAMES, getGame, type AnyGame } from './suite/registry';
import { Stage } from './ui/Stage';

/** The suite's screens. A game's own screens live inside the game. */
export type Screen =
  | { name: 'players' }
  /** `playerId` undefined = creating a new player; `from` = where to go back to. */
  | { name: 'editPlayer'; playerId?: string; from?: 'settings' }
  /** The parent's settings, open on a player's page if `playerId` is set. */
  | { name: 'settings'; playerId?: string }
  | { name: 'menu' }
  | { name: 'shop' }
  /** A game; `devStart` (dev-only `#demo`) opens one of its screens. */
  | { name: 'game'; id: string; devStart?: unknown };

/** Screens that work before a player is picked; every other screen needs one. */
const NO_PLAYER: ReadonlySet<Screen['name']> = new Set(['players', 'editPlayer', 'settings']);

/** `start` opens a screen other than player selection (the dev-only #demo links use it). */
export function App({ start }: { start?: Screen }) {
  const status = useSuite((s) => s.status);
  const init = useSuite((s) => s.init);
  const audio = useSuite((s) => s.data.audio);

  useEffect(() => {
    void init();
    installAudio();
  }, [init]);
  useEffect(() => setAudioSettings(audio), [audio]);

  return (
    <Stage>
      {status === 'loading' && <div className="splash">Loading…</div>}
      {status === 'blocked' && (
        <div className="splash splash--message">
          This game was saved by a newer version. Please reload or update the app.
        </div>
      )}
      {status === 'ready' && <Suite start={start} />}
    </Stage>
  );
}

function Suite({ start }: { start?: Screen }) {
  const players = useSuite((s) => s.data.players);
  const lastPlayerId = useSuite((s) => s.data.lastPlayerId);
  const facts = useSuite((s) => s.data.facts);
  const slots = useSuite((s) => s.data.games);
  const saveFailed = useSuite((s) => s.saveFailed);
  const muted = useSuite((s) => s.data.audio.muted);
  const audio = useSuite((s) => s.data.audio);
  const store = useSuite.getState();
  const player = useActivePlayer();

  const [screen, setScreen] = useState<Screen>(
    () => start ?? (players.length === 0 ? { name: 'editPlayer' } : { name: 'players' }),
  );
  const toMenu = useCallback(() => setScreen({ name: 'menu' }), []);
  const gameSave = (gameId: string, playerId: string) => slots[gameId]?.players[playerId];

  // Everything past player selection needs an active player.
  const current: Screen = !NO_PLAYER.has(screen.name) && !player ? { name: 'players' } : screen;

  switch (current.name) {
    case 'players':
      return (
        <ProfileSelect
          profiles={players}
          lastProfileId={lastPlayerId}
          onSelect={(id) => {
            store.selectPlayer(id);
            toMenu();
          }}
          onEdit={(id) => setScreen({ name: 'editPlayer', playerId: id })}
          onAdd={() => setScreen({ name: 'editPlayer' })}
          onSettings={() => setScreen({ name: 'settings' })}
        />
      );

    case 'settings':
      return (
        <SettingsScreen
          players={players}
          audio={audio}
          games={GAMES}
          gameSave={gameSave}
          facts={facts}
          initialPlayer={current.playerId}
          onAudio={store.setAudio}
          onUpdatePlayer={store.updatePlayer}
          onEditLook={(id) => setScreen({ name: 'editPlayer', playerId: id, from: 'settings' })}
          onUpdateGame={store.updateGameSave}
          onResetGame={store.resetGame}
          onResetFacts={store.resetFacts}
          onDelete={(id) => {
            store.deletePlayer(id);
            if (players.length <= 1) setScreen({ name: 'editPlayer' });
          }}
          onBack={() => setScreen(player ? { name: 'menu' } : { name: 'players' })}
        />
      );

    case 'editPlayer': {
      const editing = players.find((p) => p.id === current.playerId);
      const back = () =>
        setScreen(
          current.from === 'settings' && editing
            ? { name: 'settings', playerId: editing.id }
            : { name: 'players' },
        );
      return (
        <ProfileEditor
          key={current.playerId ?? 'new'}
          profile={editing}
          takenColors={players.map((p) => p.color)}
          canCancel={players.length > 0}
          onSave={({ name, color, look, age }) => {
            if (editing) {
              store.updatePlayer(editing.id, { name, color, look });
              back();
            } else {
              store.createPlayer({ name, color, look, age: age ?? null });
              toMenu();
            }
          }}
          onCancel={back}
        />
      );
    }

    case 'menu':
      return (
        <MainMenu
          player={player!}
          games={GAMES}
          gameSave={(gameId) => gameSave(gameId, player!.id)}
          muted={muted}
          saveFailed={saveFailed}
          onPlay={(id) => setScreen({ name: 'game', id })}
          onShop={() => setScreen({ name: 'shop' })}
          onSwitchPlayer={() => setScreen({ name: 'players' })}
          onSettings={() => setScreen({ name: 'settings', playerId: player!.id })}
          onToggleSound={() => store.setAudio({ muted: !muted })}
        />
      );

    case 'shop':
      return (
        <ShopScreen
          profile={player!}
          onBuy={store.buyItem}
          onToggle={store.toggleItem}
          onBack={toMenu}
        />
      );

    case 'game': {
      const game = getGame(current.id);
      if (!game) return null;
      return (
        <GameHost
          key={`${game.id}/${player!.id}`}
          game={game}
          player={player!}
          devStart={current.devStart}
          onExit={toMenu}
        />
      );
    }
  }
}

/** Each game's component, loaded once (its own JS chunk). */
const loaded = new Map<string, LazyExoticComponent<ComponentType<GameProps<unknown>>>>();

function gameComponent(game: AnyGame) {
  let c = loaded.get(game.id);
  if (!c) {
    c = lazy(game.load);
    loaded.set(game.id, c);
  }
  return c;
}

/** Runs a game: hands it the player, its save and the shell's services (the contract). */
function GameHost({
  game,
  player,
  devStart,
  onExit,
}: {
  game: AnyGame;
  player: Player;
  devStart?: unknown;
  onExit: () => void;
}) {
  const save = useSuite((s) => s.data.games[game.id]?.players[player.id]);
  const saveFailed = useSuite((s) => s.saveFailed);
  const muted = useSuite((s) => s.data.audio.muted);
  const view = useMemo(() => playerView(player), [player]);

  const update = useCallback(
    (next: unknown) => {
      const { data, updateGameSave } = useSuite.getState();
      const prev = data.games[game.id]?.players[player.id];
      updateGameSave(
        game.id,
        player.id,
        typeof next === 'function' ? (next as (p: unknown) => unknown)(prev) : next,
      );
    },
    [game.id, player.id],
  );
  const earn = useCallback(
    (coins: number) => useSuite.getState().earn(game.id, player.id, coins),
    [game.id, player.id],
  );
  const logFacts = useCallback(
    (answers: readonly FactAnswer[]) => useSuite.getState().logFacts(player.id, answers),
    [player.id],
  );
  const setMuted = useCallback((m: boolean) => useSuite.getState().setAudio({ muted: m }), []);
  // Back gesture or Esc anywhere in the game: "Back to the main menu?"
  const { card: leaveCard, leave } = useLeaveGame(onExit);

  if (save === undefined) return null;
  const Game = gameComponent(game) as ComponentType<GameProps<unknown> & { devStart?: unknown }>;
  return (
    <Suspense fallback={<div className="splash">Loading…</div>}>
      <Game
        player={view}
        save={save}
        update={update}
        earn={earn}
        logFacts={logFacts}
        saveFailed={saveFailed}
        muted={muted}
        setMuted={setMuted}
        exit={leave}
        devStart={devStart}
      />
      {leaveCard}
    </Suspense>
  );
}
