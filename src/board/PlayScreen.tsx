import { useEffect, useState } from 'react';
import { playSfx, playSting } from '../audio/engine';
import { MenuButton } from '../ui/MenuButton';
import { HomeIcon, SpeakerIcon } from '../ui/icons';
import { Board } from './Board';
import type { BoardKit } from './kit';
import { advance, openMoves, replay, tap, targets, type Match } from './match';
import { other, type Move, type Side } from './rules';
import { FlipIcon, UndoIcon } from './icons';

/** Between the jumps of a chain, and before the card at the end of a game. */
const STEP_MS = 280;
const END_CARD_MS = 1100;

interface Props<P> {
  kit: BoardKit<P>;
  start: Match<P>;
  muted: boolean;
  setMuted(muted: boolean): void;
  /** Called after every move and every undo. */
  onChange(match: Match<P>): void;
  onAgain(): void;
  onHome(): void;
}

/** A piece being moved by hand: where it was picked up and the jumps made so far. */
interface Held {
  from: number;
  steps: number[];
  /** Already held when this press began, so letting go here puts it down. */
  again: boolean;
}

export function PlayScreen<P>({
  kit,
  start,
  muted,
  setMuted,
  onChange,
  onAgain,
  onHome,
}: Props<P>) {
  const { rules, Piece } = kit;
  const [match, setMatch] = useState(start);
  const [held, setHeld] = useState<Held | null>(null);
  /** A move being shown, with the steps of its path already made. */
  const [sliding, setSliding] = useState<{ move: Move; done: number } | null>(null);
  const [choice, setChoice] = useState<Move[] | null>(null);
  const [flipped, setFlipped] = useState(false);
  const [shake, setShake] = useState<{ sq: number; n: number } | null>(null);
  const [card, setCard] = useState(false);
  const { outcome, legal, turn } = match;

  const finish = (move: Move) => {
    const next = advance(rules, match, move);
    setSliding(null);
    setMatch(next);
    onChange(next);
    const grew =
      rules.pieceAt(match.pos, move.from)?.kind !==
      rules.pieceAt(next.pos, move.path[move.path.length - 1]!)?.kind;
    if (next.outcome) playSting('win');
    else if (next.danger !== null) playSfx('alert');
    else if (grew) playSfx('sparkle');
    else if (move.takes.length > 0) playSfx('impact', { size: 0.4 });
    else playSfx('land', { size: 0.4 });
  };

  /** Plays a move, one jump at a time, from the step the piece has reached. */
  const make = (move: Move, done = 0) => {
    setHeld(null);
    setChoice(null);
    setShake(null);
    if (move.path.length - done <= 1) return finish(move);
    playSfx('jump', { size: 0.5 });
    setSliding({ move, done: done + 1 });
  };

  useEffect(() => {
    if (!sliding) return;
    const id = setTimeout(() => make(sliding.move, sliding.done), STEP_MS);
    return () => clearTimeout(id);
    // `make` only reads the match, which can't change while a move is being shown.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sliding]);

  useEffect(() => {
    if (!outcome) return;
    const id = setTimeout(() => setCard(true), END_CARD_MS);
    return () => clearTimeout(id);
  }, [outcome]);

  const busy = sliding !== null || outcome !== null;
  const open = held ? openMoves(legal, held.from, held.steps) : [];
  const mustTake = kit.mustTakeText !== undefined && legal.some((m) => m.takes.length > 0);

  /** Tries the held piece on a square; true if something happened. */
  const go = (h: Held, sq: number): boolean => {
    const result = tap(legal, h.from, h.steps, sq);
    if (result.kind === 'play') make(result.move, h.steps.length);
    else if (result.kind === 'choose') setChoice(result.moves);
    else if (result.kind === 'step') {
      playSfx('jump', { size: 0.5 });
      setHeld({ ...h, steps: result.steps, again: false });
    } else return false;
    return true;
  };

  const press = (sq: number) => {
    if (busy || choice) return;
    if (held && go(held, sq)) return;
    // Half way through a chain of jumps there's no putting the piece down (only undo).
    if (held && held.steps.length > 0) return;
    if (held?.from === sq) return setHeld({ ...held, again: true });
    if (rules.pieceAt(match.pos, sq)?.side !== turn) return setHeld(null);
    if (!legal.some((m) => m.from === sq)) {
      setHeld(null);
      return setShake({ sq, n: (shake?.n ?? 0) + 1 });
    }
    playSfx('tap');
    setShake(null);
    setHeld({ from: sq, steps: [], again: false });
  };

  const release = (from: number, to: number) => {
    if (busy || choice || !held || held.steps.length > 0 || held.from !== from) return;
    if (to !== from) go(held, to);
    else if (held.again) setHeld(null);
  };

  const putDown = () => {
    setHeld(null);
    setChoice(null);
  };

  const undo = () => {
    // Half way through a move, only that move is taken back.
    if (choice || (held && held.steps.length > 0)) return putDown();
    const back = replay(rules, match.moves.slice(0, -1));
    if (!back) return;
    putDown();
    setShake(null);
    setMatch(back);
    onChange(back);
  };

  // Show the piece where its jumps have taken it, with the jumped pieces already gone.
  const shown = sliding
    ? {
        from: sliding.move.from,
        steps: sliding.move.path.slice(0, sliding.done),
        move: sliding.move,
      }
    : held && { from: held.from, steps: held.steps, move: open[0] };
  const gone = shown?.move ? shown.move.takes.slice(0, shown.steps.length) : [];
  const at = shown?.steps.at(-1);
  const pieces =
    at === undefined
      ? match.pieces
      : match.pieces
          .filter((p) => !gone.includes(p.sq))
          .map((p) => (p.sq === shown!.from ? { ...p, sq: at } : p));

  const top: Side = flipped ? 0 : 1;
  const nameOf = (side: Side) => kit.sides[side];
  const seat = (side: Side) => {
    const on = !outcome && turn === side;
    return (
      <div className={on ? 'bg-seat bg-seat--on' : 'bg-seat'}>
        <div className="bg-seat__who">
          <Piece piece={{ side, kind: kit.crest }} size={84} />
          <span className="bg-seat__name">{nameOf(side)}</span>
        </div>
        <div className="bg-seat__taken">
          {match.taken[side].map((p, i) => (
            <span key={i}>
              <Piece piece={p} size={34} />
            </span>
          ))}
        </div>
        <div className="bg-seat__turn">{on ? 'Your turn!' : ''}</div>
      </div>
    );
  };

  return (
    <div className={`bg-play bg--${kit.theme}`}>
      <div className="bg-seats">
        {seat(top)}
        <div className="bg-say" role="status">
          {!outcome && match.danger !== null && kit.dangerText && (
            <span key={match.moves.length} className="bg-say__pop">
              {kit.dangerText}
            </span>
          )}
          {!outcome && mustTake && (
            <span key={match.moves.length} className="bg-say__pop">
              {kit.mustTakeText}
            </span>
          )}
        </div>
        {seat(other(top))}
      </div>

      <div className="bg-frame">
        <Board
          kit={kit}
          pieces={pieces}
          flipped={flipped}
          trail={match.last ? [match.last.from, ...match.last.path] : []}
          selected={at ?? held?.from ?? null}
          targets={held && !choice ? targets(open, held.steps) : new Set()}
          movers={mustTake && !held && !busy ? new Set(legal.map((m) => m.from)) : new Set()}
          danger={match.danger}
          shake={shake}
          onPress={press}
          onRelease={release}
        />
        {choice && (
          <div
            className="bg-choice"
            role="dialog"
            aria-label="Choose a piece"
            onClick={(e) => e.target === e.currentTarget && putDown()}
          >
            {choice.map((m) => (
              <button
                key={m.promo}
                type="button"
                className="bg-choice__piece"
                aria-label={m.promo}
                onClick={() => make(m)}
              >
                <Piece piece={{ side: turn, kind: m.promo! }} size={120} />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="bg-tools">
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
        <span className="bg-tools__gap" />
        <button
          type="button"
          className="icon-button"
          aria-label="Turn the board around"
          onClick={() => setFlipped(!flipped)}
        >
          <FlipIcon size={48} />
        </button>
        <button
          type="button"
          className="icon-button bg-tools__undo"
          aria-label="Take back a move"
          disabled={match.moves.length === 0 || busy}
          onClick={undo}
        >
          <UndoIcon size={56} />
        </button>
        {outcome && !card && (
          <button type="button" className="big-button bg-tools__again" onClick={onAgain}>
            Again
          </button>
        )}
      </div>

      {outcome && card && (
        <div className="bg-end">
          <div className="bg-end__card" role="dialog" aria-label="The end">
            <h2 className="bg-end__title">{kit.endings[outcome.reason]}</h2>
            <div className="bg-end__cast">
              {(outcome.winner === null ? ([0, 1] as const) : [outcome.winner]).map((side) => (
                <Piece key={side} piece={{ side, kind: kit.crest }} size={180} />
              ))}
            </div>
            <p className="bg-end__who">
              {outcome.winner === null
                ? 'It’s a tie! Good game!'
                : `${nameOf(outcome.winner)} wins!`}
            </p>
            <div className="bg-end__buttons">
              <button
                type="button"
                className="big-button big-button--quiet"
                onClick={() => setCard(false)}
              >
                See the board
              </button>
              <button type="button" className="big-button" onClick={onAgain} autoFocus>
                Play again ▶
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
