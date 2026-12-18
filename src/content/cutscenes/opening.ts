import type { OpeningPropId } from '../../art/obstacles/opening';
import type { BackdropId } from '../../art/worlds/registry';
import type { SceneStep } from '../../cutscenes/timeline';
import type { CutScene } from './types';

/**
 * The Long Way Home's story opening (decided Dec 18, 2026): a wordless scene before level 1 that
 * says why he starts so far from home. He's playing ball in his backyard when a silly cartoon
 * twister slides in, grins, and scoops him up; it spins him over the hills and sets him down
 * gently in the old mine shaft, where level 1 begins. It mirrors level 40, where a twister clears
 * and he is home. Never scary: the twister has a goofy face, he whoops as he spins, and his ball
 * comes along and lands beside him.
 *
 * Three shots, each a scene on its own backdrop (the art is in `art/obstacles/opening/`; shared
 * positions in its `layout.ts`), played back to back by `OpeningScreen` with a whirl of dust over
 * each cut. No caption: it needs no reading.
 */
export interface OpeningShot extends Omit<CutScene, 'obstacle'> {
  prop: OpeningPropId;
  backdrop: BackdropId;
}

/** He whirls round in the wind: `n` quick turns from `from` to `to` (x and lift), `ms` each. */
function spin(
  n: number,
  from: { x: number; lift: number },
  to: { x: number; lift: number },
  ms: number,
  expr: 'happy' | 'surprised' | 'shout' = 'happy',
): SceneStep[] {
  const steps: SceneStep[] = [];
  for (let i = 1; i <= n; i++) {
    const u = i / n;
    steps.push({ do: 'face', facing: i % 2 ? 'left' : 'right' });
    steps.push({
      do: 'move',
      x: Math.round(from.x + (to.x - from.x) * u),
      lift: Math.round(from.lift + (to.lift - from.lift) * u + (i % 2 ? 14 : -14)),
      ms,
      pose: 'fall',
      ease: 'linear',
      expr,
    });
  }
  return steps;
}

export const OPENING_SHOTS: OpeningShot[] = [
  // The backyard (layout: the ball at 540 bounces off toward the tree at 860 and rolls back to
  // 640; the twister slides in from 1500 to wait at 960, then comes for him at 560).
  {
    prop: 'yard',
    backdrop: 'backyard',
    anchor: 0,
    width: 1280,
    foreground: false,
    script: {
      startX: 330,
      steps: [
        { do: 'hold', pose: 'idle', ms: 400, expr: 'happy' },
        { do: 'walk', x: 470, ms: 450, expr: 'happy' },
        { do: 'prop', state: 'kick' },
        { do: 'hold', pose: 'leap', ms: 220, expr: 'happy' },
        { do: 'hold', pose: 'cheer', ms: 600, expr: 'happy' },
        { do: 'run', x: 560, ms: 350, expr: 'happy' },
        { do: 'prop', state: 'gust' },
        { do: 'hold', pose: 'idle', ms: 300, expr: 'calm' },
        { do: 'emote', emote: 'alert' },
        { do: 'hold', pose: 'brace', ms: 500, expr: 'surprised' },
        { do: 'prop', state: 'storm' },
        { do: 'camera', zoom: 1.08, ms: 600 },
        { do: 'hold', pose: 'brace', ms: 1100, expr: 'surprised' },
        { do: 'prop', state: 'scoop' },
        { do: 'camera', zoom: 1, ms: 400 },
        { do: 'hold', pose: 'brace', ms: 350, expr: 'surprised' },
        { do: 'move', x: 560, lift: 140, ms: 450, pose: 'fall', ease: 'out', expr: 'surprised' },
        ...spin(6, { x: 560, lift: 140 }, { x: 560, lift: 320 }, 170),
        { do: 'face', facing: 'right' },
        { do: 'move', x: 600, lift: 900, ms: 650, pose: 'fall', ease: 'in', expr: 'happy' },
      ],
    },
  },
  // Over the hills: the camera follows him right across, the twister's foot skimming the meadow.
  {
    prop: 'flight',
    backdrop: 'hills',
    anchor: 0,
    width: 2500,
    script: {
      startX: 250,
      steps: [
        { do: 'move', x: 250, lift: 300, ms: 1, pose: 'fall', expr: 'happy' },
        { do: 'prop', state: 'storm' },
        ...spin(12, { x: 250, lift: 300 }, { x: 2050, lift: 320 }, 250, 'shout'),
        { do: 'face', facing: 'right' },
        { do: 'move', x: 2150, lift: 900, ms: 500, pose: 'fall', ease: 'in', expr: 'happy' },
      ],
    },
  },
  // The old mine: down he comes, slower and slower, onto his feet; the twister spins away, his
  // ball drops beside him (at 760), and he looks round the mine and gets ready to go.
  {
    prop: 'landing',
    backdrop: 1,
    anchor: 0,
    width: 1280,
    foreground: false,
    script: {
      startX: 600,
      steps: [
        { do: 'move', x: 600, lift: 760, ms: 1, pose: 'fall', expr: 'happy' },
        { do: 'prop', state: 'storm' },
        ...spin(6, { x: 600, lift: 760 }, { x: 600, lift: 300 }, 220),
        ...spin(2, { x: 600, lift: 300 }, { x: 600, lift: 60 }, 420, 'surprised'),
        { do: 'face', facing: 'right' },
        { do: 'prop', state: 'setdown' },
        { do: 'move', x: 600, lift: 0, ms: 350, pose: 'idle', ease: 'out', expr: 'surprised' },
        { do: 'prop', state: 'away' },
        { do: 'hold', pose: 'idle', ms: 700, expr: 'surprised' },
        { do: 'emote', emote: 'sweat' },
        { do: 'prop', state: 'bonk' },
        { do: 'hold', pose: 'idle', ms: 900, expr: 'surprised' },
        { do: 'face', facing: 'left' },
        { do: 'hold', pose: 'idle', ms: 500, expr: 'calm' },
        { do: 'face', facing: 'right' },
        { do: 'hold', pose: 'idle', ms: 500, expr: 'calm' },
        { do: 'emote', emote: 'sparkle' },
        { do: 'hold', pose: 'cheer', ms: 1300, expr: 'determined' },
      ],
    },
  },
];
