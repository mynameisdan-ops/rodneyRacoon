import { askToLeave, onShellPause } from '../ui/leaveMenu';
import { useCallback, useEffect, useReducer, useRef, useState, type ReactNode } from 'react';
import { playSfx } from '../audio/engine';
import { useMusic } from '../audio/hooks';
import type { AvatarConfig } from '../art/hero/avatar';
import type { HeroPose } from '../art/hero/Hero';
import { getCutScene } from '../content/cutscenes';
import type { LevelDef } from '../content/levels';
import { worldSong } from '../content/music';
import { CONFIG } from '../game/config';
import type { Answer, PagePlan } from '../game/adaptive';
import { generatePage, type Problem } from '../game/problems';
import { createRng, randomSeed } from '../game/rng';
import { comboBonus } from '../game/rewards';
import { evaluatePage, type PageEvaluation } from '../game/scoring';
import { createSession, currentProblem, sessionReducer, type SessionState } from '../game/session';
import { Coin } from '../ui/icons';
import { BlockAid } from '../ui/BlockAid';
import { NumberPad, type PadKey } from '../ui/NumberPad';
import { TrailStrip } from '../ui/TrailStrip';

interface Props {
  level: LevelDef;
  avatar: AvatarConfig;
  /** Check answers once enough digits are typed, instead of waiting for Enter / ✓. */
  autoSubmit: boolean;
  /** Draw each problem as blocks (a parent setting). */
  blocks?: boolean;
  /** Seconds before the blocks appear. */
  blocksDelay?: number;
  /** Seconds on the clock (a parent can give a player more than the standard page). */
  pageSeconds: number;
  /** How many problems, how hard, and which missed facts to bring back (adaptive difficulty). */
  plan: PagePlan;
  onFinish: (evaluation: PageEvaluation, answers: Answer[]) => void;
  onQuit: () => void;
}

/** Pause on the finished page before moving to results, in ms. */
const FINISH_PAUSE_MS = 1300;
/** The clock ticks softly over the last few seconds. */
const LAST_TICKS = 5;

const PORTRAIT = '(orientation: portrait)';
const shouldAutoPause = () => document.hidden || window.matchMedia(PORTRAIT).matches;

export function PageScreen(props: Props) {
  const { level, avatar, pageSeconds, onQuit } = props;
  const [countdown, setCountdown] = useState<number>(CONFIG.countdownSeconds);
  // The world's theme without its tune, so it doesn't pull attention from the math.
  useMusic(worldSong(level.world), 'groove');

  useEffect(() => {
    playSfx(countdown > 0 ? 'count' : 'go');
    if (countdown <= 0) return;
    const id = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(id);
  }, [countdown]);

  if (countdown > 0) {
    return (
      <PageLayout
        level={level}
        avatar={avatar}
        onQuit={onQuit}
        pageSeconds={pageSeconds}
        secondsLeft={pageSeconds}
        running={false}
      >
        <div className="countdown" key={countdown}>
          {countdown}
        </div>
      </PageLayout>
    );
  }
  return <TimedPage {...props} />;
}

