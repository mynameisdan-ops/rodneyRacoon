import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { OPENING_PROPS } from '../../art/obstacles/opening';
import { OPENING } from '../../art/obstacles/opening/layout';
import { getBackdropArt } from '../../art/worlds/registry';
import { sceneCues } from '../../audio/cues';
import { buildReel, reelAt } from '../../cutscenes/reel';
import { buildTimeline, cameraFor, sampleTimeline } from '../../cutscenes/timeline';
import { SCENE_SOUNDS } from '../sounds';
import { OPENING_SHOTS } from './opening';

describe('the story opening', () => {
  const reel = buildReel(OPENING_SHOTS);

  it('runs 15 to 20 seconds, backyard → hills → the old mine', () => {
    expect(reel.realDuration).toBeGreaterThanOrEqual(15000);
    expect(reel.realDuration).toBeLessThanOrEqual(20000);
    expect(OPENING_SHOTS.map((s) => s.backdrop)).toEqual(['backyard', 'hills', 1]);
    expect(getBackdropArt('backyard').theme.kind).toBe('backyard');
    expect(getBackdropArt('hills').theme.kind).toBe('backyard');
  });

  it('is wordless and never scary: no caption, no big impact flash, no hit-stops', () => {
    for (const shot of OPENING_SHOTS) {
      const tl = buildTimeline(shot.script);
      expect(tl.captionAt).toBeNull();
      expect(tl.impacts.every((i) => i.size < 1)).toBe(true);
      expect(tl.shakes).toEqual([]);
      expect(tl.warps).toEqual([]);
      expect(tl.cutins).toEqual([]);
    }
  });

  it('ends with him on his feet in the mine, cheering, his ball beside him', () => {
    const last = OPENING_SHOTS[OPENING_SHOTS.length - 1]!;
    const tl = buildTimeline(last.script);
    const end = sampleTimeline(tl, tl.duration);
    expect(end.lift).toBe(0);
    expect(end.pose).toBe('cheer');
    expect(end.x).toBeGreaterThan(60);
    expect(end.x).toBeLessThan(last.width - 60);
    expect(Math.abs(OPENING.landing.ball - end.x)).toBeGreaterThan(100);
    expect(tl.propEvents.map((e) => e.state)).toEqual(['storm', 'setdown', 'away', 'bonk']);
  });

  it('leaves each shot by the top of the screen and starts the next up in the twister', () => {
    OPENING_SHOTS.forEach((shot, i) => {
      const tl = buildTimeline(shot.script);
      if (i < OPENING_SHOTS.length - 1) {
        expect(sampleTimeline(tl, tl.duration).lift).toBeGreaterThan(640);
      }
      if (i > 0) expect(sampleTimeline(tl, 1).lift).toBeGreaterThanOrEqual(OPENING.carry);
      // The camera stays inside the doubled backdrop tile.
      expect(cameraFor(sampleTimeline(tl, tl.duration).x, shot.width)).toBeLessThan(1280);
    });
  });

  it('gives every prop state a sound, and its cues stay inside each shot', () => {
    reel.timelines.forEach((tl, i) => {
      for (const e of tl.propEvents) expect(SCENE_SOUNDS.props, e.state).toHaveProperty(e.state);
      const cues = sceneCues(tl, SCENE_SOUNDS);
      expect(cues.length, `shot ${i}`).toBeGreaterThan(0);
      for (const c of cues) expect(c.at).toBeLessThanOrEqual(tl.realDuration);
    });
    // The twister sounds as it did at level 40: its `storm` is the wind.
    expect(reel.timelines[0]!.propEvents.map((e) => e.state)).toContain('storm');
  });

  it.each(OPENING_SHOTS.map((s, i) => [i, s] as const))(
    'shot %s: every frame draws without errors',
    (_, shot) => {
      const tl = buildTimeline(shot.script);
      const art = OPENING_PROPS[shot.prop];
      const heroAt = (time: number) => {
        const f = sampleTimeline(tl, time);
        return { x: f.x - shot.anchor, lift: f.lift };
      };
      for (let t = 0; t <= tl.duration + 500; t += 97) {
        const f = sampleTimeline(tl, t);
        const props = {
          t,
          state: f.propState,
          since: f.propSince,
          events: tl.propEvents,
          heroX: f.x - shot.anchor,
          heroLift: f.lift,
          heroAt,
        };
        const svg = renderToStaticMarkup(
          createElement(
            'svg',
            null,
            createElement(art.back, props),
            createElement(art.front, props),
          ),
        );
        expect(svg, `t=${t}`).not.toContain('NaN');
        expect(svg, `t=${t}`).not.toContain('Infinity');
      }
    },
  );
});

describe('reelAt', () => {
  const reel = buildReel(OPENING_SHOTS);

  it('finds the shot and its own time, and covers each cut with the whirl', () => {
    expect(reelAt(reel, 0)).toEqual({ shot: 0, real: 0, wipe: 0 });
    const cut = reel.starts[1]!;
    expect(reelAt(reel, cut - 1).shot).toBe(0);
    expect(reelAt(reel, cut)).toMatchObject({ shot: 1, real: 0, wipe: 1 });
    expect(reelAt(reel, cut - 100).wipe).toBeGreaterThan(0);
    expect(reelAt(reel, cut + 1000).wipe).toBe(0);
    const end = reelAt(reel, reel.realDuration + 500);
    expect(end.shot).toBe(OPENING_SHOTS.length - 1);
    expect(end.real).toBe(reel.timelines[end.shot]!.realDuration);
  });
});
