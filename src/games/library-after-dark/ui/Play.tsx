import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as RPointerEvent,
} from 'react';
import { Hero } from '../../../art/hero/Hero';
import { avatarForProfile } from '../../../art/hero/avatar';
import { playSfx } from '../../../audio/engine';
import { shellPaused } from '../../../ui/leaveMenu';
import { MenuButton } from '../../../ui/MenuButton';
import type { PlayerView } from '../../../suite/contract';
import { TOYS, type ToyId } from '../content/toys';
import { BookStand, Room, YarnBall } from '../art/Hall';
import { FLOOR, ROOMS } from '../art/rooms';
import { Toy } from '../art/Toys';
import { HALL_WIDTH, LAD } from '../logic/config';
import {
  accuse,
  answer,
  bookInReach,
  isMidnight,
  snap,
  step,
  toggleCross,
  toyInView,
  type Night,
} from '../logic/night';
import { Album } from './Album';
import { AlbumIcon, Arrow, BookIcon, CameraIcon, Clock, JumpIcon } from './Bits';
import { Reader } from './Reader';

const HERO_SIZE = 200;
/** The hero's feet in his 100×170 view, scaled to `HERO_SIZE`. */
const FEET_X = (52 / 170) * HERO_SIZE;
const FEET_Y = (163 / 170) * HERO_SIZE;
const TOY_SIZE = 150;

type Panel =
  { kind: 'read'; passage: string } | { kind: 'album' } | { kind: 'empty'; toy: ToyId } | null;

/** Hold-to-press button for the touch controls (works with several fingers at once). */
function HoldButton({
  label,
  className,
  onChange,
  children,
}: {
  label: string;
  className: string;
  onChange(down: boolean): void;
  children: React.ReactNode;
}) {
  const [down, setDown] = useState(false);
  const set = (v: boolean) => {
    setDown(v);
    onChange(v);
  };
  return (
    <button
      type="button"
      aria-label={label}
      className={down ? `${className} lad-pad--down` : className}
      onPointerDown={(e: RPointerEvent<HTMLButtonElement>) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        set(true);
      }}
      onPointerUp={() => set(false)}
      onPointerCancel={() => set(false)}
      onLostPointerCapture={() => set(false)}
      onContextMenu={(e) => e.preventDefault()}
      tabIndex={-1}
    >
      {children}
    </button>
  );
}

