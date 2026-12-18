import { useEffect, useMemo, useRef, useState } from 'react';
import { useMusic, useSceneSounds } from '../audio/hooks';
import type { AvatarConfig } from '../art/hero/avatar';
import { SAND, SAND_SHADE } from '../art/obstacles/canyon/kit';
import { circles } from '../art/obstacles/sceneKit';
import { INK } from '../art/style';
import { OPENING_SHOTS } from '../content/cutscenes/opening';
import { CutSceneView } from '../cutscenes/CutSceneView';
import { buildReel, reelAt, type Reel } from '../cutscenes/reel';
import { scriptTime, type Timeline } from '../cutscenes/timeline';
import { useSceneClock } from '../cutscenes/useSceneClock';

/**
 * The Long Way Home's story opening (`content/cutscenes/opening.ts`): three shots back to back,
 * backyard → over the hills → the old mine, with a whirl of dust over each cut. Wordless; Skip
 * jumps to the end. `onEnd` is called once, when it ends or is skipped (the save marks it seen).
 */
export function OpeningScreen({
  avatar,
  playLabel,
  onPlay,
  onMap,
  onEnd,
}: {
  avatar: AvatarConfig;
  /** The big button at the end ("Level 1 ▶" before the first page); none on a replay. */
  playLabel?: string;
  onPlay?: () => void;
  onMap: () => void;
  onEnd?: () => void;
}) {
  const reel = useOpeningReel();
  const [real, skip] = useSceneClock(reel.realDuration);
  const over = real >= reel.realDuration;
  const frame = reelAt(reel, real);
  useMusic(frame.shot < OPENING_SHOTS.length - 1 ? 'title' : 'world1', 'quiet');

  const ended = useRef(false);
  useEffect(() => {
    if (over && !ended.current) {
      ended.current = true;
      onEnd?.();
    }
  }, [over, onEnd]);

  return (
    <div className="scene-screen">
      <OpeningView reel={reel} avatar={avatar} real={real} />
      <ShotSounds key={frame.shot} timeline={reel.timelines[frame.shot]!} real={frame.real} />
      {!over && (
        <button type="button" className="scene-screen__skip" onClick={skip}>
          Skip ⏭
        </button>
      )}
      {over && (
        <div className="scene-screen__end">
          <div className="scene-screen__actions">
            <button type="button" className="big-button big-button--quiet" onClick={onMap}>
              Map
            </button>
            {playLabel && onPlay && (
              <button type="button" className="big-button" onClick={onPlay}>
                {playLabel}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function useOpeningReel(): Reel {
  return useMemo(() => buildReel(OPENING_SHOTS), []);
}

/** A shot's sounds (keyed by shot, so each starts listening from its own beginning). */
function ShotSounds({ timeline, real }: { timeline: Timeline; real: number }) {
  useSceneSounds(timeline, real);
  return null;
}

/** One frame of the opening at the reel's real time. */
export function OpeningView({
  reel,
  avatar,
  real,
}: {
  reel: Reel;
  avatar: AvatarConfig;
  real: number;
}) {
  const frame = reelAt(reel, real);
  const shot = OPENING_SHOTS[frame.shot]!;
  const timeline = reel.timelines[frame.shot]!;
  return (
    <div className="opening">
      <CutSceneView
        key={frame.shot}
        scene={shot}
        timeline={timeline}
        worldId={shot.backdrop}
        avatar={avatar}
        t={scriptTime(timeline, frame.real)}
      />
      {frame.wipe > 0 && <Whirl k={frame.wipe} t={real} />}
    </div>
  );
}

/** Puffs of dust that whirl in from the edges and cover the screen at `k` = 1 (over a cut). */
function Whirl({ k, t }: { k: number; t: number }) {
  const puffs = useMemo(() => {
    const list: { x: number; y: number; d: number }[] = [];
    for (let y = -380; y <= 1180; y += 170) {
      for (let x = -360; x <= 1640; x += 190) {
        list.push({ x: x + ((y / 170) % 2) * 95, y, d: Math.hypot(x - 640, y - 400) / 760 });
      }
    }
    return list;
  }, []);
  // The grid reaches past the screen so its turned corners still cover the screen's.
  // Puffs nearer the edges arrive first and leave last, so the middle opens and closes like a lens.
  const grow = (d: number) => Math.max(0, Math.min(1, (k - (1 - d) * 0.5) / 0.5));
  const spinDeg = (t / 6) % 360;
  return (
    <svg className="opening__whirl" viewBox="0 0 1280 800" aria-hidden>
      <g transform={`rotate(${spinDeg.toFixed(1)} 640 400)`}>
        <path
          d={circles(puffs.map((p) => ({ x: p.x, y: p.y, r: 205 * grow(p.d) })))}
          fill={SAND_SHADE}
        />
        <path
          d={circles(puffs.map((p) => ({ x: p.x - 18, y: p.y - 20, r: 180 * grow(p.d) })))}
          fill={SAND}
        />
        <g fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" opacity={k}>
          {[0, 120, 240].map((a) => (
            <path
              key={a}
              d="M640 400 m-60 0 a60 60 0 1 1 120 0 a120 120 0 1 1 -240 0 a200 200 0 1 1 400 0"
              transform={`rotate(${a} 640 400)`}
            />
          ))}
        </g>
      </g>
    </svg>
  );
}

/**
 * Dev-only: scrub through the opening (in the reel's real time) or play it; with `still` (ms)
 * it shows just that frame, for screenshots (`#scene-opening`, `#scene-opening-6000`).
 */
export function OpeningPreview({
  avatar,
  still,
  onClose,
}: {
  avatar: AvatarConfig;
  still?: number;
  onClose: () => void;
}) {
  const reel = useOpeningReel();
  const [real, setReal] = useState(still ?? 0);
  const [playing, setPlaying] = useState(0);
  if (playing) {
    return (
      <OpeningScreen
        key={playing}
        avatar={avatar}
        playLabel="Again ▶"
        onPlay={() => setPlaying(Date.now())}
        onMap={() => setPlaying(0)}
      />
    );
  }
  return (
    <div className="scene-preview">
      <OpeningView reel={reel} avatar={avatar} real={real} />
      {still === undefined && (
        <div className="scene-preview__bar">
          <button type="button" className="big-button big-button--quiet" onClick={onClose}>
            Back
          </button>
          <input
            type="range"
            aria-label="Opening time"
            min={0}
            max={reel.realDuration}
            step={10}
            value={real}
            onChange={(e) => setReal(Number(e.target.value))}
          />
          <span className="scene-preview__time">
            {(real / 1000).toFixed(2)}s / {(reel.realDuration / 1000).toFixed(1)}s
          </span>
          <button type="button" className="big-button" onClick={() => setPlaying(Date.now())}>
            Play
          </button>
        </div>
      )}
    </div>
  );
}
