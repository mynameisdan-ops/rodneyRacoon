import {
  DEFAULT_LOOK,
  EYE_COLORS,
  HAIR_COLORS,
  HAIR_STYLES,
  PANTS_COLORS,
  SHOE_COLORS,
  SKIN_TONES,
  type Look,
} from '../content/avatar';
import { AGES } from '../content/skills';
import { GEAR_SLOTS, getItem, type Gear } from '../content/shop';
import { BASE_SKILL_IDS, type Problem } from '../game/problems';
import type { GameId, PlayerView } from '../suite/contract';
import { emptyFacts, sanitizeFacts, type FactStats } from '../suite/facts';
import { GAMES, type AnyGame } from '../suite/registry';
import { factText, LWH_SAVE_VERSION, skillFamily } from '../games/long-way-home/save';

/**
 * The suite's save format. Bump SAVE_VERSION and add a step to `migrate` whenever this shape
 * changes. Each game's own save has its own version (`GameDefinition.save`), so a game can
 * change without touching this file.
 */
export const SAVE_VERSION = 11;

/** A player, shared by every game. */
export interface Player {
  id: string;
  name: string;
  /** The player's color: their hero's shirt, and their chip and Rodney's scarf. */
  color: string;
  createdAt: number;
  /** Set by a parent (5 to 10, 10 meaning 10 and over); null until then. */
  age: number | null;
  /** The shared wallet, spent in the shop. */
  coins: number;
  /** Shop item ids bought. */
  owned: string[];
  /** What the hero wears, from `owned`. */
  gear: Gear;
  /** The hero's look, built from drawn parts (added in v11; the default look before). */
  look: Look;
}

/** A volume step: 0 is off, 3 is loudest. */
export type VolumeLevel = 0 | 1 | 2 | 3;

/** This device's sound (not per player). */
export interface AudioSettings {
  sound: VolumeLevel;
  music: VolumeLevel;
  /** The speaker button: silences both without losing the volumes. */
  muted: boolean;
}

export const DEFAULT_AUDIO: AudioSettings = { sound: 2, music: 2, muted: false };

/** One game's saves: its own version, and each player's save (typed by the game). */
export interface GameSlot {
  version: number;
  players: Record<string, unknown>;
}

export interface SaveData {
  version: typeof SAVE_VERSION;
  players: Player[];
  lastPlayerId: string | null;
  /** Sound settings for this device. */
  audio: AudioSettings;
  /** Shared math stats per player. */
  facts: Record<string, FactStats>;
  /** Every game's saves, by game id. A game this app doesn't know is kept untouched. */
  games: Record<GameId, GameSlot>;
}

export const MAX_NAME_LENGTH = 12;

export function emptySave(): SaveData {
  return {
    version: SAVE_VERSION,
    players: [],
    lastPlayerId: null,
    audio: DEFAULT_AUDIO,
    facts: {},
    games: {},
  };
}

export function playerView(p: Player): PlayerView {
  return {
    id: p.id,
    name: p.name,
    color: p.color,
    age: p.age,
    gear: p.gear,
    coins: p.coins,
    look: p.look,
  };
}

/** Thrown when the save (or a game's part of it) was written by a newer version of the app. */
export class NewerSaveError extends Error {
  constructor(public readonly foundVersion: number) {
    super(`Save version ${foundVersion} is newer than this app (${SAVE_VERSION})`);
  }
}

/**
 * Turns whatever was stored into a valid current SaveData. Unknown or damaged entries are
 * dropped rather than failing the whole load, and every player gets a save in every game.
 *
 * Saves v1 to v9 were A Long Way Home alone: one `profiles` list whose fields only grew (v2
 * `autoSubmit`, v3 `age` `ratings` `weakFacts`, v4 `unlockAll`, v5 `coins` `owned` `gear`, v6
 * `audio`, v7 `pageSeconds` `adapts` `hardest` `stats`, v8 `mixMulDiv` `blocks`, v9
 * `blocksDelay`). v10 made the suite: each profile splits into a shared `Player` and A Long Way
 * Home's save (its version 1), and the shared math stats start from the old stats. v11 added
 * each player's `look` (M8): older players get the default look, the hero they already had.
 */
