import { createRng, randomSeed } from '../game/rng';
import { BOARD, type Level, type Skill } from './config';
import { replay } from './match';
import { moveKey, type BoardRules } from './rules';
import { think, type Thinker } from './search';

/** Everything the computer needs to play one game on the 8×8 board. */
export interface Brain<P> {
  rules: BoardRules<P>;
  mind: Thinker<P>;
  skill: Record<Level, Skill>;
}

export interface Question {
  moves: readonly string[];
  level: Level;
}

/** Answers a question with a move, written the way the game saves it. */
export type Answer = (question: Question) => string;

/** The computer's move after `moves` in a game on the 8×8 board, as a `moveKey`. */
export const boardAnswer =
  <P>({ rules, mind, skill }: Brain<P>): Answer =>
  ({ moves, level }) => {
    const match = replay(rules, moves)!;
    const end = performance.now() + BOARD.thinkMs;
    const move = think(rules, mind, match.pos, {
      skill: skill[level],
      rng: createRng(randomSeed()),
      seen: match.seen,
      late: () => performance.now() > end,
    });
    return moveKey(move!);
  };

/** In a game's worker file: answers each question it is sent. */
export function serveBrain(answer: Answer): void {
  self.onmessage = (e: MessageEvent<{ id: number; question: Question }>) =>
    self.postMessage({ id: e.data.id, key: answer(e.data.question) });
}

export interface Opponent {
  ask(question: Question): Promise<string>;
  close(): void;
}

/** Thinks in a worker, so the board stays smooth; if there can't be one, thinks right here. */
export function openOpponent(answer: Answer, makeWorker: () => Worker): Opponent {
  let worker: Worker | null = null;
  let nextId = 0;
  const waiting = new Map<number, { question: Question; done: (key: string) => void }>();
  const giveUp = () => {
    worker?.terminate();
    worker = null;
    for (const { question, done } of waiting.values()) done(answer(question));
    waiting.clear();
  };
  try {
    worker = makeWorker();
    worker.onmessage = (e: MessageEvent<{ id: number; key: string }>) => {
      waiting.get(e.data.id)?.done(e.data.key);
      waiting.delete(e.data.id);
    };
    worker.onerror = giveUp;
  } catch {
    worker = null;
  }
  return {
    ask: (question) =>
      new Promise((done) => {
        if (!worker) return done(answer(question));
        const id = nextId++;
        waiting.set(id, { question, done });
        worker.postMessage({ id, question });
      }),
    close() {
      waiting.clear();
      worker?.terminate();
      worker = null;
    },
  };
}
