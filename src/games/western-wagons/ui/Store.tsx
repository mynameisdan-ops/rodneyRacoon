import { useCallback, useEffect, useState } from 'react';
import { playSfx } from '../../../audio/engine';
import type { FactAnswer } from '../../../suite/contract';
import { NumberPad, type PadKey } from '../../../ui/NumberPad';
import { FamilyMember } from '../art/Family';
import { ItemIcon } from '../art/Icons';
import { UNIT, type ItemId } from '../logic/config';
import {
  buy,
  foodSacksNeeded,
  itemsFor,
  maxQty,
  priceAt,
  questionsFor,
  type Question,
} from '../logic/store';
import type { Trip } from '../logic/trip';

/**
 * The store: tap an item, pick how many, then answer what it costs (and, from medium, what's
 * left). The purchase always goes through; a miss gets one more try, then the answer is shown.
 */

const NAME: Record<ItemId, string> = {
  oxen: 'Oxen',
  food: 'Food',
  parts: 'Spare parts',
  clothes: 'Warm clothes',
  shot: 'Hunting shot',
};
const UNIT_TEXT: Record<ItemId, string> = {
  oxen: `a pair (${UNIT.oxen} oxen)`,
  food: `a sack (${UNIT.food} lb)`,
  parts: 'a wheel or axle',
  clothes: 'a set',
  shot: `a box (${UNIT.shot} shots)`,
};

function have(trip: Trip, item: ItemId): string {
  switch (item) {
    case 'oxen':
      return `${trip.oxen} oxen`;
    case 'food':
      return `${Math.round(trip.food)} lb`;
    case 'parts':
      return String(trip.parts);
    case 'clothes':
      return `${trip.clothes} sets`;
    case 'shot':
      return `${trip.shot} shots`;
  }
}

interface Props {
  trip: Trip;
  markup: number;
  title: string;
  leaveLabel: string;
  canLeave: boolean;
  onTrip(t: Trip): void;
  onLog(answers: FactAnswer[]): void;
  onLeave(): void;
}

export function Store({
  trip,
  markup,
  title,
  leaveLabel,
  canLeave,
  onTrip,
  onLog,
  onLeave,
}: Props) {
  const d = trip.difficulty;
  const [picked, setPicked] = useState<ItemId | null>(null);
  const [qty, setQty] = useState(1);
  const [ask, setAsk] = useState<{
    item: ItemId;
    qty: number;
    price: number;
    qs: Question[];
  } | null>(null);
  const items = itemsFor(d);
  const price = picked ? priceAt(d, picked, markup) : 0;
  const most = picked ? maxQty(d, price, trip.money) : 0;

  const choose = (item: ItemId) => {
    setPicked(item);
    setQty(1);
  };
  const startBuy = () => {
    if (!picked || qty < 1 || qty > most) return;
    setAsk({ item: picked, qty, price, qs: questionsFor(d, qty, price, trip.money) });
  };
  const finish = useCallback(
    (answers: FactAnswer[]) => {
      if (!ask) return;
      onLog(answers);
      onTrip(buy(trip, ask.item, ask.qty, ask.price));
      playSfx('buy');
      setAsk(null);
      setPicked(null);
    },
    [ask, onLog, onTrip, trip],
  );

  return (
    <div className="ww-store">
      <div className="ww-store__head">
        <h1 className="ww-store__title">{title}</h1>
        <div className="ww-money">${trip.money}</div>
      </div>
      <div className="ww-shelf">
        {items.map((item) => {
          const p = priceAt(d, item, markup);
          return (
            <button
              key={item}
              type="button"
              className={picked === item ? 'ww-item ww-item--on' : 'ww-item'}
              onClick={() => choose(item)}
              disabled={p > trip.money}
            >
              <ItemIcon item={item} size={86} />
              <span className="ww-item__name">{NAME[item]}</span>
              <span className="ww-item__unit">{UNIT_TEXT[item]}</span>
              <span className="ww-item__price">${p}</span>
              <span className="ww-item__have">You have {have(trip, item)}</span>
            </button>
          );
        })}
      </div>
      <div className="ww-store__foot">
        <div className="ww-tip">
          <FamilyMember who="june" size={160} walking={false} />
          <p>
            {trip.started
              ? 'Buy what you need for the trail ahead.'
              : `Grandma June says: we need oxen to pull the wagon, and about ${foodSacksNeeded(d)} sacks of food for the whole trip.`}
          </p>
        </div>
        {picked ? (
          <div className="ww-qty">
            <button
              type="button"
              className="ww-btn ww-btn--small"
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              aria-label="Fewer"
            >
              −
            </button>
            <span className="ww-qty__n">{qty}</span>
            <button
              type="button"
              className="ww-btn ww-btn--small"
              onClick={() => setQty((q) => Math.min(most, q + 1))}
              aria-label="More"
              disabled={qty >= most}
            >
              +
            </button>
            <button
              type="button"
              className="ww-btn ww-btn--buy"
              onClick={startBuy}
              disabled={most < 1}
            >
              Buy
            </button>
          </div>
        ) : (
          <button
            type="button"
            className="ww-btn ww-btn--go"
            onClick={onLeave}
            disabled={!canLeave}
          >
            {leaveLabel}
          </button>
        )}
      </div>
      {ask && (
        <Ask
          item={ask.item}
          qty={ask.qty}
          price={ask.price}
          qs={ask.qs}
          easy={d === 'easy'}
          onDone={finish}
        />
      )}
    </div>
  );
}