export function migrate(raw: unknown, games: readonly AnyGame[] = GAMES): SaveData {
  if (!isObject(raw)) return withGames(emptySave(), games);
  const version = typeof raw.version === 'number' ? raw.version : 0;
  if (version > SAVE_VERSION) throw new NewerSaveError(version);
  if (version < 1) return withGames(emptySave(), games);
  const audio = sanitizeAudio(raw.audio);

  if (version < 10) {
    const profiles = Array.isArray(raw.profiles) ? raw.profiles.filter(isObject) : [];
    const players: Player[] = [];
    const lwh: Record<string, unknown> = {};
    const facts: Record<string, FactStats> = {};
    for (const p of profiles) {
      const player = sanitizePlayer(p);
      if (!player || players.some((q) => q.id === player.id)) continue;
      players.push(player);
      lwh[player.id] = p;
      facts[player.id] = factsFromProfile(p);
    }
    const save: SaveData = {
      version: SAVE_VERSION,
      players,
      lastPlayerId: lastId(raw.lastProfileId, players),
      audio,
      facts,
      games: { 'long-way-home': { version: LWH_SAVE_VERSION, players: lwh } },
    };
    return withGames(save, games);
  }

  const players: Player[] = [];
  for (const p of Array.isArray(raw.players) ? raw.players : []) {
    const player = sanitizePlayer(p);
    if (player && !players.some((q) => q.id === player.id)) players.push(player);
  }
  const facts: Record<string, FactStats> = {};
  const rawFacts = isObject(raw.facts) ? raw.facts : {};
  for (const p of players) facts[p.id] = sanitizeFacts(rawFacts[p.id]);
  const slots: Record<GameId, GameSlot> = {};
  if (isObject(raw.games)) {
    for (const [id, slot] of Object.entries(raw.games)) {
      if (isObject(slot) && typeof slot.version === 'number' && isObject(slot.players)) {
        slots[id] = { version: slot.version, players: slot.players };
      }
    }
  }
  return withGames(
    {
      version: SAVE_VERSION,
      players,
      lastPlayerId: lastId(raw.lastPlayerId, players),
      audio,
      facts,
      games: slots,
    },
    games,
  );
}

/**
 * Runs each known game's own migration for every player (a missing save becomes the game's
 * empty one), drops saves of players who are gone, and keeps unknown games' slots as they are.
 */
function withGames(save: SaveData, games: readonly AnyGame[]): SaveData {
  const out: Record<GameId, GameSlot> = {};
  const ids = new Set(save.players.map((p) => p.id));
  for (const [id, slot] of Object.entries(save.games)) {
    out[id] = {
      version: slot.version,
      players: Object.fromEntries(Object.entries(slot.players).filter(([pid]) => ids.has(pid))),
    };
  }
  for (const game of games) {
    const slot = out[game.id];
    if (slot && slot.version > game.save.version) throw new NewerSaveError(slot.version);
    const players: Record<string, unknown> = {};
    for (const p of save.players) {
      const view = playerView(p);
      const raw = slot?.players[p.id];
      players[p.id] =
        raw === undefined ? game.save.empty(view) : game.save.migrate(raw, slot!.version, view);
    }
    out[game.id] = { version: game.save.version, players };
  }
  const facts: Record<string, FactStats> = {};
  for (const p of save.players) facts[p.id] = save.facts[p.id] ?? emptyFacts();
  return { ...save, facts, games: out };
}

function lastId(raw: unknown, players: readonly Player[]): string | null {
  return typeof raw === 'string' && players.some((p) => p.id === raw) ? raw : null;
}

function sanitizePlayer(raw: unknown): Player | null {
  if (!isObject(raw) || typeof raw.id !== 'string' || typeof raw.name !== 'string') return null;
  return {
    id: raw.id,
    name: raw.name.slice(0, MAX_NAME_LENGTH),
    color: typeof raw.color === 'string' ? raw.color : '#e63946',
    createdAt: typeof raw.createdAt === 'number' ? raw.createdAt : 0,
    age: sanitizeAge(raw.age),
    ...sanitizeShop(raw),
    look: sanitizeLook(raw.look),
  };
}

