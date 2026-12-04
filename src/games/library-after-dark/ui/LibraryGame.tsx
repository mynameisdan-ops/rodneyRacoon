import { useCallback, useEffect, useState } from 'react';
import { Hero } from '../../../art/hero/Hero';
import { avatarForProfile } from '../../../art/hero/avatar';
import { Rodney } from '../../../art/rodney/Rodney';
import { playSfx, playSting } from '../../../audio/engine';
import { useMusic } from '../../../audio/hooks';
import { randomSeed } from '../../../game/rng';
import type { GameProps } from '../../../suite/contract';
import { Coin, SpeakerIcon } from '../../../ui/icons';
import { Stars } from '../../../ui/Stars';
import { TOYS, TOY_IDS } from '../content/toys';
import { Room } from '../art/Hall';
import { Smudge } from '../art/Smudge';
import { Toy } from '../art/Toys';
import { LAD, clockText, type Difficulty } from '../logic/config';
import {
  accuse,
  answer,
  minutesLeft,
  newNight,
  nightCoins,
  nightStars,
  snap,
  type Night,
} from '../logic/night';
import { afterNight, difficultyFor, summary, type LibrarySave } from '../logic/progress';
import { Play } from './Play';
import './lad.css';

/** Dev-only (`#demo/library/<screen>`): open a screen straight away. */
export interface LibraryDevStart {
  screen: 'intro' | 'play' | 'read' | 'album' | 'caught' | 'midnight';
  difficulty?: Difficulty;
}

type Phase =
  | { kind: 'title' }
  | { kind: 'intro'; night: Night }
  | { kind: 'play'; night: Night; panel?: 'read' | 'album' }
  | { kind: 'caught'; night: Night; coins: number }
  | { kind: 'midnight'; night: Night; coins: number };

const DIFF_LABEL: Record<Difficulty, string> = { easy: 'Easy', medium: 'Medium', hard: 'Hard' };

/** A night part-way through, for the dev pages. */
function devNight(d: Difficulty, screen: LibraryDevStart['screen']): Night {
  let n = newNight(d, 11);
  if (screen === 'intro') return n;
  const first = n.toys[0]!;
  n = snap({ ...n, hero: { ...n.hero, x: first.x - 200, facing: 1 } }).night;
  n = snap({ ...n, hero: { ...n.hero, x: n.toys[1]!.x - 200, facing: 1 } }).night;
  n = answer(n, n.books[0]!.passage, true);
  n = { ...n, hero: { ...n.hero, x: n.books[1]!.x - 60 }, minute: LAD.startMin + 52 };
  if (screen === 'caught') return accuse({ ...n, minute: LAD.startMin + 95 }, n.mystery.smudge);
  if (screen === 'midnight') return { ...n, minute: LAD.endMin };
  return n;
}

