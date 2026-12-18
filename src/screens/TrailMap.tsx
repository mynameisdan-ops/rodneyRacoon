import { useState } from 'react';
import { useMusic } from '../audio/hooks';
import { LEVELS, TRAILS, WORLDS, getLevel } from '../content/levels';
import { worldSong } from '../content/music';
import { currentLevel, isPassed, isUnlocked, totalStars } from '../game/progress';
import type { Profile } from '../games/long-way-home/save';
import { avatarForProfile } from '../art/hero/avatar';
import { Hero } from '../art/hero/Hero';
import { getWorldArt } from '../art/worlds/registry';
import { WorldBackdrop } from '../art/worlds/WorldBackdrop';
import { BookIcon, Coin, HomeIcon, SpeakerIcon } from '../ui/icons';
import { Stars } from '../ui/Stars';

interface Props {
  profile: Profile;
  /** The trail being walked (0, the first trip, shows no badge). */
  trail?: number;
  /** The world to show first; defaults to the one the player is up to. */
  initialWorld?: number;
  saveFailed: boolean;
  /** The sound is off (the speaker button turns it back on). */
  muted: boolean;
  onToggleSound: () => void;
  onPlay: (levelId: number) => void;
  /** Open the overview of all the worlds. */
  onWorlds: () => void;
  /** Open the shop or the sticker book (they come back to this world). */
  onStickers: (worldId: number) => void;
  /** Back to the main menu. */
  onHome: () => void;
  /** Replay the story opening (a button on the first world's map). */
  onOpening?: () => void;
}

type Point = readonly [number, number];

/** Where the 8 stops of a world sit on the 1280×800 map, start (bottom-left) to boss (top-right). */
const STOPS: Point[] = [
  [150, 660],
  [370, 610],
  [290, 455],
  [500, 385],
  [720, 455],
  [930, 390],
  [830, 250],
  [1100, 235],
];

/** Smooth curve through the points (Catmull-Rom converted to cubic Béziers). */
function smoothPath(points: readonly Point[]): string {
  const [first] = points;
  if (!first) return '';
  let d = `M ${first[0]} ${first[1]}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i]!;
    const p1 = points[i]!;
    const p2 = points[i + 1]!;
    const p3 = points[i + 2] ?? p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C ${c1[0]} ${c1[1]}, ${c2[0]} ${c2[1]}, ${p2[0]} ${p2[1]}`;
  }
  return d;
}

const ALL_IDS = LEVELS.map((l) => l.id);