/** The halls: walking, jumping, photos, books, the album and the clock. */
export function Play({
  player,
  start,
  initialPanel = null,
  onCaught,
  onMidnight,
}: {
  player: PlayerView;
  start: Night;
  initialPanel?: Panel;
  onCaught(n: Night): void;
  onMidnight(n: Night): void;
}) {
  const [night, setNight] = useState(start);
  const nightRef = useRef(start);
  const [panel, setPanelState] = useState<Panel>(initialPanel);
  const panelRef = useRef<Panel>(initialPanel);
  const held = useRef({ left: false, right: false, keyLeft: false, keyRight: false });
  const jumpQueued = useRef(false);
  const [flash, setFlash] = useState(0);
  const [toast, setToast] = useState<{ text: string; id: number } | null>(null);
  const ended = useRef(false);

  const setPanel = (p: Panel) => {
    panelRef.current = p;
    setPanelState(p);
  };
  const commit = useCallback((n: Night) => {
    nightRef.current = n;
    setNight(n);
  }, []);
  const say = (text: string) => setToast({ text, id: Date.now() });

  // The game loop.
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    let stepT = 0;
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!panelRef.current && !document.hidden && !shellPaused() && !ended.current) {
        const h = held.current;
        const r = step(
          nightRef.current,
          { left: h.left || h.keyLeft, right: h.right || h.keyRight, jump: jumpQueued.current },
          dt,
        );
        jumpQueued.current = false;
        const ev = r.events;
        if (ev.jumped) playSfx('jump');
        if (ev.landed) playSfx('land', { size: 0.5 });
        if (ev.bumped) {
          playSfx('boing');
          setToast({ text: `Oof! −${LAD.cost.bump} minutes`, id: now });
        }
        if (ev.thrown) playSfx('whoosh', { size: 0.5 });
        if (r.night.hero.moving && r.night.hero.y === 0) {
          stepT += dt;
          if (stepT > 0.32) {
            stepT = 0;
            playSfx('steps');
          }
        }
        commit(r.night);
        if (isMidnight(r.night)) {
          ended.current = true;
          onMidnight(r.night);
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [commit, onMidnight]);

  const doSnap = useCallback(() => {
    const n = nightRef.current;
    if (panelRef.current || n.hero.stun > 0) return;
    setFlash((f) => f + 1);
    playSfx('reveal');
    const r = snap(n);
    if (r.toy) {
      playSfx('puff');
      const fresh = !n.photographed.includes(r.toy);
      say(
        fresh ? `Snap! ${TOYS[r.toy].name} is in the album.` : `Poof! ${TOYS[r.toy].name} ran off.`,
      );
      commit(r.night);
    } else say('No toy in front of you.');
  }, [commit]);

  const doRead = useCallback(() => {
    const b = bookInReach(nightRef.current);
    if (!b || panelRef.current) return;
    playSfx('reveal');
    setPanel({ kind: 'read', passage: b.passage });
  }, []);

  // The keyboard: arrows (or A/D) walk, Up (or W) jumps, Space snaps, Enter (or Down) reads,
  // L opens the album.
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (panelRef.current) return;
      const k = e.key;
      if (k === 'ArrowLeft' || k === 'a' || k === 'A') held.current.keyLeft = true;
      else if (k === 'ArrowRight' || k === 'd' || k === 'D') held.current.keyRight = true;
      else if (k === 'ArrowUp' || k === 'w' || k === 'W') {
        if (!e.repeat) jumpQueued.current = true;
      } else if (k === ' ') {
        if (!e.repeat) doSnap();
      } else if (k === 'Enter' || k === 'ArrowDown' || k === 's' || k === 'S') doRead();
      else if (k === 'l' || k === 'L') setPanel({ kind: 'album' });
      else return;
      e.preventDefault();
    };
    const up = (e: KeyboardEvent) => {
      const k = e.key;
      if (k === 'ArrowLeft' || k === 'a' || k === 'A') held.current.keyLeft = false;
      if (k === 'ArrowRight' || k === 'd' || k === 'D') held.current.keyRight = false;
    };
    const blur = () => {
      held.current = { left: false, right: false, keyLeft: false, keyRight: false };
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', blur);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', blur);
    };
  }, [doSnap, doRead]);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 1800);
    return () => window.clearTimeout(id);
  }, [toast]);

  const { hero } = night;
  const cam = Math.max(0, Math.min(HALL_WIDTH - 1280, hero.x - 640));
  const book = bookInReach(night);
  const inView = toyInView(night);
  const pose = hero.stun > 0 ? 'fall' : hero.y > 0 ? 'jump' : hero.moving ? 'walk' : 'idle';
  const roomNow = Math.min(ROOMS.length - 1, Math.floor(hero.x / LAD.hall.roomWidth));
  const visible = (x: number) => x > cam - 300 && x < cam + 1580;

  return (
    <div className="lad-play">
      <div className="lad-world" style={{ transform: `translate3d(${-cam}px, 0, 0)` }}>
        {ROOMS.map((_, r) =>
          visible(r * 1280 + 640) || Math.abs(r - roomNow) <= 1 ? <Room key={r} r={r} /> : null,
        )}
        {night.books.map((b) =>
          visible(b.x) ? (
            <button
              key={b.passage}
              type="button"
              className="lad-bookstand"
              style={{ left: b.x - 90, top: FLOOR - 200 }}
              onClick={() =>
                book?.passage === b.passage ? doRead() : say('Walk up to the book to read it.')
              }
              aria-label="A glowing book"
              disabled={b.read}
              tabIndex={-1}
            >
              <BookStand read={b.read} near={book?.passage === b.passage} />
            </button>
          ) : null,
        )}
        {night.toys.map((t) => {
          if (!visible(t.x)) return null;
          const poof = t.away > LAD.hall.poofSec - 0.7;
          if (t.away > 0 && !poof) return null;
          return (
            <div
              key={t.id}
              className={`lad-actor lad-actor--${t.id}`}
              style={{
                transform: `translate3d(${t.x - TOY_SIZE * 0.4}px, ${FLOOR - TOY_SIZE * 0.97}px, 0)`,
              }}
            >
              {poof ? (
                <div className="lad-poof" />
              ) : (
                <div className={inView?.id === t.id ? 'lad-toybob lad-toybob--seen' : 'lad-toybob'}>
                  <Toy toy={t.id} dark size={TOY_SIZE} facing={t.dir > 0 ? 'right' : 'left'} />
                </div>
              )}
            </div>
          );
        })}
        {night.balls.map((b, i) => (
          <div
            key={i}
            className="lad-ball"
            style={{ transform: `translate3d(${b.x - 26}px, ${FLOOR - 50}px, 0)` }}
          >
            <div className={b.dir > 0 ? 'lad-ball__spin' : 'lad-ball__spin lad-ball__spin--back'}>
              <YarnBall />
            </div>
          </div>
        ))}
        <div
          className={
            hero.safe > 0 && hero.stun === 0
              ? 'lad-actor lad-hero lad-hero--safe'
              : 'lad-actor lad-hero'
          }
          style={{
            transform: `translate3d(${hero.x - (hero.facing > 0 ? FEET_X : HERO_SIZE * (100 / 170) - FEET_X)}px, ${FLOOR - hero.y - FEET_Y}px, 0)`,
          }}
        >
          <Hero
            avatar={avatarForProfile(player)}
            pose={pose}
            size={HERO_SIZE}
            facing={hero.facing > 0 ? 'right' : 'left'}
          />
        </div>
      </div>

      {flash > 0 && <div key={flash} className="lad-flash" />}

      {/* The top bar. */}
      <div className="lad-hud">
        <MenuButton className="lad-btn lad-btn--small" />
        <Clock minute={night.minute} />
        <button
          type="button"
          className="lad-btn lad-hud__album"
          onClick={() => setPanel({ kind: 'album' })}
        >
          <AlbumIcon size={44} />
          <span>
            Clues {night.found}/{night.mystery.clues.length}
          </span>
        </button>
      </div>
      {toast && (
        <div key={toast.id} className="lad-toast">
          {toast.text}
        </div>
      )}

      {/* Touch controls: walk on the left, jump and camera on the right. */}
      <div className="lad-pads lad-pads--left">
        <HoldButton label="Walk left" className="lad-pad" onChange={(d) => (held.current.left = d)}>
          <Arrow dir="left" />
        </HoldButton>
        <HoldButton
          label="Walk right"
          className="lad-pad"
          onChange={(d) => (held.current.right = d)}
        >
          <Arrow dir="right" />
        </HoldButton>
      </div>
      {book && !panel && (
        <button type="button" className="lad-btn lad-btn--go lad-readbtn" onClick={doRead}>
          <BookIcon size={52} /> Read
        </button>
      )}
      <div className="lad-pads lad-pads--right">
        <HoldButton
          label="Jump"
          className="lad-pad"
          onChange={(d) => {
            if (d) jumpQueued.current = true;
          }}
        >
          <JumpIcon />
        </HoldButton>
        <HoldButton
          label="Take a photo"
          className={inView ? 'lad-pad lad-pad--camera lad-pad--ready' : 'lad-pad lad-pad--camera'}
          onChange={(d) => {
            if (d) doSnap();
          }}
        >
          <CameraIcon />
        </HoldButton>
      </div>

      {panel?.kind === 'read' && (
        <Reader
          passageId={panel.passage}
          difficulty={night.difficulty}
          clue={night.found < night.mystery.clues.length ? night.mystery.clues[night.found]! : null}
          onAnswer={(right) => {
            const n = answer(nightRef.current, panel.passage, right);
            commit(n);
            if (isMidnight(n)) {
              ended.current = true;
              onMidnight(n);
            }
          }}
          onClose={() => setPanel(null)}
        />
      )}
      {panel?.kind === 'album' && (
        <Album
          night={night}
          onCross={(id) => {
            playSfx('tap');
            commit(toggleCross(nightRef.current, id));
          }}
          onAccuse={(id) => {
            const n = accuse(nightRef.current, id);
            commit(n);
            if (n.won) {
              ended.current = true;
              onCaught(n);
            } else if (isMidnight(n)) {
              ended.current = true;
              onMidnight(n);
            } else {
              playSfx('boing');
              setPanel({ kind: 'empty', toy: id });
            }
          }}
          onClose={() => setPanel(null)}
        />
      )}
      {panel?.kind === 'empty' && (
        <div className="lad-overlay">
          <div className="lad-card-big">
            <div className="lad-open">
              <Toy toy={panel.toy} {...looks(night, panel.toy)} size={200} />
              <svg viewBox="0 0 120 80" width={160} className="lad-open__gears" aria-hidden>
                <circle
                  cx={40}
                  cy={40}
                  r={22}
                  fill="#c8a050"
                  stroke="#1a1220"
                  strokeWidth={4}
                  strokeDasharray="8 6"
                />
                <circle
                  cx={86}
                  cy={34}
                  r={14}
                  fill="#a8a8b8"
                  stroke="#1a1220"
                  strokeWidth={4}
                  strokeDasharray="6 5"
                />
              </svg>
            </div>
            <h2 className="lad-card-big__title">Only gears and springs!</h2>
            <p className="lad-card-big__text">
              Smudge is not inside {TOYS[panel.toy].name}. −{LAD.cost.wrongAccuse} minutes.
            </p>
            <button
              type="button"
              className="lad-btn lad-btn--go"
              autoFocus
              onClick={() => setPanel({ kind: 'album' })}
            >
              Keep looking ▶
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

const looks = (n: Night, id: ToyId) => {
  const t = n.mystery.toys.find((x) => x.id === id)!;
  return { keyColor: t.key, carry: t.carry, paint: t.paint };
};