function TimedPage(props: Props) {
  const { level, avatar, autoSubmit, blocks = false, blocksDelay = 0 } = props;
  const { pageSeconds, plan, onFinish, onQuit } = props;
  const [problems] = useState<Problem[]>(() =>
    generatePage(
      level.skill,
      plan.count,
      createRng(randomSeed()),
      plan.difficulty,
      plan.weak,
      plan.mix,
    ),
  );
  const [startedAt] = useState(() => performance.now());
  const [state, dispatch] = useReducer(sessionReducer, startedAt, (t) =>
    createSession(problems, t, { autoSubmit }),
  );
  const [secondsLeft, setSecondsLeft] = useState<number>(pageSeconds);
  const done = state.phase === 'done';

  // Pausing: the clock stops, the problem is hidden, and it resumes only on Continue.
  // It pauses by itself when the app goes to the background or the tablet turns to portrait.
  const [pausedSince, setPausedSince] = useState<number | null>(() =>
    shouldAutoPause() ? performance.now() : null,
  );
  const pausedTotal = useRef(0);
  const paused = pausedSince !== null;

  const pause = useCallback(() => setPausedSince((p) => p ?? performance.now()), []);
  const resume = useCallback(() => {
    if (pausedSince === null || shouldAutoPause()) return;
    const ms = performance.now() - pausedSince;
    pausedTotal.current += ms;
    dispatch({ type: 'pausedFor', ms });
    setPausedSince(null);
  }, [pausedSince]);

  // The shell's "Back to the main menu?" card pauses the page too.
  useEffect(() => (done ? undefined : onShellPause((p) => p && pause())), [done, pause]);

  useEffect(() => {
    if (done) return;
    const onVisibility = () => document.hidden && pause();
    const portrait = window.matchMedia(PORTRAIT);
    const onOrientation = () => portrait.matches && pause();
    document.addEventListener('visibilitychange', onVisibility);
    portrait.addEventListener('change', onOrientation);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      portrait.removeEventListener('change', onOrientation);
    };
  }, [done, pause]);

  const remaining = useCallback(
    () => Math.max(0, pageSeconds - (performance.now() - startedAt - pausedTotal.current) / 1000),
    [startedAt, pageSeconds],
  );

  // Page clock.
  useEffect(() => {
    if (done || paused) return;
    const id = setInterval(() => {
      const left = remaining();
      setSecondsLeft(left);
      if (left <= 0) dispatch({ type: 'timeUp' });
    }, 100);
    return () => clearInterval(id);
  }, [done, paused, remaining]);

  // After a revealed answer, move on (the wait restarts after a pause).
  useEffect(() => {
    if (state.phase !== 'revealing' || paused) return;
    const id = setTimeout(
      () => dispatch({ type: 'advance', now: performance.now() }),
      CONFIG.revealMs,
    );
    return () => clearTimeout(id);
  }, [state.phase, state.index, paused]);

  // When the page ends, show it briefly, then report the result.
  useEffect(() => {
    if (!done) return;
    const evaluation = evaluatePage(state.results, problems.length, remaining(), pageSeconds);
    // Results line up with the problems they answer (unanswered ones have none).
    const answers = state.results.map((r, i) => ({ ...r, problem: problems[i]! }));
    const id = setTimeout(() => onFinish(evaluation, answers), FINISH_PAUSE_MS);
    return () => clearTimeout(id);
  }, [done, state.results, problems, remaining, pageSeconds, onFinish]);

  const playing = state.phase === 'playing';
  const handleKey = useCallback(
    (key: PadKey) => {
      if (paused) return;
      const now = performance.now();
      if (key === 'back') {
        if (playing) playSfx('erase');
        dispatch({ type: 'backspace' });
      } else if (key === 'enter') dispatch({ type: 'submit', now });
      else {
        // Each digit has its own note (the answer is checked with its own sound).
        if (playing) playSfx('key', { n: key });
        dispatch({ type: 'digit', digit: key, now });
      }
    },
    [paused, playing],
  );

  // An answer's sound: a chime that climbs with the streak, a soft "bwom", or the answer shown.
  const { feedback, combo } = state;
  useEffect(() => {
    if (!feedback) return;
    if (feedback.kind === 'correct') {
      playSfx('correct', { n: combo });
      if (comboBonus(combo) > 0) {
        playSfx('combo', { n: combo });
        playSfx('coin');
      }
    } else playSfx(feedback.kind === 'wrong' ? 'wrong' : 'reveal');
  }, [feedback, combo]);

  // Physical keyboard support.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat || e.ctrlKey || e.altKey || e.metaKey) return;
      if (/^[0-9]$/.test(e.key)) handleKey(Number(e.key));
      else if (e.key === 'Backspace') handleKey('back');
      else if (e.key === 'Enter') handleKey('enter');
      else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleKey]);

  const correct = state.results.filter((r) => r.correct).length;
  // Cheer at the end if the page is a pass (stars don't matter here, so time left is 0).
  const endPose: HeroPose | undefined = done
    ? evaluatePage(state.results, problems.length, 0).passed
      ? 'cheer'
      : 'idle'
    : undefined;
  useEffect(() => {
    if (endPose) playSfx(endPose === 'cheer' ? 'done' : 'timeUp');
  }, [endPose]);

  // A soft tick each second at the very end.
  const shownSeconds = Math.ceil(secondsLeft);
  const lastTick = useRef(0);
  useEffect(() => {
    if (done || paused || shownSeconds > LAST_TICKS || shownSeconds <= 0) return;
    if (lastTick.current === shownSeconds) return;
    lastTick.current = shownSeconds;
    playSfx('tick');
  }, [shownSeconds, done, paused]);

  return (
    <PageLayout
      level={level}
      avatar={avatar}
      onQuit={onQuit}
      pageSeconds={pageSeconds}
      onPause={done ? undefined : pause}
      secondsLeft={secondsLeft}
      running={!done && !paused}
      progress={correct / problems.length}
      feedback={state.feedback}
      combo={state.combo}
      endPose={endPose}
      counter={`${Math.min(state.index + 1, problems.length)} / ${problems.length}`}
      pad={<NumberPad onKey={handleKey} disabled={paused || state.phase !== 'playing'} />}
    >
      {paused ? (
        <div className="paused">
          <div className="paused__title">Paused</div>
          <div className="paused__buttons">
            <button type="button" className="big-button big-button--quiet" onClick={askToLeave}>
              Main menu
            </button>
            <button type="button" className="big-button" onClick={resume}>
              Continue ▶
            </button>
          </div>
        </div>
      ) : done ? (
        <div className="page-over">{state.timedOut ? "Time's up!" : 'Page done!'}</div>
      ) : (
        <ProblemView state={state} blocks={blocks} blocksDelay={blocksDelay} />
      )}
      {state.combo >= 3 && !done && !paused && <ComboBadge combo={state.combo} />}
    </PageLayout>
  );
}

