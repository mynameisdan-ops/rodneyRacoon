import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { playSfx, playSting } from '../../../audio/engine';
import { openOpponent, type Opponent } from '../../../board/brain';
import { EndCard } from '../../../board/EndCard';
import { FlipIcon, UndoIcon } from '../../../board/icons';
import type { TableLook } from '../../../board/kit';
import { other, type Side } from '../../../board/rules';
import type { Foe } from '../../../board/save';
import { Seat } from '../../../board/Seat';
import { createRng, randomSeed } from '../../../game/rng';
import type { PlayerView } from '../../../suite/contract';
import { HomeIcon, SpeakerIcon } from '../../../ui/icons';
import { MenuButton } from '../../../ui/MenuButton';
import { Die } from '../art/Pieces';
import { PACE } from '../logic/config';
import { pips } from '../logic/rules';
import {
  act,
  placeOf,
  replayLog,
  roll,
  stepKey,
  type Man,
  type Place,
  type Table,
} from '../logic/table';
import { answer } from '../logic/thinker';

/* The board's measures, in design units: a point is as wide as a touch target must be. */
const POINT = 72;
const BAR_W = 64;
const BOARD_H = 728;
const HALF_H = 300;
const MAN = 66;
const TRAY_X = POINT * 12 + BAR_W;
const TRAY_W = 84;

const makeWorker = () =>
  new Worker(new URL('../logic/brain.worker.ts', import.meta.url), { type: 'module' });

interface Props {
  look: TableLook;
  player: PlayerView;
  foe: Foe;
  start: Table;
  muted: boolean;
  setMuted(muted: boolean): void;
  /** Called after everything that happens; returns the coins earned, at the end of a game. */
  onChange(t: Table): number;
  onAgain(): void;
  onHome(): void;
}

/** Left edge of a point's column, seen from `bottom`'s side, and whether it's in the top half. */
function column(point: number, bottom: Side): { x: number; top: boolean } {
  // From the bottom side's seat its home is always at the lower right.
  const i = bottom === 0 ? point : 23 - point;
  const top = i >= 12;
  const col = top ? i - 12 : 11 - i;
  return { x: col * POINT + (col >= 6 ? BAR_W : 0), top };
}

/** Where a checker is drawn (its top left corner); tall stacks close up. */
function spot(side: Side, place: Place, n: number, height: number, bottom: Side) {
  if (place === 'bar') {
    // By the middle, each side's on its own half.
    const y = n * Math.min(46, 200 / Math.max(1, height));
    return {
      x: POINT * 6 + (BAR_W - MAN) / 2,
      y: side === bottom ? BOARD_H / 2 + 24 + y : BOARD_H / 2 - 24 - MAN - y,
    };
  }
  if (place === 'off') {
    const y = 12 + n * 15;
    return { x: TRAY_X + (TRAY_W - MAN) / 2, y: side === bottom ? BOARD_H - MAN - y : y };
  }
  const { x, top } = column(place, bottom);
  const gap = height > 1 ? Math.min(MAN - 6, (HALF_H - MAN - 14) / (height - 1)) : 0;
  const y = 4 + n * gap;
  return { x: x + (POINT - MAN) / 2, y: top ? y : BOARD_H - MAN - y };
}

const placeName = (place: Place, side: Side): string =>
  place === 'bar'
    ? 'the bar'
    : place === 'off'
      ? 'home'
      : `point ${side === 0 ? place + 1 : 24 - place}`;