export function TrailMap({
  profile,
  trail = 0,
  initialWorld,
  saveFailed,
  muted,
  onToggleSound,
  onPlay,
  onWorlds,
  onStickers,
  onHome,
  onOpening,
}: Props) {
  const here = currentLevel(profile.progress, ALL_IDS);
  const [worldId, setWorldId] = useState(() => initialWorld ?? getLevel(here)?.world ?? 1);
  const world = WORLDS.find((w) => w.id === worldId) ?? WORLDS[0]!;
  const levels = LEVELS.filter((l) => l.world === world.id);
  const worldIndex = WORLDS.indexOf(world);
  const prevWorld = WORLDS[worldIndex - 1];
  const nextWorld = WORLDS[worldIndex + 1];
  const nextWorldFirst = LEVELS.find((l) => l.world === nextWorld?.id);
  const canGoNext =
    nextWorldFirst !== undefined &&
    isUnlocked(profile.progress, nextWorldFirst.id, profile.unlockAll);
  const { theme } = getWorldArt(world.id);
  useMusic(worldSong(world.id));

  return (
    <div className="map">
      <WorldBackdrop worldId={world.id} height={800} horizon={190} groundTop={290}>
        <path
          d={smoothPath(STOPS.slice(0, levels.length))}
          fill="none"
          stroke={theme.path}
          strokeWidth={34}
          strokeLinecap="round"
        />
        <path
          d={smoothPath(STOPS.slice(0, levels.length))}
          fill="none"
          stroke={theme.pathEdge}
          strokeWidth={6}
          strokeLinecap="round"
          strokeDasharray="4 22"
        />
      </WorldBackdrop>

      <div className="map__hud">
        <button type="button" className="player-chip" aria-label="Main menu" onClick={onHome}>
          <HomeIcon size={40} />
          <span className="player-chip__dot" style={{ background: profile.color }} />
          {profile.name}
        </button>
        <div className="map__world">
          {prevWorld && (
            <button
              type="button"
              className="icon-button"
              aria-label={`Back to ${prevWorld.name}`}
              onClick={() => setWorldId(prevWorld.id)}
            >
              ◀
            </button>
          )}
          <span>
            {trail > 0 && (
              <span className="map__trail" aria-label={`${TRAILS[trail]?.name} trail`}>
                {TRAILS[trail]?.icon}
              </span>
            )}
            {world.name}
          </span>
          {nextWorld && (
            <button
              type="button"
              className="icon-button"
              aria-label={`On to ${nextWorld.name}`}
              disabled={!canGoNext}
              onClick={() => setWorldId(nextWorld.id)}
            >
              ▶
            </button>
          )}
        </div>
        <div className="map__right">
          <button
            type="button"
            className="icon-button map__sound-button"
            aria-label={muted ? 'Sound on' : 'Sound off'}
            aria-pressed={!muted}
            onClick={onToggleSound}
          >
            <SpeakerIcon size={44} on={!muted} />
          </button>
          <button
            type="button"
            className="icon-button map__worlds-button"
            aria-label="All the worlds"
            onClick={onWorlds}
          >
            <WorldsIcon />
          </button>
          <div className="map__stars">★ {totalStars(profile.progress)}</div>
        </div>
      </div>

      {levels.map((level, i) => {
        const [x, y] = STOPS[i] ?? STOPS[STOPS.length - 1]!;
        const unlocked = isUnlocked(profile.progress, level.id, profile.unlockAll);
        const passed = isPassed(profile.progress, level.id);
        const isHere = level.id === here;
        const cls = [
          'stop',
          level.boss ? 'stop--boss' : '',
          passed ? 'stop--passed' : '',
          unlocked ? '' : 'stop--locked',
          isHere ? 'stop--here' : '',
        ].join(' ');
        return (
          <div key={level.id} className="stop-wrap" style={{ left: x, top: y }}>
            <button
              type="button"
              className={cls}
              disabled={!unlocked}
              aria-label={unlocked ? `Level ${level.id}` : `Level ${level.id}, locked`}
              onClick={() => onPlay(level.id)}
            >
              {unlocked ? level.id : <LockIcon />}
            </button>
            {passed && <Stars count={profile.progress[level.id]?.bestStars ?? 0} size={30} />}
            {level.boss && <div className="stop__label">{level.obstacle}</div>}
            {isHere && (
              <div className="map__hero">
                <Hero avatar={avatarForProfile(profile)} size={124} />
              </div>
            )}
          </div>
        );
      })}

      <div className="map__dock">
        <button
          type="button"
          className="dock-button"
          aria-label="Sticker book"
          onClick={() => onStickers(world.id)}
        >
          <BookIcon size={56} />
        </button>
        {onOpening && worldIndex === 0 && (
          <button
            type="button"
            className="dock-button"
            aria-label="How it began"
            onClick={onOpening}
          >
            <TwisterIcon />
          </button>
        )}
        <div className="dock-button dock-button--coins" aria-label={`${profile.coins} coins`}>
          <Coin size={40} />
          {profile.coins}
        </div>
      </div>

      {saveFailed && (
        <div className="save-warning">Progress can't be saved on this device right now.</div>
      )}
    </div>
  );
}

/** A little grinning twister: replays the story opening. */
function TwisterIcon() {
  return (
    <svg width={52} height={56} viewBox="0 0 52 56" aria-hidden>
      <path
        d="M4 6 Q26 0 48 6 Q44 18 36 24 Q38 32 30 38 Q32 46 26 52 Q22 46 22 40 Q14 34 16 26 Q6 18 4 6 Z"
        fill="#f2cc90"
        stroke="currentColor"
        strokeWidth={3}
        strokeLinejoin="round"
      />
      <path
        d="M10 13 Q26 18 42 12 M16 26 Q26 29 34 25"
        fill="none"
        stroke="#d49a68"
        strokeWidth={3}
        strokeLinecap="round"
      />
      <circle cx={20} cy={11} r={4} fill="#fff" stroke="currentColor" strokeWidth={2} />
      <circle cx={32} cy={11} r={4} fill="#fff" stroke="currentColor" strokeWidth={2} />
      <circle cx={21} cy={12} r={1.6} fill="currentColor" />
      <circle cx={31} cy={10} r={1.6} fill="currentColor" />
      <path
        d="M21 19 Q26 23 31 19"
        fill="none"
        stroke="currentColor"
        strokeWidth={2.4}
        strokeLinecap="round"
      />
    </svg>
  );
}

/** A folded paper map: opens the overview of all the worlds. */
function WorldsIcon() {
  return (
    <svg width={44} height={40} viewBox="0 0 44 40" aria-hidden>
      <path
        d="M3 7 L15 3 L29 7 L41 3 V33 L29 37 L15 33 L3 37 Z"
        fill="#f3e2b8"
        stroke="currentColor"
        strokeWidth={3}
        strokeLinejoin="round"
      />
      <path d="M15 3 V33 M29 7 V37" stroke="currentColor" strokeWidth={3} />
      <path
        d="M8 28 Q 14 18 22 22 T 36 12"
        fill="none"
        stroke="#c8553d"
        strokeWidth={3}
        strokeDasharray="3 4"
        strokeLinecap="round"
      />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg width={40} height={46} viewBox="0 0 40 46" aria-hidden>
      <path
        d="M10 20 V13 a10 10 0 0 1 20 0 V20"
        fill="none"
        stroke="currentColor"
        strokeWidth={5}
      />
      <rect x={4} y={20} width={32} height={24} rx={6} fill="currentColor" />
    </svg>
  );
}
