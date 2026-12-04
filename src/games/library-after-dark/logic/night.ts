import { createRng, type Rng } from '../../../game/rng';
import { passagesFor } from '../content/passages';
import type { ToyId } from '../content/toys';
import { HALL_WIDTH, LAD, minPerMs, type Difficulty } from './config';
import { planMystery, type Mystery } from './mystery';

/**
 * One night in the library: the hero, the toys, the yarn balls, the glowing books, the clues
 * found and the clock. Pure: `step` advances it by a slice of real time.
 */
export interface Book {
  /** The passage inside. */
  passage: string;
  x: number;
  read: boolean;
}

export interface ToyState {
  id: ToyId;
  x: number;
  dir: 1 | -1;
  /** Its patrol: one room. */
  min: number;
  max: number;
  /** Seconds until it comes back after a photo; 0 when it's out in the hall. */
  away: number;
  /** Seconds until it can roll another yarn ball. */
  throwIn: number;
}

export interface Ball {
  x: number;
  from: number;
  dir: 1 | -1;
}

export interface HeroState {
  x: number;
  /** Height above the floor. */
  y: number;
  vy: number;
  facing: 1 | -1;
  /** Seconds left sitting down after a bump. */
  stun: number;
  /** Seconds left safe from another bump. */
  safe: number;
  moving: boolean;
}

export interface Night {
  difficulty: Difficulty;
  seed: number;
  mystery: Mystery;
  /** Game minutes after noon: 21:00 to 24:00. */
  minute: number;
  hero: HeroState;
  toys: ToyState[];
  balls: Ball[];
  books: Book[];
  /** Clues found so far (the first `found` of `mystery.clues`). */
  found: number;
  booksRead: number;
  /** Right answers and wrong tries, for the parent's Progress tab. */
  right: number;
  wrong: number;
  photographed: ToyId[];
  /** Toys the child crossed off in the album. */
  crossed: ToyId[];
  /** Toys wrongly accused (opened, and empty). */
  opened: ToyId[];
  won: boolean;
}

export interface Input {
  left: boolean;
  right: boolean;
  /** Jump pressed since the last step. */
  jump: boolean;
}

export interface StepEvents {
  jumped: boolean;
  landed: boolean;
  bumped: boolean;
  thrown: boolean;
  back: boolean;
}

const room = (i: number) => i * LAD.hall.roomWidth;

/** Where books can sit: two shelves a room, but not right at the start. */
export const BOOK_SLOTS: readonly number[] = Array.from({ length: LAD.hall.rooms }, (_, r) => [
  room(r) + 330,
  room(r) + 930,
])
  .flat()
  .filter((x) => Math.abs(x - LAD.hall.startX) > 100);

