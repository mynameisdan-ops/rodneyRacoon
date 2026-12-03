import { shellPaused } from '../../../ui/leaveMenu';
import { MenuButton } from '../../../ui/MenuButton';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { playSfx, playSting } from '../../../audio/engine';
import { Rodney, type RodneyPose } from '../../../art/rodney/Rodney';
import { Backdrop } from '../art/Backdrop';
import { blanketColor } from '../art/scenes';
import { Critter } from '../art/Critters';
import { Crumbs, SnackView } from '../art/Snack';
import { CN } from '../logic/config';
import {
  crunch,
  dismissWhy,
  drain,
  fitsLeft,
  newBoard,
  restartBoard,
  stepBy,
  tick,
  walkTo,
  type BoardSetup,
  type BoardState,
  type CrunchLog,
  type GameEvent,
  type Pos,
} from '../logic/play';
import { ruleSign, ruleWords } from '../logic/rules';
import { WhyCard } from './WhyCard';

/** Board layout on the 1280×800 stage. */
const GRID = { x: 130, y: 124, w: 170, h: 114 } as const;

const at = (p: Pos) => ({ x: GRID.x + p.c * GRID.w, y: GRID.y + p.r * GRID.h });

/** Sounds for what happened on the board. */
function playEvents(events: GameEvent[], s: BoardState) {
  for (const e of new Set(events)) {
    switch (e) {
      case 'step':
        playSfx('pad');
        break;
      case 'crunch':
        playSfx('crunch', { n: s.log.filter((l) => l.right).length });
        break;
      case 'yuck':
        playSfx('spit');
        break;
      case 'bump':
        playSfx('boing');
        break;
      case 'warn':
        playSfx('alert');
        break;
      case 'arrive':
      case 'hop':
        playSfx('hop');
        break;
      case 'cloud':
        playSfx('puff');
        break;
      case 'swap':
        playSfx('scurry');
        break;
      case 'clear':
        playSting('win');
        break;
      case 'snackBreak':
        playSting('retry');
        break;
    }
  }
}