/** The math for one purchase, a question at a time. */
function Ask({
  item,
  qty,
  price,
  qs,
  easy,
  onDone,
}: {
  item: ItemId;
  qty: number;
  price: number;
  qs: Question[];
  easy: boolean;
  onDone(answers: FactAnswer[]): void;
}) {
  const [i, setI] = useState(0);
  const [typed, setTyped] = useState('');
  const [tries, setTries] = useState(0);
  const [shown, setShown] = useState(false);
  const [shake, setShake] = useState(0);
  const [answers, setAnswers] = useState<FactAnswer[]>([]);
  const [started] = useState(() => performance.now());
  const q = qs[i]!;

  const next = (log: FactAnswer[]) => {
    if (i + 1 < qs.length) {
      setI(i + 1);
      setTyped('');
      setTries(0);
      setShown(false);
      setAnswers(log);
    } else onDone(log);
  };

  const submit = () => {
    if (shown) {
      next(answers);
      return;
    }
    if (typed === '') return;
    const right = Number(typed) === q.answer;
    if (right) {
      playSfx('correct');
      const entry: FactAnswer = {
        family: q.family,
        fact: q.fact,
        right: true,
        firstTry: tries === 0,
        ms: Math.round(performance.now() - started),
      };
      next([...answers, entry]);
      return;
    }
    playSfx('wrong');
    if (tries === 0) {
      setTries(1);
      setTyped('');
      setShake((s) => s + 1);
    } else {
      setShown(true);
      setTyped(String(q.answer));
      setAnswers([
        ...answers,
        { family: q.family, fact: q.fact, right: false, firstTry: false, ms: 0 },
      ]);
    }
  };

  const onKey = (k: PadKey) => {
    if (k === 'enter') submit();
    else if (shown) return;
    else if (k === 'back') {
      playSfx('erase');
      setTyped((t) => t.slice(0, -1));
    } else if (typed.length < 4) {
      playSfx('key', { n: k });
      setTyped((t) => (t === '0' ? String(k) : t + String(k)));
    }
  };

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (/^[0-9]$/.test(e.key)) onKey(Number(e.key));
      else if (e.key === 'Backspace') onKey('back');
      else if (e.key === 'Enter') onKey('enter');
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  });

  return (
    <div className="ww-overlay">
      <div className="ww-card ww-ask">
        <div className="ww-ask__left">
          <div className="ww-ask__buy">
            <ItemIcon item={item} size={70} />
            <span>
              {qty} × ${price}
            </span>
          </div>
          {q.kind === 'cost' ? (
            <>
              <h2 className="ww-ask__q">How many dollars?</h2>
              {easy ? (
                <div className="ww-coins">
                  {Array.from({ length: qty }, (_, g) => (
                    <div key={g} className="ww-coins__pile">
                      {Array.from({ length: price }, (_, c) => (
                        <span key={c} className="ww-coin" />
                      ))}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="ww-ask__sum">
                  {qty} × ${price} =
                </div>
              )}
            </>
          ) : (
            <>
              <h2 className="ww-ask__q">How much money is left?</h2>
              <div className="ww-ask__sum">
                ${q.a} − ${q.b} =
              </div>
            </>
          )}
          <div
            key={shake}
            className={
              tries > 0 && !shown
                ? 'ww-ask__box ww-ask__box--again'
                : shown
                  ? 'ww-ask__box ww-ask__box--shown'
                  : 'ww-ask__box'
            }
          >
            ${typed}
          </div>
          <div className="ww-ask__hint">
            {shown ? 'Here is the answer.' : tries > 0 ? 'Try again!' : ''}
          </div>
        </div>
        <NumberPad onKey={onKey} />
      </div>
    </div>
  );
}
