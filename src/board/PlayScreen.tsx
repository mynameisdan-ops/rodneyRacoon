import { useEffect, useRef, useState } from 'react';
import { avatarForProfile } from '../art/hero/avatar';
import { Hero } from '../art/hero/Hero';
import { Rodney } from '../art/rodney/Rodney';
import { playSfx, playSting } from '../audio/engine';
import type { PlayerView } from '../suite/contract';
import { MenuButton } from '../ui/MenuButton';
import { HomeIcon, SpeakerIcon } from '../ui/icons';
import { Board } from './Board';
import { openOpponent, type Opponent } from './brain';
import { BOARD } from './config';
import { EndCard } from './EndCard';
import type { BoardKit } from './kit';
import { advance, openMoves, replay, tap, targets, type Match } from './match';
import { moveKey, other, type Move, type Side } from './rules';
import type { Foe } from './save';
import { Seat } from './Seat';
import { FlipIcon, UndoIcon } from './icons';

/** Between the jumps of a chain, and before the card at the end of a game. */
const STEP_MS = 280;
const END_CARD_MS = 1100;

interface Props<P> {
  kit: BoardKit<P>;
  player: PlayerView;
  foe: Foe;
  start: Match<P>;
  muted: boolean;
  setMuted(muted: boolean): void;
  /** Called after every move and every undo; returns the coins earned, at the end of a game. */
  onChange(match: Match<P>): number;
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
  player,
  foe,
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
  const [flipped, setFlipped] = useState(foe?.side === 1);
  const [shake, setShake] = useState<{ sq: number; n: number } | null>(null);
  const [card, setCard] = useState(false);
  const [coins, setCoins] = useState(0);
  const { outcome, legal, turn } = match;
  /** Rodney is to move. */
  const rodneys = foe !== null && !outcome && turn !== foe.side;

  const finish = (move: Move) => {
    const next = advance(rules, match, move);
    setSliding(null);
    setMatch(next);
    setCoins(onChange(next));
    const grew =
      rules.pieceAt(match.pos, move.from)?.kind !==
      rules.pieceAt(next.pos, move.path[move.path.length - 1]!)?.kind;
    if (next.outcome) {
      const { winner } = next.outcome;
      playSting(foe && winner !== foe.side ? 'retry' : 'win');
    } else if (next.danger !== null) playSfx('alert');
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

  // Rodney thinks in a worker that lives as long as the game.
  const opponent = useRef<Opponent | null>(null);
  const plays = foe !== null;
  useEffect(() => {
    if (!plays) return;
    const o = openOpponent(kit.brain, kit.makeWorker);
    opponent.current = o;
    return () => o.close();
  }, [plays, kit]);
  useEffect(() => {
    if (!rodneys) return;
    let live = true;
    let timer: ReturnType<typeof setTimeout>;
    const since = performance.now();
    void opponent.current!.ask({ moves: match.moves, level: foe.level }).then((key) => {
      const wait = Math.max(0, BOARD.pauseMs - (performance.now() - since));
      const move = legal.find((m) => moveKey(m) === key);
      if (live && move) timer = setTimeout(() => make(move), wait);
    });
    return () => {
      // The move was taken back (or the game left) while he was thinking.
      live = false;
      clearTimeout(timer);
    };
    // Asked once per position; everything else here follows from the match.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [match]);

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
    if (busy || rodneys || choice) return;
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

  // Against Rodney, back to the player's own last turn: his answer goes too.
  let backTo = match.moves.length - 1;
  if (foe && backTo % 2 !== foe.side) backTo--;

  const putDown = () => {
    setHeld(null);
    setChoice(null);
  };

  const undo = () => {
    // Half way through a move, only that move is taken back.
    if (choice || (held && held.steps.length > 0)) return putDown();
    const back = replay(rules, match.moves.slice(0, backTo));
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
  const seat = (side: Side) => {
    const isRodney = foe !== null && side !== foe.side;
    return (
      <Seat
        kit={kit}
        who={
          !foe ? (
            <Piece piece={{ side, kind: kit.crest }} size={84} />
          ) : isRodney ? (
            <Rodney size={88} />
          ) : (
            <Hero avatar={avatarForProfile(player)} pose="idle" size={106} pet={false} />
          )
        }
        name={!foe ? kit.sides[side] : isRodney ? 'Rodney' : player.name}
        taken={match.taken[side]}
        say={outcome || turn !== side ? null : isRodney ? 'Hmm…' : 'Your turn!'}
      />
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
          {!rodneys && !outcome && mustTake && (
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
          movers={
            mustTake && !held && !busy && !rodneys ? new Set(legal.map((m) => m.from)) : new Set()
          }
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
          disabled={backTo < 0 || busy}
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
        <EndCard
          kit={kit}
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