export function TableScreen({
  look,
  player,
  foe,
  start,
  muted,
  setMuted,
  onChange,
  onAgain,
  onHome,
}: Props) {
  const [t, setT] = useState(start);
  const [held, setHeld] = useState<Place | null>(null);
  const [bottom, setBottom] = useState<Side>(foe?.side ?? 0);
  const [shake, setShake] = useState<{ place: Place; n: number } | null>(null);
  const [card, setCard] = useState(false);
  const [coins, setCoins] = useState(0);
  const [rng] = useState(() => createRng(randomSeed()));
  const { turn, outcome, rolled, legal } = t;
  const opening = t.log.length === 0;
  const rodneys = foe !== null && !outcome && !opening && turn !== foe.side;
  const mine = !rodneys && !outcome;

  const doIt = (action: string): Table | null => {
    const next = act(t, action);
    if (!next) return null;
    setT(next);
    setCoins(onChange(next));
    if (next.outcome) {
      playSting(foe && next.outcome.winner !== foe.side ? 'retry' : 'win');
    } else if (next.rolled && !rolled) playSfx('tally');
    else if (next.made > t.made) {
      const foeBar = (x: Table) => x.pos.bar[other(turn)];
      const home = next.pos.off[turn] > t.pos.off[turn];
      if (foeBar(next) > foeBar(t)) playSfx('impact', { size: 0.6 });
      else if (home) playSfx('star');
      else playSfx('land', { size: 0.4 });
    }
    return next;
  };

  const opponent = useRef<Opponent | null>(null);
  /** The rest of Rodney's turn, once he has thought. */
  const planned = useRef<string[]>([]);
  const plays = foe !== null;
  useEffect(() => {
    if (!plays) return;
    const o = openOpponent(answer, makeWorker);
    opponent.current = o;
    return () => o.close();
  }, [plays]);
  useEffect(() => {
    if (!rodneys) return;
    let live = true;
    let timer: ReturnType<typeof setTimeout>;
    const later = (ms: number, action: () => string) => {
      timer = setTimeout(() => doIt(action()), ms);
    };
    if (!rolled) later(PACE.roll, () => roll(t, rng));
    else if (legal.length === 0) later(t.made === 0 ? PACE.noMove : PACE.end, () => 'end');
    else if (t.made > 0 && planned.current.length > 0)
      later(PACE.step, () => planned.current.shift()!);
    else {
      const since = performance.now();
      void opponent.current!.ask({ moves: t.log, level: foe.level }).then((keys) => {
        if (!live) return;
        planned.current = keys.split(' ');
        later(Math.max(0, PACE.think - (performance.now() - since)), () =>
          planned.current.shift()!,
        );
      });
    }
    return () => {
      live = false;
      clearTimeout(timer);
    };
    // Once per position; everything else here follows from the table.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [t]);

  useEffect(() => {
    if (!outcome) return;
    const id = setTimeout(() => setCard(true), PACE.endCard);
    return () => clearTimeout(id);
  }, [outcome]);

  const from = (place: Place) => legal.filter((s) => placeOf(turn, s.from) === place);
  const targets = new Set(held === null ? [] : from(held).map((s) => placeOf(turn, s.to)));

  /** Moves the held checker to a place; true if it could. */
  const go = (place: Place): boolean => {
    if (held === null) return false;
    // Two dice can both take it off: use the smaller, which keeps the bigger for another.
    const s = from(held)
      .filter((x) => placeOf(turn, x.to) === place)
      .sort((a, b) => a.die - b.die)[0];
    if (!s) return false;
    const next = doIt(stepKey(s));
    // Keep hold of it while it can go on, so a second tap finishes the roll.
    const on = next?.legal.some((x) => placeOf(turn, x.from) === place && place !== 'off');
    setHeld(on ? place : null);
    return true;
  };

  const pressed = useRef<{ place: Place; again: boolean } | null>(null);
  const press = (place: Place) => {
    pressed.current = null;
    if (!mine || !rolled || go(place)) return;
    if (from(place).length > 0) {
      pressed.current = { place, again: held === place };
      if (held !== place) playSfx('tap');
      setShake(null);
      return setHeld(place);
    }
    setHeld(null);
    if (t.men.some((m) => m.side === turn && m.place === place) && place !== 'off')
      setShake({ place, n: (shake?.n ?? 0) + 1 });
  };
  const release = (place: Place) => {
    const down = pressed.current;
    pressed.current = null;
    if (!down) return;
    if (place !== down.place) go(place);
    else if (down.again) setHeld(null);
  };
  const placeAt = (e: PointerEvent): Place | null => {
    const el = document
      .elementFromPoint(e.clientX, e.clientY)
      ?.closest<HTMLElement>('[data-place]');
    const p = el?.dataset.place;
    return p === undefined ? null : p === 'bar' || p === 'off' ? p : Number(p);
  };

  const undo = () => {
    const back = replayLog(t.log.slice(0, -1));
    if (!back || t.made === 0) return;
    setHeld(null);
    setT(back);
    onChange(back);
  };

  const heights = new Map<string, number>();
  for (const m of t.men) {
    const key = `${m.side}/${m.place}`;
    heights.set(key, Math.max(heights.get(key) ?? 0, m.n + 1));
  }
  const heightOf = (side: Side, place: Place) => heights.get(`${side}/${place}`) ?? 0;
  const isTop = (m: Man) => m.n === heightOf(m.side, m.place) - 1;
  const ready = mine && rolled !== null;

  const button = (place: Place, style: CSSProperties, cls: string, owner?: Side) => {
    const men = ([0, 1] as const).flatMap((s) =>
      heightOf(s, place) > 0 ? [`${heightOf(s, place)} ${look.sides[s]}`] : [],
    );
    const lit = targets.has(place) && (owner === undefined || owner === turn);
    return (
      <button
        key={`${place}/${owner ?? ''}`}
        type="button"
        className={`${cls}${lit ? ' bk-place--target' : ''}`}
        style={style}
        data-place={place}
        data-sound="off"
        aria-label={[placeName(place, turn), ...men, ...(lit ? ['can move here'] : [])].join(', ')}
        onPointerDown={(e) => e.button === 0 && press(place)}
        onClick={(e) => {
          // Only the keyboard: a touch or mouse was handled as it landed.
          if (e.detail !== 0) return;
          press(place);
          release(place);
        }}
      />
    );
  };

  /** Each die as it fell, with the ones already played dimmed. */
  const left = [...t.dice];
  const shownDice = (
    rolled ? (rolled[0] === rolled[1] ? Array(4).fill(rolled[0]) : [...rolled]) : []
  ).map((value: number) => {
    const i = left.indexOf(value);
    if (i >= 0) left.splice(i, 1);
    return { value, used: i < 0 };
  });
  // The first roll is a die each; after that they're the turn's own color.
  const firstTurn = t.turns[0] + t.turns[1] === 0;
  const seat = (side: Side) => (
    <Seat
      look={look}
      player={player}
      foe={foe}
      side={side}
      on={!outcome && (opening ? side === (foe?.side ?? 0) : turn === side)}
    >
      <div className="bk-pips" aria-label={`${pips(t.pos, side)} steps to go`}>
        <look.Piece piece={{ side, kind: 'man' }} size={34} />
        <span>
          {pips(t.pos, side)}
          <small> to go</small>
        </span>
      </div>
    </Seat>
  );

  return (
    <div className="bg-play bg--backgammon">
      <div className="bg-seats bk-seats">
        {seat(other(bottom))}
        <div className="bk-tools">
          <MenuButton />
          <button type="button" className="icon-button" aria-label="Start screen" onClick={onHome}>
            <HomeIcon size={44} />
          </button>
          <button
            type="button"
            className="icon-button"
            aria-label={muted ? 'Sound on' : 'Sound off'}
            aria-pressed={!muted}
            onClick={() => setMuted(!muted)}
          >
            <SpeakerIcon size={44} on={!muted} />
          </button>
          <button
            type="button"
            className="icon-button"
            aria-label="Turn the board around"
            onClick={() => setBottom(other(bottom))}
          >
            <FlipIcon size={48} />
          </button>
        </div>
        {seat(bottom)}
      </div>

      <div className="bg-frame bk-frame">
        <div
          className="bk-board"
          onPointerUp={(e) => {
            const place = placeAt(e);
            if (place === null) pressed.current = null;
            else release(place);
          }}
          onPointerCancel={() => (pressed.current = null)}
        >
          <svg className="bk-felt" width={TRAY_X + TRAY_W} height={BOARD_H} aria-hidden>
            {Array.from({ length: 24 }, (_, point) => {
              const { x, top } = column(point, bottom);
              const base = top ? 0 : BOARD_H;
              const tip = top ? HALF_H - 10 : BOARD_H - HALF_H + 10;
              return (
                <path
                  key={point}
                  d={`M${x + 2} ${base} H${x + POINT - 2} L${x + POINT / 2} ${tip} Z`}
                  className={point % 2 ? 'bk-spike' : 'bk-spike bk-spike--light'}
                />
              );
            })}
          </svg>
          <div className="bk-bar" style={{ left: POINT * 6, width: BAR_W }} />
          <div className="bk-tray" style={{ left: TRAY_X, width: TRAY_W }} />
          {/* Whose home each tray is. */}
          {([0, 1] as const).map((side) => (
            <div
              key={side}
              className="bk-crest"
              style={{ left: TRAY_X + 8, [side === bottom ? 'bottom' : 'top']: 14 }}
            >
              <HomeIcon size={TRAY_W - 16} />
              <look.Piece piece={{ side, kind: 'man' }} size={TRAY_W - 34} />
            </div>
          ))}

          {Array.from({ length: 24 }, (_, point) => {
            const { x, top } = column(point, bottom);
            const style = { left: x, width: POINT, height: HALF_H, [top ? 'top' : 'bottom']: 0 };
            return button(point, style, top ? 'bk-place bk-place--top' : 'bk-place');
          })}
          {button(
            'bar',
            { left: POINT * 6, width: BAR_W, top: 0, height: BOARD_H },
            'bk-bar-button',
          )}
          {([0, 1] as const).map((side) =>
            button(
              'off',
              {
                left: TRAY_X,
                width: TRAY_W,
                height: BOARD_H / 2,
                [side === bottom ? 'bottom' : 'top']: 0,
              },
              'bk-place bk-place--tray',
              side,
            ),
          )}

          {t.men.map((m) => {
            const { x, y } = spot(m.side, m.place, m.n, heightOf(m.side, m.place), bottom);
            const own = m.side === turn;
            const up = own && isTop(m) && held === m.place;
            const can = ready && own && held === null && isTop(m) && from(m.place).length > 0;
            const shaking = shake?.place === m.place && own && isTop(m);
            return (
              <div
                key={m.id}
                className="bk-man"
                style={{ transform: `translate(${x}px, ${y}px)`, zIndex: up ? 40 : m.n + 2 }}
              >
                <div
                  key={shaking ? shake.n : 'still'}
                  className={[
                    'bg-piece__art',
                    up && 'bg-piece__art--up',
                    shaking && 'bg-piece__art--shake',
                    can && 'bk-man--can',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                >
                  <look.Piece piece={{ side: m.side, kind: 'man' }} size={MAN} />
                </div>
              </div>
            );
          })}

          <div className="bk-dice" key={rolled ? `r${t.turns[0]}/${t.turns[1]}` : 'none'}>
            {shownDice.map((d, i) => (
              <span
                key={i}
                className={d.used ? 'bk-die bk-die--used' : 'bk-die'}
                style={{ animationDelay: `${i * 70}ms` }}
              >
                <Die value={d.value} side={firstTurn ? (i === 0 ? 0 : 1) : turn} size={74} />
              </span>
            ))}
          </div>
          <div className="bk-act">
            {mine && !rolled && (
              <button
                type="button"
                className="big-button bk-go"
                onClick={() => doIt(roll(t, rng))}
                autoFocus
              >
                <Die value={5} side={opening ? 0 : turn} size={56} /> Roll!
              </button>
            )}
            {rolled && !outcome && legal.length === 0 && t.dice.length > 0 && (
              <span className="bg-say__pop bk-stuck">No move!</span>
            )}
            {ready && legal.length === 0 && (
              <button
                type="button"
                className="big-button bk-go"
                aria-label="Done"
                onClick={() => doIt('end')}
              >
                ✓
              </button>
            )}
            {ready && t.made > 0 && (
              <button
                type="button"
                className="icon-button bk-undo"
                aria-label="Take back a move"
                onClick={undo}
              >
                <UndoIcon size={50} />
              </button>
            )}
            {outcome && !card && (
              <button type="button" className="big-button bk-go" onClick={onAgain}>
                Again
              </button>
            )}
          </div>
        </div>
      </div>

      {outcome && card && (
        <EndCard
          look={look}
          player={player}
          foe={foe}
          outcome={outcome}
          coins={coins}
          onLook={() => setCard(false)}
          onAgain={onAgain}
        />
      )}
    </div>
  );
}