function Heart({ full }: { full: boolean }) {
  return (
    <svg width={46} height={42} viewBox="0 0 46 42" aria-hidden>
      <path
        d="M23 39 C10 30 3 22 3 13 C3 6 8 2 14 2 C18 2 21 4 23 8 C25 4 28 2 32 2 C38 2 43 6 43 13 C43 22 36 30 23 39Z"
        fill={full ? '#e84a5f' : '#6a5a6a'}
        stroke="#1a1220"
        strokeWidth={3}
        strokeLinejoin="round"
      />
      {full && (
        <path
          d="M10 10 q3 -4 7 -3"
          fill="none"
          stroke="#ffb0ba"
          strokeWidth={3}
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}

function Cloud() {
  return (
    <svg viewBox="0 0 160 104" width="100%" height="100%" aria-hidden className="cn-cloud">
      <path
        d="M30 74 C14 74 12 52 28 48 C26 30 50 24 60 36 C66 20 96 20 100 38 C116 28 140 40 132 58 C150 62 146 84 126 82 C116 94 90 92 82 84 C70 94 42 92 30 74Z"
        fill="#9ac27a"
        opacity={0.88}
        stroke="#4a6a3a"
        strokeWidth={3}
        strokeLinejoin="round"
      />
      <path
        d="M48 52 q10 -8 20 0 M86 46 q10 -8 20 0"
        fill="none"
        stroke="#6a8a4a"
        strokeWidth={3}
        strokeLinecap="round"
      />
    </svg>
  );
}

interface Props {
  setup: BoardSetup;
  scene: number;
  scarf: string;
  label: string;
  onCleared(s: BoardState): void;
  onQuit(): void;
  onLog(entries: CrunchLog[]): void;
}

export function BoardScreen({ setup, scene, scarf, label, onCleared, onQuit, onLog }: Props) {
  const [state, setState] = useState(() => newBoard(setup));
  const ref = useRef(state);
  const [intro, setIntro] = useState(true);
  const logged = useRef(0);
  const reported = useRef(false);

  /** Applies an action, plays its sounds and reports new crunches. */
  const dispatch = useCallback(
    (fn: (s: BoardState) => BoardState) => {
      const [next, events] = drain(fn(ref.current));
      if (next === ref.current) return;
      if (events.length > 0) playEvents(events, next);
      if (next.log.length > logged.current) {
        onLog(next.log.slice(logged.current));
        logged.current = next.log.length;
      }
      ref.current = next;
      setState(next);
      if (next.phase === 'cleared' && !reported.current) {
        reported.current = true;
        onCleared(next);
      }
    },
    [onCleared, onLog],
  );

  // The rule card shows first; play starts on a tap or after a few seconds.
  useEffect(() => {
    if (!intro) return;
    const t = window.setTimeout(() => setIntro(false), 3500);
    return () => window.clearTimeout(t);
  }, [intro]);

  // The clock.
  useEffect(() => {
    if (intro || state.phase !== 'play') return;
    let last = performance.now();
    let raf = 0;
    const frame = (now: number) => {
      const dt = Math.min(100, now - last);
      last = now;
      if (!document.hidden && !shellPaused()) dispatch((s) => tick(s, dt));
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [intro, state.phase, dispatch]);

  // Keyboard: arrows or WASD to move, Space or Enter to crunch.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (intro) {
        if (e.key === ' ' || e.key === 'Enter') setIntro(false);
        return;
      }
      if (ref.current.why) {
        dispatch(dismissWhy);
        e.preventDefault();
        return;
      }
      const dirs: Record<string, [number, number]> = {
        ArrowLeft: [-1, 0],
        ArrowRight: [1, 0],
        ArrowUp: [0, -1],
        ArrowDown: [0, 1],
        a: [-1, 0],
        d: [1, 0],
        w: [0, -1],
        s: [0, 1],
      };
      const d = dirs[e.key];
      if (d) {
        e.preventDefault();
        dispatch((s) => stepBy(s, d[0], d[1]));
      } else if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        dispatch(crunch);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [intro, dispatch]);

  const tapSquare = (p: Pos) => {
    if (intro) return setIntro(false);
    const h = ref.current.hero;
    if (h.pos.c === p.c && h.pos.r === p.r && h.path.length === 0) dispatch(crunch);
    else dispatch((s) => walkTo(s, p));
  };

  const examples = useMemo(() => state.squares.filter((q) => q.fits).slice(0, 3), [state.rule]); // eslint-disable-line react-hooks/exhaustive-deps

  const h = state.hero;
  const pose: RodneyPose = h.mood !== 'idle' ? h.mood : h.path.length > 0 ? 'walk' : 'idle';
  const heroAt = at(h.pos);
  const left = fitsLeft(state);
  const under = state.squares[h.pos.r * CN.cols + h.pos.c]!;

  return (
    <div className="cn-board" style={{ ['--cn-check' as string]: blanketColor(scene) }}>
      <Backdrop scene={scene} />

      <header className="cn-banner">
        <div className="cn-hearts" aria-label={`${state.hearts} hearts`}>
          {Array.from({ length: CN.hearts }, (_, i) => (
            <Heart key={i} full={i < state.hearts} />
          ))}
        </div>
        <div className="cn-rule">
          <div className="cn-rule__sign">{ruleSign(state.rule)}</div>
          <div className="cn-rule__words">{ruleWords(state.rule)}</div>
        </div>
        <div className="cn-points" aria-label="points">
          {state.points}
        </div>
      </header>

      <div
        className="cn-blanket"
        style={{
          left: GRID.x - 14,
          top: GRID.y - 14,
          width: GRID.w * CN.cols + 28,
          height: GRID.h * CN.rows + 28,
        }}
      />

      {state.squares.map((q, i) => {
        const p = { c: i % CN.cols, r: Math.floor(i / CN.cols) };
        const { x, y } = at(p);
        const warn = state.warnings.some((w) => w.pos.c === p.c && w.pos.r === p.r);
        return (
          <button
            key={i}
            type="button"
            data-sound="off"
            className={`cn-square${warn ? ' cn-square--warn' : ''}`}
            style={{ left: x, top: y, width: GRID.w, height: GRID.h }}
            onPointerDown={() => tapSquare(p)}
            aria-label={q.eaten ? 'crumbs' : q.snack.text}
          >
            {q.eaten ? (
              <Crumbs />
            ) : (
              <span key={q.swaps} className={q.swaps ? 'cn-snack cn-snack--swapped' : 'cn-snack'}>
                <SnackView snack={q.snack} variant={(p.c + p.r) % 2} />
              </span>
            )}
          </button>
        );
      })}

      {state.clouds.map((c, i) => {
        const { x, y } = at(c.pos);
        return (
          <div
            key={`${c.pos.c}-${c.pos.r}-${i}`}
            className="cn-cloud-wrap"
            style={{ left: x, top: y, width: GRID.w, height: GRID.h }}
          >
            <Cloud />
          </div>
        );
      })}

      {state.warnings.map((w) => {
        const { x, y } = at(w.pos);
        return (
          <div key={w.id} className="cn-warn" style={{ left: x + GRID.w / 2 - 26, top: y - 6 }}>
            !
          </div>
        );
      })}

      <div
        className={`cn-hero${h.safeMs > 0 ? ' cn-hero--safe' : ''}`}
        style={{
          transform: `translate(${heroAt.x - 6}px, ${heroAt.y + GRID.h - 118}px)`,
          transitionDuration: h.mood === 'tumble' ? '450ms' : `${CN.stepMs}ms`,
        }}
      >
        <Rodney pose={pose} scarf={scarf} facing={h.facing > 0 ? 'right' : 'left'} size={120} />
      </div>

      {/* What Rodney stands on, so his body never hides the number. */}
      {!under.eaten && h.path.length === 0 && (
        <div
          className="cn-held"
          style={{ right: 1280 - (heroAt.x + GRID.w - 4), top: heroAt.y + GRID.h / 2 - 30 }}
        >
          {under.snack.text}
        </div>
      )}

      {state.critters.map((k) => {
        const { x, y } = at(k.pos);
        return (
          <div
            key={k.id}
            className="cn-critter"
            style={{
              transform: `translate(${x + GRID.w / 2 - 50}px, ${y + GRID.h - 100}px)`,
              transitionDuration: `${Math.min(400, k.stepMs * 0.5)}ms`,
            }}
          >
            <Critter kind={k.kind} facing={k.dir.c < 0 ? 'left' : 'right'} />
          </div>
        );
      })}

      <footer className="cn-footer">
        <button type="button" className="cn-btn cn-btn--small" onClick={onQuit} aria-label="Back">
          ◀
        </button>
        <MenuButton className="cn-btn cn-btn--small" />
        <div className="cn-footer__label">{label}</div>
        <div className="cn-left" aria-label={`${left} left`}>
          <span className="cn-left__icon" />
          {left}
        </div>
        <button
          type="button"
          data-sound="off"
          className="cn-btn cn-btn--crunch"
          onPointerDown={() => dispatch(crunch)}
        >
          Crunch!
        </button>
      </footer>

      {intro && (
        <div className="cn-overlay" onPointerDown={() => setIntro(false)}>
          <div className="cn-card cn-card--rule">
            <div className="cn-rule__sign cn-rule__sign--big">{ruleSign(state.rule)}</div>
            <div className="cn-rule__words">{ruleWords(state.rule)}</div>
            <div className="cn-examples">
              {examples.map((q, i) => (
                <div key={i} className="cn-example">
                  <SnackView snack={q.snack} variant={i} />
                </div>
              ))}
            </div>
            <div className="cn-card__go">
              <Rodney pose="wave" scarf={scarf} size={110} />
            </div>
          </div>
        </div>
      )}

      {state.why && <WhyCard why={state.why} onClose={() => dispatch(dismissWhy)} />}

      {state.phase === 'snackBreak' && (
        <div className="cn-overlay">
          <div className="cn-card">
            <Rodney pose="chew" scarf={scarf} size={180} />
            <h2 className="cn-card__title">Snack break!</h2>
            <button
              type="button"
              className="cn-btn cn-btn--go"
              onClick={() => {
                reported.current = false;
                dispatch(restartBoard);
              }}
            >
              Try again ▶
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
