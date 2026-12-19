import { DEFAULT_LOOK, type Look } from '../content/avatar';
import { create } from 'zustand';
import { getItem } from '../content/shop';
import { CONFIG } from '../game/config';
import { buy, toggleWear } from '../game/shop';
import type { FactAnswer, GameId } from '../suite/contract';
import { emptyFacts, logFacts } from '../suite/facts';
import { GAMES, getGame } from '../suite/registry';
import { loadSave, requestPersistentStorage, writeSave } from './persistence';
import {
  emptySave,
  MAX_NAME_LENGTH,
  NewerSaveError,
  playerView,
  type AudioSettings,
  type Player,
  type SaveData,
} from './schema';

/** What can be changed about a player in the editor and Settings. */
export type PlayerFields = Pick<Player, 'name' | 'color' | 'age'> & { look?: Look };

interface SuiteStore {
  status: 'loading' | 'ready' | 'blocked';
  /** Set when the last write to storage failed; progress still lives in memory. */
  saveFailed: boolean;
  /** False for the dev-only `#demo` players: nothing is written. */
  persist: boolean;
  data: SaveData;
  activePlayerId: string | null;

  init(): Promise<void>;
  createPlayer(fields: PlayerFields): string;
  updatePlayer(id: string, patch: Partial<PlayerFields>): void;
  deletePlayer(id: string): void;
  selectPlayer(id: string | null): void;
  setAudio(patch: Partial<AudioSettings>): void;
  /** The active player buys an item (and puts it on). */
  buyItem(itemId: string): void;
  /** The active player puts an owned item on, or takes it off. */
  toggleItem(itemId: string): void;
  /** Replaces a player's save for a game. */
  updateGameSave(gameId: GameId, playerId: string, next: unknown): void;
  /** Adds a game's coins to a player's wallet at the game's rate; returns what was added. */
  earn(gameId: GameId, playerId: string, coins: number): number;
  logFacts(playerId: string, answers: readonly FactAnswer[]): void;
  /** "Start over" in one game: its progress goes, its settings stay. */
  resetGame(gameId: GameId, playerId: string): void;
  /** Clears a player's shared math stats. */
  resetFacts(playerId: string): void;
}

const newId = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `p-${Date.now()}-${Math.random().toString(36).slice(2)}`;

export function cleanName(name: string): string {
  return name.trim().replace(/\s+/g, ' ').slice(0, MAX_NAME_LENGTH);
}

export const useSuite = create<SuiteStore>()((set, get) => {
  /** Applies a change to the save data and writes it to disk. */
  const commit = (update: (data: SaveData) => SaveData) => {
    if (get().status === 'blocked') return;
    const data = update(get().data);
    set({ data });
    if (!get().persist) return;
    writeSave(data).then(
      () => get().saveFailed && set({ saveFailed: false }),
      (err: unknown) => {
        console.warn('Saving progress failed', err);
        set({ saveFailed: true });
      },
    );
  };

  const updatePlayers = (id: string, fn: (p: Player) => Player) =>
    commit((d) => ({ ...d, players: d.players.map((p) => (p.id === id ? fn(p) : p)) }));

  const setGameSave = (d: SaveData, gameId: GameId, playerId: string, next: unknown): SaveData => {
    const slot = d.games[gameId];
    if (!slot) return d;
    return {
      ...d,
      games: { ...d.games, [gameId]: { ...slot, players: { ...slot.players, [playerId]: next } } },
    };
  };

  return {
    status: 'loading',
    saveFailed: false,
    persist: true,
    data: emptySave(),
    activePlayerId: null,

    async init() {
      // Already set up (e.g. the dev-only #demo players).
      if (get().status !== 'loading') return;
      try {
        const data = await loadSave();
        set({ data, status: 'ready' });
        void requestPersistentStorage();
      } catch (err) {
        if (err instanceof NewerSaveError) {
          // Never overwrite a save from a newer version of the app.
          set({ status: 'blocked' });
        } else {
          // Storage unavailable: play in memory.
          console.warn('Loading progress failed', err);
          set({ status: 'ready', saveFailed: true });
        }
      }
    },

    createPlayer({ name, color, age, look }) {
      const id = newId();
      const player: Player = {
        id,
        name: cleanName(name),
        color,
        createdAt: Date.now(),
        age,
        coins: 0,
        owned: [],
        gear: {},
        look: look ?? DEFAULT_LOOK,
      };
      commit((d) => {
        const games = { ...d.games };
        for (const game of GAMES) {
          const slot = games[game.id] ?? { version: game.save.version, players: {} };
          games[game.id] = {
            ...slot,
            players: { ...slot.players, [id]: game.save.empty(playerView(player)) },
          };
        }
        return {
          ...d,
          players: [...d.players, player],
          lastPlayerId: id,
          facts: { ...d.facts, [id]: emptyFacts() },
          games,
        };
      });
      set({ activePlayerId: id });
      return id;
    },

    updatePlayer(id, patch) {
      updatePlayers(id, (p) => ({
        ...p,
        ...patch,
        ...(patch.name !== undefined && { name: cleanName(patch.name) }),
      }));
    },

    deletePlayer(id) {
      commit((d) => {
        const games = Object.fromEntries(
          Object.entries(d.games).map(([gid, slot]) => {
            const players = { ...slot.players };
            delete players[id];
            return [gid, { ...slot, players }];
          }),
        );
        const facts = { ...d.facts };
        delete facts[id];
        return {
          ...d,
          players: d.players.filter((p) => p.id !== id),
          lastPlayerId: d.lastPlayerId === id ? null : d.lastPlayerId,
          facts,
          games,
        };
      });
      if (get().activePlayerId === id) set({ activePlayerId: null });
    },

    selectPlayer(id) {
      set({ activePlayerId: id });
      if (id) commit((d) => ({ ...d, lastPlayerId: id }));
    },

    setAudio(patch) {
      commit((d) => ({ ...d, audio: { ...d.audio, ...patch } }));
    },

    buyItem(itemId) {
      const id = get().activePlayerId;
      const item = getItem(itemId);
      if (id && item) updatePlayers(id, (p) => buy(p, item));
    },

    toggleItem(itemId) {
      const id = get().activePlayerId;
      const item = getItem(itemId);
      if (id && item) updatePlayers(id, (p) => toggleWear(p, item));
    },

    updateGameSave(gameId, playerId, next) {
      commit((d) => setGameSave(d, gameId, playerId, next));
    },

    earn(gameId, playerId, coins) {
      const rate = CONFIG.suite.coinRate[gameId] ?? 1;
      const added = Math.max(0, Math.round(coins * rate));
      if (added > 0) updatePlayers(playerId, (p) => ({ ...p, coins: p.coins + added }));
      return added;
    },

    logFacts(playerId, answers) {
      if (answers.length === 0) return;
      const now = Date.now();
      commit((d) => ({
        ...d,
        facts: {
          ...d.facts,
          [playerId]: logFacts(d.facts[playerId] ?? emptyFacts(), answers, now),
        },
      }));
    },

    resetGame(gameId, playerId) {
      const game = getGame(gameId);
      const player = get().data.players.find((p) => p.id === playerId);
      const save = get().data.games[gameId]?.players[playerId];
      if (!game || !player || save === undefined) return;
      commit((d) => setGameSave(d, gameId, playerId, game.reset(save, playerView(player))));
    },

    resetFacts(playerId) {
      commit((d) => ({ ...d, facts: { ...d.facts, [playerId]: emptyFacts() } }));
    },
  };
});

export function useActivePlayer(): Player | undefined {
  return useSuite((s) => s.data.players.find((p) => p.id === s.activePlayerId));
}
