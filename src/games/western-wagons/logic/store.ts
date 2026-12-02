import { PRICES, UNIT, WW, type Difficulty, type ItemId } from './config';
import type { Trip } from './trip';

/**
 * The store: what's for sale at a stop, its prices, and the math a purchase asks. Every purchase
 * is one line (an item and how many). Easy asks for the line's cost (count the coins); medium
 * and hard also ask how much money is left. A wrong answer never blocks the purchase. Pure.
 */

export const ITEM_ORDER: readonly ItemId[] = ['oxen', 'food', 'parts', 'clothes', 'shot'];

export function itemsFor(d: Difficulty): ItemId[] {
  return ITEM_ORDER.filter((id) => PRICES[d][id] !== undefined);
}

/** Price of one unit at a stop (forts charge more), whole dollars. */
export function priceAt(d: Difficulty, item: ItemId, markup = 1): number {
  const base = PRICES[d][item] ?? 0;
  return Math.ceil(base * markup);
}

export function maxQty(d: Difficulty, price: number, money: number): number {
  if (price <= 0) return 0;
  return Math.max(0, Math.min(WW.maxQty[d], Math.floor(money / price)));
}

export type QuestionKind = 'cost' | 'left';

export interface Question {
  kind: QuestionKind;
  /** The sum the child solves, as a parent reads it: "3×4", "40−12". */
  fact: string;
  family: 'add' | 'sub' | 'mul';
  answer: number;
  /** For drawing it: cost = qty × price; left = money − cost. */
  a: number;
  b: number;
}

/** The questions for buying `qty` of an item at `price` with `money` in the purse. */
export function questionsFor(d: Difficulty, qty: number, price: number, money: number): Question[] {
  const cost = qty * price;
  const out: Question[] = [
    {
      kind: 'cost',
      // Easy draws it as coin piles and counts them: that's adding.
      family: d === 'easy' || qty === 1 ? 'add' : 'mul',
      fact: d === 'easy' ? Array.from({ length: qty }, () => price).join('+') : `${qty}×${price}`,
      answer: cost,
      a: qty,
      b: price,
    },
  ];
  if (d !== 'easy' && cost > 0) {
    out.push({
      kind: 'left',
      family: 'sub',
      fact: `${money}−${cost}`,
      answer: money - cost,
      a: money,
      b: cost,
    });
  }
  return out;
}

/** The trip after buying `qty` units of an item at `price` each. */
export function buy(trip: Trip, item: ItemId, qty: number, price: number): Trip {
  const cost = qty * price;
  if (qty <= 0 || cost > trip.money) return trip;
  const amount = qty * UNIT[item];
  const next = { ...trip, money: trip.money - cost };
  switch (item) {
    case 'oxen':
      next.oxen = Math.min(WW.oxen.max, trip.oxen + amount);
      break;
    case 'food':
      next.food = trip.food + amount;
      break;
    case 'parts':
      next.parts = trip.parts + amount;
      break;
    case 'clothes':
      next.clothes = trip.clothes + amount;
      break;
    case 'shot':
      next.shot = trip.shot + amount;
      break;
  }
  return next;
}

/** A hint for the store screen: roughly how many sacks of food the whole trip needs. */
export function foodSacksNeeded(d: Difficulty): number {
  const days = 150;
  return Math.ceil((days * WW.eat[d].full * WW.party) / UNIT.food);
}

/** Can the wagon leave Independence? It needs at least one yoke and some food. */
export function readyToLeave(trip: Trip): boolean {
  return trip.oxen >= WW.oxen.min && trip.food > 0;
}
