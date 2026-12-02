import { useEffect, useState, type ReactNode } from 'react';
import { useMusic } from '../audio/hooks';
import { AGES } from '../content/skills';
import { install, useInstallState } from '../pwa';
import type { FactStats } from '../suite/facts';
import { familyRows, mostMissed } from '../suite/facts';
import type { AnyGame } from '../suite/registry';
import { playerView, type AudioSettings, type Player, type VolumeLevel } from '../state/schema';
import type { PlayerFields } from '../state/store';
import { SpeakerIcon } from '../ui/icons';
import { percent, seconds } from '../ui/format';
import { Choices, Stat } from '../ui/SettingsParts';

/**
 * Settings (PLAN §7), for the parent and not locked: this device's sound; each player's age,
 * math stats from every game, and each game's own settings and progress; installing the app.
 * Reading isn't needed to play, but this screen is for grown-ups.
 */

type Tab = { kind: 'sound' } | { kind: 'player'; id: string } | { kind: 'app' };

interface Props {
  players: Player[];
  audio: AudioSettings;
  games: readonly AnyGame[];
  /** Each game's save for a player. */
  gameSave: (gameId: string, playerId: string) => unknown;
  facts: Record<string, FactStats>;
  /** Open on this player's page. */
  initialPlayer?: string;
  onAudio: (patch: Partial<AudioSettings>) => void;
  onUpdatePlayer: (id: string, patch: Partial<PlayerFields>) => void;
  /** Change a player's name and color (the player editor). */
  onEditLook: (id: string) => void;
  onUpdateGame: (gameId: string, playerId: string, next: unknown) => void;
  onResetGame: (gameId: string, playerId: string) => void;
  onResetFacts: (playerId: string) => void;
  onDelete: (id: string) => void;
  onBack: () => void;
}

export function SettingsScreen({
  players,
  audio,
  games,
  gameSave,
  facts,
  initialPlayer,
  onAudio,
  onUpdatePlayer,
  onEditLook,
  onUpdateGame,
  onResetGame,
  onResetFacts,
  onDelete,
  onBack,
}: Props) {
  useMusic('title');
  const [tab, setTab] = useState<Tab>(() =>
    initialPlayer && players.some((p) => p.id === initialPlayer)
      ? { kind: 'player', id: initialPlayer }
      : { kind: 'sound' },
  );
  const player = tab.kind === 'player' ? players.find((p) => p.id === tab.id) : undefined;
  const on = (t: Tab) =>
    t.kind === tab.kind && (t.kind !== 'player' || (tab.kind === 'player' && t.id === tab.id));

  return (
    <div className="settings">
      <div className="settings__hud">
        <button type="button" className="icon-button" aria-label="Back" onClick={onBack}>
          ◀
        </button>
        <h1 className="settings__title">Settings</h1>
      </div>
      <div className="settings__body">
        <nav className="settings__tabs" aria-label="Settings">
          <TabButton on={on({ kind: 'sound' })} onClick={() => setTab({ kind: 'sound' })}>
            <SpeakerIcon size={34} on={!audio.muted && (audio.sound > 0 || audio.music > 0)} />
            Sound
          </TabButton>
          {players.map((p) => (
            <TabButton
              key={p.id}
              on={on({ kind: 'player', id: p.id })}
              onClick={() => setTab({ kind: 'player', id: p.id })}
            >
              <span className="player-chip__dot" style={{ background: p.color }} />
              {p.name}
            </TabButton>
          ))}
          <TabButton on={on({ kind: 'app' })} onClick={() => setTab({ kind: 'app' })}>
            <span className="settings__tab-icon">⬇</span>
            The app
          </TabButton>
        </nav>
        <div className="settings__panel">
          {tab.kind === 'sound' && <SoundPanel audio={audio} onAudio={onAudio} />}
          {player && (
            <PlayerPanel
              key={player.id}
              player={player}
              games={games}
              gameSave={(gameId) => gameSave(gameId, player.id)}
              facts={facts[player.id]}
              onUpdate={(patch) => onUpdatePlayer(player.id, patch)}
              onEditLook={() => onEditLook(player.id)}
              onUpdateGame={(gameId, next) => onUpdateGame(gameId, player.id, next)}
              onResetGame={(gameId) => onResetGame(gameId, player.id)}
              onResetFacts={() => onResetFacts(player.id)}
              onDelete={() => {
                onDelete(player.id);
                setTab({ kind: 'sound' });
              }}
            />
          )}
          {tab.kind === 'app' && <AppPanel />}
        </div>
      </div>
    </div>
  );
}