function shuffle<T>(rng: Rng, items: readonly T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = rng.int(0, i);
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

/** Starts a night. `seen` passages are used last, so a child meets new ones first. */
export function newNight(
  difficulty: Difficulty,
  seed: number,
  seen: readonly string[] = [],
): Night {
  const rng = createRng(seed);
  const mystery = planMystery(difficulty, rng);
  const count = LAD.clues[difficulty] + LAD.extraBooks;
  const pool = shuffle(rng, passagesFor(difficulty));
  pool.sort((a, b) => Number(seen.includes(a.id)) - Number(seen.includes(b.id)));
  // Spread the books out: shuffle the slots, then keep them in hall order.
  const slots = shuffle(rng, BOOK_SLOTS)
    .slice(0, count)
    .sort((a, b) => a - b);
  const books = slots.map((x, i) => ({ passage: pool[i % pool.length]!.id, x, read: false }));
  // One toy a room (the front desk room has one only when five toys are out).
  const rooms = shuffle(rng, [1, 2, 3, 4, 0]).slice(0, mystery.toys.length);
  const toys: ToyState[] = mystery.toys.map((t, i) => {
    const r = rooms[i]!;
    const min = room(r) + 160;
    const max = room(r) + LAD.hall.roomWidth - 160;
    return {
      id: t.id,
      min,
      max,
      x: r === 0 ? max : min + rng.next() * (max - min),
      dir: rng.next() < 0.5 ? -1 : 1,
      away: 0,
      throwIn: 2 + rng.next() * 3,
    };
  });
  return {
    difficulty,
    seed,
    mystery,
    minute: LAD.startMin,
    hero: { x: LAD.hall.startX, y: 0, vy: 0, facing: 1, stun: 0, safe: 0, moving: false },
    toys,
    balls: [],
    books,
    found: 0,
    booksRead: 0,
    right: 0,
    wrong: 0,
    photographed: [],
    crossed: [],
    opened: [],
    won: false,
  };
}

export const minutesLeft = (n: Night): number => Math.max(0, LAD.endMin - n.minute);
export const isMidnight = (n: Night): boolean => n.minute >= LAD.endMin;

function bump(hero: HeroState, from: number): HeroState {
  const away = hero.x >= from ? 1 : -1;
  return {
    ...hero,
    x: Math.max(60, Math.min(HALL_WIDTH - 60, hero.x + away * 70)),
    vy: 0,
    y: 0,
    stun: LAD.hall.stunSec,
    safe: LAD.hall.stunSec + LAD.hall.safeSec,
    moving: false,
  };
}

/** Advances the night by `dt` seconds of play (call it only while the clock runs). */
export function step(n: Night, input: Input, dt: number): { night: Night; events: StepEvents } {
  const H = LAD.hall;
  const ev: StepEvents = {
    jumped: false,
    landed: false,
    bumped: false,
    thrown: false,
    back: false,
  };
  let hero = { ...n.hero };
  let minute = n.minute + dt * 1000 * minPerMs(n.difficulty);

  // The hero.
  hero.stun = Math.max(0, hero.stun - dt);
  hero.safe = Math.max(0, hero.safe - dt);
  const dir = hero.stun > 0 ? 0 : (input.right ? 1 : 0) - (input.left ? 1 : 0);
  if (dir !== 0) hero.facing = dir as 1 | -1;
  hero.moving = dir !== 0;
  hero.x = Math.max(60, Math.min(HALL_WIDTH - 60, hero.x + dir * H.speed * dt));
  if (input.jump && hero.y === 0 && hero.stun === 0) {
    hero.vy = H.jumpSpeed;
    ev.jumped = true;
  }
  if (hero.y > 0 || hero.vy > 0) {
    hero.vy -= H.gravity * dt;
    hero.y += hero.vy * dt;
    if (hero.y <= 0) {
      hero.y = 0;
      hero.vy = 0;
      ev.landed = true;
    }
  }

  // The toys.
  const speed = LAD.toySpeed[n.difficulty];
  const every = LAD.throwEvery[n.difficulty];
  const balls = n.balls
    .map((b) => ({ ...b, x: b.x + b.dir * LAD.ballSpeed * dt }))
    .filter((b) => Math.abs(b.x - b.from) < LAD.throwRange + 200 && b.x > 0 && b.x < HALL_WIDTH);
  const toys = n.toys.map((t0) => {
    const t = { ...t0 };
    if (t.away > 0) {
      t.away = Math.max(0, t.away - dt);
      if (t.away === 0) {
        // Back at the far end of its room from the hero.
        t.x = Math.abs(hero.x - t.min) > Math.abs(hero.x - t.max) ? t.min : t.max;
        t.dir = t.x === t.min ? 1 : -1;
        ev.back = true;
      }
      return t;
    }
    t.x += t.dir * speed * dt;
    if (t.x <= t.min) [t.x, t.dir] = [t.min, 1];
    if (t.x >= t.max) [t.x, t.dir] = [t.max, -1];
    t.throwIn = Math.max(0, t.throwIn - dt);
    const dx = hero.x - t.x;
    const inRoom = hero.x > t.min - 200 && hero.x < t.max + 200;
    if (
      every > 0 &&
      inRoom &&
      t.throwIn === 0 &&
      Math.abs(dx) < LAD.throwRange &&
      Math.abs(dx) > 220
    ) {
      t.dir = dx > 0 ? 1 : -1;
      balls.push({ x: t.x + t.dir * 50, from: t.x, dir: t.dir });
      t.throwIn = every;
      ev.thrown = true;
    }
    if (hero.safe === 0 && Math.abs(dx) < H.hitWidth && hero.y < H.hitHeight) {
      hero = bump(hero, t.x);
      t.dir = dx > 0 ? -1 : 1;
      ev.bumped = true;
    }
    return t;
  });
  const kept = balls.filter((b) => {
    if (hero.safe === 0 && Math.abs(b.x - hero.x) < 40 && hero.y < 45) {
      hero = bump(hero, b.x);
      ev.bumped = true;
      return false;
    }
    return true;
  });
  if (ev.bumped) minute += LAD.cost.bump;
  return {
    night: { ...n, hero, toys, balls: kept, minute: Math.min(LAD.endMin, minute) },
    events: ev,
  };
}

/** The unread book within reach of the hero, if any. */
export function bookInReach(n: Night): Book | null {
  let best: Book | null = null;
  for (const b of n.books) {
    const d = Math.abs(b.x - n.hero.x);
    if (!b.read && d <= LAD.hall.reach && (!best || d < Math.abs(best.x - n.hero.x))) best = b;
  }
  return best;
}

/** The nearest toy out in the hall in front of the hero and within the camera's reach. */
export function toyInView(n: Night): ToyState | null {
  let best: ToyState | null = null;
  for (const t of n.toys) {
    if (t.away > 0) continue;
    const dx = (t.x - n.hero.x) * n.hero.facing;
    if (dx < -40 || dx > LAD.hall.snapRange) continue;
    if (!best || Math.abs(t.x - n.hero.x) < Math.abs(best.x - n.hero.x)) best = t;
  }
  return best;
}

/** Takes a photo: the toy in view (if any) goes into the album and vanishes in a puff. */
export function snap(n: Night): { night: Night; toy: ToyId | null } {
  const t = toyInView(n);
  if (!t) return { night: n, toy: null };
  return {
    toy: t.id,
    night: {
      ...n,
      toys: n.toys.map((x) => (x.id === t.id ? { ...x, away: LAD.hall.poofSec } : x)),
      balls: n.balls.filter((b) => Math.abs(b.from - t.x) > 1),
      photographed: n.photographed.includes(t.id) ? n.photographed : [...n.photographed, t.id],
    },
  };
}

/**
 * The child answered a book's question. Right: the book is read and gives the next clue (or a
 * coin, once every clue is found). Wrong: a few minutes go by and the child tries again.
 */
export function answer(n: Night, passage: string, right: boolean): Night {
  if (!right)
    return {
      ...n,
      wrong: n.wrong + 1,
      minute: Math.min(LAD.endMin, n.minute + LAD.cost.wrongAnswer),
    };
  return {
    ...n,
    right: n.right + 1,
    booksRead: n.booksRead + 1,
    books: n.books.map((b) => (b.passage === passage ? { ...b, read: true } : b)),
    found: Math.min(n.mystery.clues.length, n.found + 1),
  };
}

export function toggleCross(n: Night, id: ToyId): Night {
  return {
    ...n,
    crossed: n.crossed.includes(id) ? n.crossed.filter((x) => x !== id) : [...n.crossed, id],
  };
}

/** Names a toy. Right: Smudge is caught. Wrong: it's opened (empty) and time goes by. */
export function accuse(n: Night, id: ToyId): Night {
  if (id === n.mystery.smudge) return { ...n, won: true };
  return {
    ...n,
    opened: n.opened.includes(id) ? n.opened : [...n.opened, id],
    crossed: n.crossed.includes(id) ? n.crossed : [...n.crossed, id],
    minute: Math.min(LAD.endMin, n.minute + LAD.cost.wrongAccuse),
  };
}

/** Stars for a catch: one for catching him, one for the first toy named, one for speed. */
export function nightStars(n: Night): number {
  if (!n.won) return 0;
  return 1 + (n.opened.length === 0 ? 1 : 0) + (minutesLeft(n) >= LAD.quickMin ? 1 : 0);
}

export function nightCoins(n: Night): number {
  const extra = Math.max(0, n.booksRead - n.mystery.clues.length) * LAD.coins.perBook;
  return n.won ? LAD.coins.catch + nightStars(n) * LAD.coins.perStar + extra : extra;
}
