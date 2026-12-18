import { Dust } from '../../fx';
import { clamp01, easeIn, easeOut, lerp, since } from '../sceneKit';
import type { ObstacleProps } from '../types';
import { OPENING } from './layout';
import { Ball, BlownLeaves, CarryTwister, OrbitBall, Swirl } from './parts';

// The story opening's three shots, each drawn like an obstacle (see `content/cutscenes/opening.ts`):
// - the backyard: he kicks his ball, a gust blows leaves by (`gust`), a silly twister slides in
//   and grins (`storm`), then whooshes over and scoops him and the ball up (`scoop`);
// - the flight over the hills: it carries him along, spinning, his ball whirling round;
// - the old mine: it lowers him (`storm`), sets him down gently (`setdown`), spins away up out of
//   sight (`away`), and his ball drops down beside him (`bonk`).

/** How high the twister's foot is off the ground, carrying him: it lifts off once he's above `carry`. */
const footLift = (heroLift: number) => Math.max(0, heroLift - OPENING.carry);

const Y = OPENING.yard;
const BALL_R = 26;

/** A ball's arc from x0 to x1 over `ms`, `h` high at the middle, at progress `u`. */
const arc = (x0: number, x1: number, h: number, u: number) => ({
  x: lerp(x0, x1, u),
  y: -BALL_R - 4 * h * u * (1 - u),
});

/** Where his ball is in the backyard before the twister takes it. */
function yardBall(p: ObstacleProps) {
  const k = since(p, 'kick');
  if (!(k >= 0)) return { x: Y.ball, y: -BALL_R, spin: 0 };
  if (k < 650) return { ...arc(Y.ball, Y.bounce, 170, k / 650), spin: k * 0.9 };
  if (k < 1050)
    return { ...arc(Y.bounce, Y.rest, 60, (k - 650) / 400), spin: 585 - (k - 650) * 0.6 };
  return { x: Y.rest, y: -BALL_R, spin: 345 };
}

/** The twister's x and size in the backyard: it slides in, waits grinning, then comes for him. */
function yardTwister(p: ObstacleProps) {
  const st = since(p, 'storm');
  const sc = since(p, 'scoop');
  const s = 0.55 + 0.45 * easeOut(clamp01(st / 900));
  const waiting = lerp(Y.enter, Y.wait, easeOut(clamp01(st / 1000)));
  const x = sc >= 0 ? lerp(waiting, p.heroX, easeOut(clamp01(sc / 450))) : waiting;
  return { x, s };
}

export function YardBack(p: ObstacleProps) {
  const st = since(p, 'storm');
  const sc = since(p, 'scoop');
  const ball = yardBall(p);
  const tw = yardTwister(p);
  const foot = footLift(p.heroLift);
  return (
    <g>
      {!(sc >= 0) && <Ball x={ball.x} y={ball.y} spin={ball.spin} />}
      {st >= 0 && (
        <g>
          <CarryTwister
            x={tw.x}
            foot={foot}
            s={tw.s}
            t={p.t}
            rider={sc >= 0 ? p.heroLift - foot : undefined}
          />
          {foot === 0 && (
            <Dust x={tw.x} y={-4} dt={st % 500} ms={500} size={0.55 * tw.s} color="#c8d8a0" />
          )}
        </g>
      )}
      {sc >= 0 && <OrbitBall x={tw.x} lift={liftedBall(p, sc)} t={p.t} front={false} />}
    </g>
  );
}

/** The ball rises from the lawn into the twister as it scoops him up. */
function liftedBall(p: ObstacleProps, sc: number) {
  return lerp(-170, p.heroLift, easeOut(clamp01(sc / 500)));
}

export function YardFront(p: ObstacleProps) {
  const sc = since(p, 'scoop');
  const tw = yardTwister(p);
  return (
    <g>
      <BlownLeaves t={p.t} k={clamp01(since(p, 'gust') / 600)} />
      {sc >= 0 && (
        <g>
          <Swirl x={p.heroX} lift={p.heroLift} t={p.t} k={clamp01(sc / 300)} />
          <OrbitBall x={tw.x} lift={liftedBall(p, sc)} t={p.t} front />
        </g>
      )}
    </g>
  );
}

export function FlightBack(p: ObstacleProps) {
  return (
    <g>
      <CarryTwister
        x={p.heroX}
        foot={footLift(p.heroLift)}
        s={1}
        t={p.t}
        rider={p.heroLift - footLift(p.heroLift)}
      />
      <OrbitBall x={p.heroX} lift={p.heroLift} t={p.t} front={false} />
    </g>
  );
}

export function FlightFront(p: ObstacleProps) {
  return (
    <g>
      <Swirl x={p.heroX} lift={p.heroLift} t={p.t} />
      <OrbitBall x={p.heroX} lift={p.heroLift} t={p.t} front />
    </g>
  );
}

/** Where the twister is in the mine: over him, then spinning away up and off to the right. */
function landingTwister(p: ObstacleProps) {
  const away = since(p, 'away');
  const leave = clamp01(away / 900);
  // It stays where it set him down once it lets go.
  const at = away >= 0 ? p.heroAt(p.t - away) : { x: p.heroX, lift: p.heroLift };
  return {
    x: at.x + leave * 700,
    foot: footLift(at.lift) + easeIn(leave) * 600,
    s: 1 - 0.5 * leave,
    gone: leave >= 1,
    opacity: 1 - leave,
  };
}

/** His ball dropping down beside him after the twister has gone, with a bounce. */
function droppedBall(p: ObstacleProps) {
  const b = since(p, 'bonk');
  const x = OPENING.landing.ball;
  if (b < 450) return { x, y: lerp(-760, -BALL_R, easeIn(clamp01(b / 450))), spin: b * 0.5 };
  if (b < 800) return { ...arc(x, x + 30, 50, (b - 450) / 350), spin: 225 + (b - 450) * 0.3 };
  return { x: x + 30, y: -BALL_R, spin: 330 };
}

export function LandingBack(p: ObstacleProps) {
  const tw = landingTwister(p);
  const bonk = since(p, 'bonk');
  return (
    <g>
      {!tw.gone && (
        <g opacity={tw.opacity}>
          <CarryTwister
            x={tw.x}
            foot={tw.foot}
            s={tw.s}
            t={p.t}
            rider={since(p, 'away') >= 0 ? undefined : p.heroLift - tw.foot}
          />
          {!(bonk >= 0) && (
            <OrbitBall x={tw.x} lift={tw.foot + OPENING.carry} t={p.t} front={false} />
          )}
        </g>
      )}
      {bonk >= 0 && <Ball {...droppedBall(p)} />}
      <Dust x={p.heroX} y={-4} dt={since(p, 'setdown')} ms={600} size={0.7} color="#c9a26b" />
      <Dust
        x={OPENING.landing.ball + 10}
        y={-4}
        dt={bonk - 450}
        ms={450}
        size={0.35}
        color="#c9a26b"
      />
    </g>
  );
}

export function LandingFront(p: ObstacleProps) {
  const tw = landingTwister(p);
  const down = since(p, 'setdown');
  return (
    <g>
      <Swirl x={p.heroX} lift={p.heroLift} t={p.t} k={1 - clamp01(down / 400)} />
      {!tw.gone && !(since(p, 'bonk') >= 0) && (
        <g opacity={tw.opacity}>
          <OrbitBall x={tw.x} lift={tw.foot + OPENING.carry} t={p.t} front />
        </g>
      )}
    </g>
  );
}
