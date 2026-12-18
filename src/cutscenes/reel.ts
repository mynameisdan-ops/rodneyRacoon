import { buildTimeline, type SceneScript, type Timeline } from './timeline';

/**
 * A reel: scenes (shots) played back to back on one real-time clock, with a whirl over each cut
 * (the story opening). Pure, like the timeline: any moment can be drawn exactly.
 */
export interface Reel {
  timelines: Timeline[];
  /** When each shot starts, in the reel's real time (ms). */
  starts: number[];
  realDuration: number;
}

/** How long the whirl over a cut lasts (ms): it covers the screen completely at the cut. */
export const CUT_MS = 560;

export function buildReel(shots: readonly { script: SceneScript }[]): Reel {
  const timelines = shots.map((s) => buildTimeline(s.script));
  const starts: number[] = [];
  let t = 0;
  for (const tl of timelines) {
    starts.push(t);
    t += tl.realDuration;
  }
  return { timelines, starts, realDuration: t };
}

export interface ReelFrame {
  /** The shot on screen. */
  shot: number;
  /** Real time inside that shot (ms). */
  real: number;
  /** How much of the screen the whirl over a cut covers, 0..1 (1 at the cut itself). */
  wipe: number;
}

/** What's on screen at the reel's real time `real`. */
export function reelAt(reel: Reel, real: number): ReelFrame {
  const r = Math.max(0, Math.min(real, reel.realDuration));
  let shot = 0;
  while (shot + 1 < reel.starts.length && r >= reel.starts[shot + 1]!) shot++;
  let wipe = 0;
  for (const cut of reel.starts.slice(1)) {
    wipe = Math.max(wipe, 1 - Math.abs(r - cut) / (CUT_MS / 2));
  }
  return { shot, real: r - reel.starts[shot]!, wipe };
}