export default function LibraryGame(
  props: GameProps<LibrarySave> & { devStart?: LibraryDevStart },
) {
  const { player, save, update, earn, devStart } = props;
  const difficulty = devStart?.difficulty ?? difficultyFor(save, player.age);
  const [phase, setPhase] = useState<Phase>(() => {
    if (!devStart) return { kind: 'title' };
    const n = devNight(difficulty, devStart.screen);
    switch (devStart.screen) {
      case 'intro':
        return { kind: 'intro', night: n };
      case 'caught':
        return { kind: 'caught', night: n, coins: nightCoins(n) };
      case 'midnight':
        return { kind: 'midnight', night: n, coins: 0 };
      case 'read':
      case 'album':
        return { kind: 'play', night: n, panel: devStart.screen };
      default:
        return { kind: 'play', night: n };
    }
  });
  useMusic('library', phase.kind === 'play' ? 'quiet' : 'groove');

  const begin = () => {
    playSfx('go');
    setPhase({ kind: 'intro', night: newNight(difficulty, randomSeed(), save.seen) });
  };

  const end = useCallback(
    (n: Night) => {
      const coins = earn(nightCoins(n));
      const read = n.books.filter((b) => b.read).map((b) => b.passage);
      if (!devStart) update((s) => afterNight(s, n, read));
      if (n.won) {
        playSting('win');
        setPhase({ kind: 'caught', night: n, coins });
      } else {
        playSting('retry');
        setPhase({ kind: 'midnight', night: n, coins });
      }
    },
    [earn, update, devStart],
  );

  return (
    <div className="lad-root">
      {phase.kind === 'title' && <Title {...props} difficulty={difficulty} onStart={begin} />}
      {phase.kind === 'intro' && (
        <Intro
          night={phase.night}
          onGo={() => {
            playSfx('go');
            setPhase({ kind: 'play', night: phase.night });
          }}
        />
      )}
      {phase.kind === 'play' && (
        <Play
          player={player}
          start={phase.night}
          initialPanel={
            phase.panel === 'album'
              ? { kind: 'album' }
              : phase.panel === 'read'
                ? { kind: 'read', passage: phase.night.books[1]!.passage }
                : null
          }
          onCaught={end}
          onMidnight={end}
        />
      )}
      {phase.kind === 'caught' && (
        <Caught
          {...props}
          night={phase.night}
          coins={phase.coins}
          onDone={() => setPhase({ kind: 'title' })}
        />
      )}
      {phase.kind === 'midnight' && (
        <Midnight
          night={phase.night}
          coins={phase.coins}
          onDone={() => setPhase({ kind: 'title' })}
        />
      )}
    </div>
  );
}

function Title({
  player,
  save,
  saveFailed,
  muted,
  setMuted,
  exit,
  difficulty,
  onStart,
}: GameProps<LibrarySave> & { difficulty: Difficulty; onStart(): void }) {
  const { stars, maxStars } = summary(save);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter') onStart();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onStart]);
  return (
    <div className="lad-screen lad-title">
      <Room r={0} sign={false} />
      <div className="lad-dim" />
      <button
        type="button"
        className="lad-btn lad-btn--small lad-title__home"
        onClick={exit}
        aria-label="Home"
      >
        ⌂
      </button>
      <button
        type="button"
        className="lad-btn lad-btn--small lad-title__mute"
        onClick={() => setMuted(!muted)}
        aria-label="Sound"
      >
        <SpeakerIcon on={!muted} size={44} />
      </button>
      <h1 className="lad-logo">
        <span>Library</span> <span>After Dark</span>
      </h1>
      <div className="lad-title__toys">
        {TOY_IDS.map((id, i) => (
          <div key={id} className="lad-title__toy" style={{ animationDelay: `${i * 0.3}s` }}>
            <Toy toy={id} dark size={120} facing={i < 2 ? 'right' : 'left'} />
          </div>
        ))}
      </div>
      <div className="lad-title__cast">
        <Hero avatar={avatarForProfile(player)} pose="idle" size={230} />
        <Rodney pose="wave" scarf={player.color} size={140} />
      </div>
      <div className="lad-title__smudge">
        <Smudge size={170} facing="left" />
      </div>
      <div className="lad-title__info">
        <span className="lad-chip">{DIFF_LABEL[difficulty]}</span>
        <span className="lad-chip">
          ★ {stars} / {maxStars}
        </span>
        {save.catches > 0 && <span className="lad-chip">Caught: {save.catches}</span>}
      </div>
      <button type="button" className="lad-btn lad-btn--go lad-title__play" onClick={onStart}>
        Start ▶
      </button>
      {saveFailed && (
        <div className="lad-savefail">Progress can't be saved on this device right now.</div>
      )}
    </div>
  );
}