/** The shared math stats, started from an old profile's stats and missed facts. */
function factsFromProfile(raw: Record<string, unknown>): FactStats {
  const families: Record<string, unknown> = {};
  const add = (family: string, s: Record<string, unknown>) => {
    const f = (families[family] ?? { answered: 0, right: 0, firstTry: 0, ms: 0 }) as Record<
      string,
      number
    >;
    const n = (k: string) => (typeof s[k] === 'number' ? (s[k] as number) : 0);
    families[family] = {
      answered: f.answered! + n('answered'),
      right: f.right! + n('right'),
      firstTry: f.firstTry! + n('firstTry'),
      ms: f.ms! + n('ms'),
    };
  };
  const stats = isObject(raw.stats) && isObject(raw.stats.skills) ? raw.stats.skills : {};
  for (const skill of BASE_SKILL_IDS) {
    const s = stats[skill];
    if (isObject(s)) add(skillFamily(skill), s);
  }
  const missed: Record<string, unknown> = {};
  for (const w of Array.isArray(raw.weakFacts) ? raw.weakFacts : []) {
    if (!isObject(w) || !isObject(w.problem)) continue;
    const p = w.problem;
    if (typeof p.skill !== 'string' || !(BASE_SKILL_IDS as readonly string[]).includes(p.skill))
      continue;
    if (![p.a, p.b, p.result].every(Number.isInteger) || typeof p.op !== 'string') continue;
    const fact = factText(p as unknown as Problem);
    missed[fact] = {
      family: skillFamily(p.skill as (typeof BASE_SKILL_IDS)[number]),
      misses: w.misses,
      lastSeen: w.lastSeen,
    };
  }
  return sanitizeFacts({ families, missed });
}

function sanitizeAudio(raw: unknown): AudioSettings {
  if (!isObject(raw)) return DEFAULT_AUDIO;
  const level = (v: unknown, fallback: VolumeLevel): VolumeLevel =>
    v === 0 || v === 1 || v === 2 || v === 3 ? v : fallback;
  return {
    sound: level(raw.sound, DEFAULT_AUDIO.sound),
    music: level(raw.music, DEFAULT_AUDIO.music),
    muted: raw.muted === true,
  };
}

const values = (list: readonly ({ value: string } | string)[]) =>
  list.map((o) => (typeof o === 'string' ? o : o.value));

/** A saved look, each part checked against its options; a damaged part gets the default's. */
export function sanitizeLook(raw: unknown): Look {
  const r = isObject(raw) ? raw : {};
  const pick = <T>(value: unknown, options: readonly T[], fallback: T): T =>
    options.includes(value as T) ? (value as T) : fallback;
  const flag = (value: unknown, fallback: boolean) =>
    typeof value === 'boolean' ? value : fallback;
  const d = DEFAULT_LOOK;
  return {
    skin: pick(r.skin, values(SKIN_TONES), d.skin),
    hairStyle: pick(r.hairStyle, HAIR_STYLES, d.hairStyle),
    hairColor: pick(r.hairColor, values(HAIR_COLORS), d.hairColor),
    eyes: pick(r.eyes, values(EYE_COLORS), d.eyes),
    lashes: flag(r.lashes, d.lashes),
    freckles: flag(r.freckles, d.freckles),
    glasses: flag(r.glasses, d.glasses),
    pants: pick(r.pants, values(PANTS_COLORS), d.pants),
    shoes: pick(r.shoes, values(SHOE_COLORS), d.shoes),
  };
}

/** Coins, owned items and gear. Unknown items are dropped, and only owned items can be worn. */
function sanitizeShop(raw: Record<string, unknown>): Pick<Player, 'coins' | 'owned' | 'gear'> {
  const coins =
    typeof raw.coins === 'number' && Number.isFinite(raw.coins) && raw.coins > 0
      ? Math.floor(raw.coins)
      : 0;
  const owned = Array.isArray(raw.owned)
    ? [...new Set(raw.owned.filter((id): id is string => typeof id === 'string' && !!getItem(id)))]
    : [];
  const gear: Gear = {};
  if (isObject(raw.gear)) {
    for (const slot of GEAR_SLOTS) {
      const id = raw.gear[slot];
      if (typeof id === 'string' && owned.includes(id) && getItem(id)?.slot === slot) {
        gear[slot] = id;
      }
    }
  }
  return { coins, owned, gear };
}

function sanitizeAge(raw: unknown): number | null {
  return typeof raw === 'number' && (AGES as readonly number[]).includes(raw) ? raw : null;
}
function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}
