import { avatarForProfile } from '../art/hero/avatar';
import { Hero } from '../art/hero/Hero';
import { WorldBackdrop } from '../art/worlds/WorldBackdrop';
import { useMusic } from '../audio/hooks';
import type { Player } from '../state/schema';
import { BagIcon, Coin, GearIcon, SpeakerIcon, StarIcon } from '../ui/icons';
import { Host } from './Host';
import type { AnyGame } from './registry';

export const SUITE_TITLE = 'Mr. Rodgers’ Neighborhood';

interface Props {
  player: Player;
  games: readonly AnyGame[];
  /** Each game's save for this player, for its tile's stars. */
  gameSave: (gameId: string) => unknown;
  muted: boolean;
  saveFailed: boolean;
  onPlay: (gameId: string) => void;
  onShop: () => void;
  onSwitchPlayer: () => void;
  onSettings: () => void;
  onToggleSound: () => void;
}

/**
 * The main menu: the raccoon host and the player's hero in the neighborhood, a big tile per
 * game (the art says what it is; the title is extra), the shop, and the corner buttons.
 */
export function MainMenu({
  player,
  games,
  gameSave,
  muted,
  saveFailed,
  onPlay,
  onShop,
  onSwitchPlayer,
  onSettings,
  onToggleSound,
}: Props) {
  useMusic('title');
  return (
    <div className="menu">
      <WorldBackdrop worldId={1} height={800} horizon={420} groundTop={560} />

      <div className="menu__hud">
        <button type="button" className="player-chip" onClick={onSwitchPlayer}>
          <span className="player-chip__dot" style={{ background: player.color }} />
          {player.name}
          <span className="player-chip__switch">switch</span>
        </button>
        <h1 className="menu__title">{SUITE_TITLE}</h1>
        <div className="menu__corner">
          <button
            type="button"
            className="icon-button"
            aria-label={muted ? 'Sound on' : 'Sound off'}
            aria-pressed={!muted}
            onClick={onToggleSound}
          >
            <SpeakerIcon size={44} on={!muted} />
          </button>
          <button type="button" className="icon-button" aria-label="Settings" onClick={onSettings}>
            <GearIcon size={44} />
          </button>
        </div>
      </div>

      <div className="menu__friends">
        <div className="menu__host">
          <Host size={220} />
        </div>
        <div className="menu__hero">
          <Hero avatar={avatarForProfile(player)} pose="cheer" size={250} />
        </div>
      </div>

      <div className="menu__tiles">
        {games.map((game) => {
          const { stars, maxStars } = game.summary(gameSave(game.id));
          const { Tile } = game;
          return (
            <button
              key={game.id}
              type="button"
              className="game-tile"
              aria-label={game.title}
              onClick={() => onPlay(game.id)}
            >
              <span className="game-tile__art">
                <Tile size={190} />
              </span>
              <span className="game-tile__title">{game.title}</span>
              {maxStars > 0 && (
                <span className="game-tile__stars">
                  <StarIcon size={30} /> {stars}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <button
        type="button"
        className="dock-button menu__shop"
        aria-label={`Shop, ${player.coins} coins`}
        onClick={onShop}
      >
        <BagIcon size={56} />
        <Coin size={40} />
        {player.coins}
      </button>

      {saveFailed && (
        <div className="save-warning">Progress can't be saved on this device right now.</div>
      )}
    </div>
  );
}