function TabButton({
  on,
  onClick,
  children,
}: {
  on: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      className={on ? 'settings__tab settings__tab--on' : 'settings__tab'}
      aria-current={on}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

const VOLUMES: { value: VolumeLevel; text: string }[] = [
  { value: 0, text: 'Off' },
  { value: 1, text: 'Low' },
  { value: 2, text: 'Medium' },
  { value: 3, text: 'High' },
];

function SoundPanel({
  audio,
  onAudio,
}: {
  audio: AudioSettings;
  onAudio: (patch: Partial<AudioSettings>) => void;
}) {
  return (
    <div className="settings__section">
      <h2>Sound on this device</h2>
      {/* Picking a volume also turns the mute off, so the change can be heard. */}
      <Choices
        label="Sound effects"
        value={audio.muted ? null : audio.sound}
        options={VOLUMES}
        onPick={(sound) => sound !== null && onAudio({ sound, muted: false })}
      />
      <Choices
        label="Music"
        value={audio.muted ? null : audio.music}
        options={VOLUMES}
        onPick={(music) => music !== null && onAudio({ music, muted: false })}
      />
      {audio.muted && (
        <div className="settings__row">
          <div className="settings__label">Muted</div>
          <div className="settings__choices">
            <span className="settings__value settings__value--small">
              The speaker button turned the sound off.
            </span>
            <button type="button" className="choice" onClick={() => onAudio({ muted: false })}>
              Turn it back on
            </button>
          </div>
        </div>
      )}
      <p className="settings__note">
        The speaker button turns all sound off and on without changing these.
      </p>
    </div>
  );
}

/** A player's page: "Player" (age), "Math" (every game's answers), then a view per game. */
type View = 'player' | 'math' | { game: string };
type Confirm = { kind: 'delete' } | { kind: 'reset'; game: AnyGame } | { kind: 'facts' };

function PlayerPanel({
  player,
  games,
  gameSave,
  facts,
  onUpdate,
  onEditLook,
  onUpdateGame,
  onResetGame,
  onResetFacts,
  onDelete,
}: {
  player: Player;
  games: readonly AnyGame[];
  gameSave: (gameId: string) => unknown;
  facts: FactStats | undefined;
  onUpdate: (patch: Partial<PlayerFields>) => void;
  onEditLook: () => void;
  onUpdateGame: (gameId: string, next: unknown) => void;
  onResetGame: (gameId: string) => void;
  onResetFacts: () => void;
  onDelete: () => void;
}) {
  const [view, setView] = useState<View>('player');
  const [confirm, setConfirm] = useState<Confirm | null>(null);
  const game = typeof view === 'object' ? games.find((g) => g.id === view.game) : undefined;

  if (confirm) {
    const text =
      confirm.kind === 'delete'
        ? {
            title: `Delete ${player.name}?`,
            note: `All of ${player.name}'s coins, gear and progress in every game will be gone.`,
            yes: 'Delete',
          }
        : confirm.kind === 'reset'
          ? {
              title: `Start ${player.name} over in ${confirm.game.title}?`,
              note: `Progress in ${confirm.game.title} starts again from the beginning. Coins, gear, other games and settings are kept.`,
              yes: 'Start over',
            }
          : {
              title: `Clear ${player.name}'s math stats?`,
              note: 'The answers and missed facts on the Math page start again. Games and coins are kept.',
              yes: 'Clear',
            };
    return (
      <div className="settings__section settings__confirm">
        <h2>{text.title}</h2>
        <p className="settings__note">{text.note}</p>
        <div className="settings__actions">
          <button
            type="button"
            className="big-button big-button--quiet"
            onClick={() => setConfirm(null)}
          >
            Keep
          </button>
          <button
            type="button"
            className="big-button big-button--danger"
            onClick={() => {
              setConfirm(null);
              if (confirm.kind === 'delete') onDelete();
              else if (confirm.kind === 'reset') onResetGame(confirm.game.id);
              else onResetFacts();
            }}
          >
            {text.yes}
          </button>
        </div>
      </div>
    );
  }

  const views: { key: string; view: View; text: string }[] = [
    { key: 'player', view: 'player', text: 'Player' },
    { key: 'math', view: 'math', text: 'Math' },
    ...games.map((g) => ({ key: g.id, view: { game: g.id }, text: g.title })),
  ];
  const isOn = (v: View) =>
    typeof v === 'object' ? typeof view === 'object' && view.game === v.game : view === v;

  return (
    <div className="settings__section">
      <div className="settings__views" role="tablist">
        {views.map((v) => (
          <button
            key={v.key}
            type="button"
            role="tab"
            aria-selected={isOn(v.view)}
            className={isOn(v.view) ? 'settings__view settings__view--on' : 'settings__view'}
            onClick={() => setView(v.view)}
          >
            {v.text}
          </button>
        ))}
      </div>
      {view === 'player' && (
        <>
          <Choices
            label="Age"
            value={player.age}
            options={AGES.map((a, i) => ({
              value: a,
              text: i === AGES.length - 1 ? `${a}+` : `${a}`,
            }))}
            onPick={(age) => onUpdate({ age })}
          />
          <div className="settings__row">
            <div className="settings__label">Player</div>
            <div className="settings__choices">
              <button type="button" className="choice" onClick={onEditLook}>
                Name &amp; color
              </button>
              <button
                type="button"
                className="choice settings__delete"
                onClick={() => setConfirm({ kind: 'delete' })}
              >
                Delete
              </button>
            </div>
          </div>
          <p className="settings__note">
            The age sets where each game&apos;s difficulty starts; a new age starts it again.
          </p>
        </>
      )}
      {view === 'math' && (
        <MathView player={player} facts={facts} onClear={() => setConfirm({ kind: 'facts' })} />
      )}
      {game && (
        <GameView
          key={game.id}
          game={game}
          player={player}
          save={gameSave(game.id)}
          onUpdate={(next) => onUpdateGame(game.id, next)}
          onReset={() => setConfirm({ kind: 'reset', game })}
        />
      )}
    </div>
  );
}

function GameView({
  game,
  player,
  save,
  onUpdate,
  onReset,
}: {
  game: AnyGame;
  player: Player;
  save: unknown;
  onUpdate: (next: unknown) => void;
  onReset: () => void;
}) {
  const [part, setPart] = useState<'settings' | 'progress'>(
    game.Settings ? 'settings' : 'progress',
  );
  const view = playerView(player);
  const { Settings, Progress } = game;
  return (
    <>
      <div className="settings__row">
        <div className="settings__label">{game.title}</div>
        <div className="settings__choices">
          {Settings && (
            <button
              type="button"
              className={part === 'settings' ? 'choice choice--on' : 'choice'}
              onClick={() => setPart('settings')}
            >
              Settings
            </button>
          )}
          {Progress && (
            <button
              type="button"
              className={part === 'progress' ? 'choice choice--on' : 'choice'}
              onClick={() => setPart('progress')}
            >
              Progress
            </button>
          )}
          <button type="button" className="choice" onClick={onReset}>
            Start over
          </button>
        </div>
      </div>
      {part === 'settings' && Settings && <Settings player={view} save={save} update={onUpdate} />}
      {part === 'progress' && Progress && <Progress player={view} save={save} />}
    </>
  );
}

/** Every game's answers by math family, and the facts missed most. */
function MathView({
  player,
  facts,
  onClear,
}: {
  player: Player;
  facts: FactStats | undefined;
  onClear: () => void;
}) {
  const rows = facts ? familyRows(facts) : [];
  const missed = facts ? mostMissed(facts, 12) : [];
  const answered = rows.reduce((n, r) => n + r.answered, 0);
  return (
    <div className="progress">
      <div className="progress__columns">
        <div>
          <h3>By family, all games</h3>
          {rows.length > 0 ? (
            <table className="progress__table">
              <thead>
                <tr>
                  <th>Facts</th>
                  <th>Answered</th>
                  <th>Right</th>
                  <th>1st try</th>
                  <th>Per answer</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.family}>
                    <td>{r.label}</td>
                    <td>{r.answered}</td>
                    <td>
                      <span className="progress__bar" style={{ width: `${r.right * 64}px` }} />
                      {percent(r.right)}
                    </td>
                    <td>{percent(r.firstTry)}</td>
                    <td>{r.seconds > 0 ? seconds(r.seconds) : '–'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="settings__note">
              Nothing yet: {player.name}&apos;s answers show up here.
            </p>
          )}
          {answered > 0 && (
            <div className="progress__summary">
              <Stat label="Answers" value={`${answered}`} />
            </div>
          )}
        </div>
        <div>
          <h3>Missed most (times)</h3>
          {missed.length > 0 ? (
            <ul className="progress__facts">
              {missed.map((m) => (
                <li key={m.fact}>
                  <span className="progress__fact">{m.fact}</span>
                  <span className="progress__misses">{m.misses}×</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="settings__note">None right now.</p>
          )}
          {answered > 0 && (
            <button type="button" className="choice" onClick={onClear}>
              Clear math stats
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function AppPanel() {
  const installState = useInstallState();
  const [kept, setKept] = useState<boolean | null>(null);
  useEffect(() => {
    let live = true;
    void navigator.storage?.persisted?.().then((p) => live && setKept(p));
    return () => {
      live = false;
    };
  }, []);

  return (
    <div className="settings__section">
      <h2>The app</h2>
      <div className="settings__row">
        <div className="settings__label">Install</div>
        {installState === 'installed' ? (
          <div className="settings__value">Installed ✓</div>
        ) : installState === 'ready' ? (
          <button type="button" className="big-button" onClick={() => void install()}>
            Install the app
          </button>
        ) : (
          <div className="settings__value settings__value--small">
            In Chrome or Edge, open the browser menu and choose “Install” (on an Android tablet:
            “Add to Home screen”).
          </div>
        )}
      </div>
      <p className="settings__note">
        Once installed it works with no internet. Everything stays on this device: no accounts, no
        ads, no tracking.
        {kept === true && ' The browser has agreed to keep the progress safe.'}
        {kept === false &&
          ' Clearing this browser’s site data would erase the progress, so leave it be.'}
      </p>
      <p className="settings__note">Version of {__BUILD_DATE__}.</p>
    </div>
  );
}