/** "N in a row!", and at 5, 10, 15 in a row a burst that pays coins. */
function ComboBadge({ combo }: { combo: number }) {
  const bonus = comboBonus(combo);
  if (bonus === 0) {
    return (
      <div className="combo" key={`combo-${combo}`}>
        {combo} in a row!
      </div>
    );
  }
  return (
    <div className="combo combo--burst" key={`combo-${combo}`}>
      {combo} in a row! +{bonus} <Coin size={40} />
    </div>
  );
}

/**
 * A fraction drawn stacked (numerator over a bar over denominator) in a box no taller than
 * the problem's digits, so a fraction page never shifts the layout. Big, clear digits: the
 * small Unicode ½ glyphs are hard to read at a glance.
 */
function Fraction({ n, d }: { n: number; d: number }) {
  return (
    <span className="fraction" aria-label={`${n}/${d}`}>
      <span className="fraction__n">{n}</span>
      <span className="fraction__bar" />
      <span className="fraction__d">{d}</span>
    </span>
  );
}

function ProblemView(props: { state: SessionState; blocks: boolean; blocksDelay: number }) {
  const { state, blocks, blocksDelay } = props;
  const problem = currentProblem(state);
  if (!problem) return null;
  const fb = state.feedback;
  const boxClass = [
    'answer-box',
    state.phase === 'revealing' ? 'answer-box--reveal' : '',
    fb?.kind === 'wrong' ? 'answer-box--wrong' : '',
    state.input.length > 2 ? 'answer-box--3' : '',
  ].join(' ');
  // Size by the numbers on show (never the hidden answer, so the size gives nothing away).
  const shown = [problem.a, problem.unknown === 'b' ? problem.result : problem.b];
  const long = shown.join('').length >= 4;
  const box = (
    <span key={fb?.seq ?? 0} className={boxClass}>
      {state.input || ' '}
    </span>
  );

  return (
    <div className={blocks ? 'problem-area problem-area--blocks' : 'problem-area'}>
      <div className={long ? 'problem problem--long' : 'problem'} key={`problem-${state.index}`}>
        {problem.op === 'of' ? (
          <>
            <Fraction n={problem.a} d={problem.den ?? 1} />
            <span className="problem__op problem__of">of</span>
          </>
        ) : (
          <>
            <span>{problem.a}</span>
            <span className="problem__op">{problem.op}</span>
          </>
        )}
        {problem.unknown === 'b' ? box : <span>{problem.b}</span>}
        <span className="problem__op">=</span>
        {problem.unknown === 'result' ? box : <span>{problem.result}</span>}
      </div>
      {blocks && (
        <BlockAid key={`blocks-${state.index}`} problem={problem} delaySeconds={blocksDelay} />
      )}
      {fb?.kind === 'correct' && (
        <div className="cheer" key={`cheer-${fb.seq}`}>
          ✓
        </div>
      )}
      {state.phase === 'revealing' && <div className="reveal-note">It's {problem.answer}!</div>}
      {state.phase === 'playing' && state.misses > 0 && (
        <div className="retry-note">Try again!</div>
      )}
    </div>
  );
}

interface LayoutProps {
  level: LevelDef;
  avatar: AvatarConfig;
  onQuit: () => void;
  pageSeconds: number;
  /** Shows the pause button when set. */
  onPause?: () => void;
  secondsLeft: number;
  running: boolean;
  progress?: number;
  feedback?: SessionState['feedback'];
  combo?: number;
  endPose?: HeroPose;
  counter?: string;
  pad?: ReactNode;
  children: ReactNode;
}

function PageLayout({
  level,
  avatar,
  onQuit,
  pageSeconds,
  onPause,
  secondsLeft,
  running,
  progress = 0,
  feedback,
  combo,
  endPose,
  counter,
  pad,
  children,
}: LayoutProps) {
  const shown = Math.ceil(secondsLeft);
  const strip = {
    worldId: level.world,
    obstacle: getCutScene(level.id)?.obstacle,
    avatar,
    progress,
    elapsed: 1 - secondsLeft / pageSeconds,
    pageSeconds,
    feedback,
    running,
    endPose,
    combo,
  };
  return (
    <div className="page">
      <TrailStrip {...strip} />
      <div className="page__hud">
        <button type="button" className="icon-button" aria-label="Back to levels" onClick={onQuit}>
          ✕
        </button>
        {onPause && (
          <button type="button" className="icon-button" aria-label="Pause" onClick={onPause}>
            ⏸
          </button>
        )}
        <div className="page__level">Level {level.id}</div>
        {counter && <div className="page__counter">{counter}</div>}
        <div className={shown <= 10 && running ? 'timer timer--low' : 'timer'}>{shown}</div>
      </div>
      <div className="page__body">
        <div className="page__main">{children}</div>
        <div className="page__pad">{pad ?? <NumberPad onKey={() => {}} disabled />}</div>
      </div>
    </div>
  );
}