function Intro({ night, onGo }: { night: Night; onGo(): void }) {
  const easy = night.difficulty === 'easy';
  return (
    <div className="lad-screen">
      <Room r={0} />
      <div className="lad-dim" />
      <div className="lad-brief">
        <div className="lad-brief__cast">
          <Rodney pose="idle" size={150} />
          <Smudge size={180} />
        </div>
        <div className="lad-brief__text">
          <h2>Smudge is in the library!</h2>
          <p>
            At midnight he will pour his vanishing ink on every book.{' '}
            {easy ? '' : 'All the words will disappear! '}
            He is hiding inside one of the wind-up toys.
          </p>
          <ol className="lad-brief__steps">
            <li>
              <span className="lad-brief__n">1</span> Read the glowing books to find{' '}
              {night.mystery.clues.length} clues.
            </li>
            <li>
              <span className="lad-brief__n">2</span> Take a photo of each toy to see it up close.
            </li>
            <li>
              <span className="lad-brief__n">3</span> Open the album and pick the toy that fits
              every clue.
            </li>
          </ol>
          <p className="lad-brief__keys">
            Keys: arrows walk, Up jumps, Space takes a photo, Enter reads.
          </p>
        </div>
        <div className="lad-brief__toys">
          {night.mystery.toys.map((t) => (
            <div key={t.id} className="lad-brief__toy">
              <Toy toy={t.id} dark size={110} />
              <span>{TOYS[t.id].name}</span>
            </div>
          ))}
        </div>
        <button type="button" className="lad-btn lad-btn--go" onClick={onGo} autoFocus>
          It's {clockText(night.minute)} PM. Go! ▶
        </button>
      </div>
    </div>
  );
}

function Caught({
  player,
  night,
  coins,
  onDone,
}: GameProps<LibrarySave> & { night: Night; coins: number; onDone(): void }) {
  const t = night.mystery.toys.find((x) => x.id === night.mystery.smudge)!;
  const stars = nightStars(night);
  return (
    <div className="lad-screen lad-end">
      <Room r={0} />
      <div className="lad-end__stage">
        <div className="lad-end__toy">
          <Toy toy={t.id} keyColor={t.key} carry={t.carry} paint={t.paint} size={170} />
        </div>
        <div className="lad-end__pop">
          <Smudge mood="caught" size={220} />
        </div>
        <Hero avatar={avatarForProfile(player)} pose="cheer" size={230} />
        <Rodney pose="cheer" scarf={player.color} size={140} />
      </div>
      <div className="lad-card-big lad-end__card">
        <h2 className="lad-card-big__title">Caught you, Smudge!</h2>
        <p className="lad-card-big__text">
          He was hiding in {TOYS[t.id].name}. The books are safe, with {minutesLeft(night)} minutes
          to spare!
        </p>
        <Stars count={stars} size={56} />
        <div className="lad-end__coins">
          <Coin size={44} /> +{coins}
        </div>
        <button type="button" className="lad-btn lad-btn--go" onClick={onDone} autoFocus>
          OK ▶
        </button>
      </div>
    </div>
  );
}

function Midnight({ night, coins, onDone }: { night: Night; coins: number; onDone(): void }) {
  const t = night.mystery.toys.find((x) => x.id === night.mystery.smudge)!;
  return (
    <div className="lad-screen lad-end">
      <Room r={0} />
      <div className="lad-dim" />
      <div className="lad-end__stage">
        <div className="lad-end__run">
          <Smudge size={200} facing="left" />
        </div>
      </div>
      <div className="lad-card-big lad-end__card">
        <h2 className="lad-card-big__title">Bong! Midnight!</h2>
        <p className="lad-card-big__text">
          Smudge hopped out of {TOYS[t.id].name} and ran for the window. He tripped and spilled his
          ink on the floor, so the books are safe! Rodney mopped it up. Try again to catch him?
        </p>
        <div className="lad-end__reveal">
          <Toy toy={t.id} keyColor={t.key} carry={t.carry} paint={t.paint} size={140} />
        </div>
        {coins > 0 && (
          <div className="lad-end__coins">
            <Coin size={44} /> +{coins}
          </div>
        )}
        <button type="button" className="lad-btn lad-btn--go" onClick={onDone} autoFocus>
          OK ▶
        </button>
      </div>
    </div>
  );
}
