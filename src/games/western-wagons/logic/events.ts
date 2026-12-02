import { NATIONS } from '../content/nations';
import type { Region } from '../content/stops';
import type { Rng } from '../../../game/rng';
import { WW } from './config';
import { regionAt } from './route';
import { passDays, type Trip } from './trip';

/**
 * Things that happen on the trail. Each is a short cartoon with two or three big picture
 * buttons; nothing ever hurts anyone, a bad turn costs days, energy or supplies. Pure.
 */

export type EventId =
  | 'wheel'
  | 'strayOx'
  | 'mud'
  | 'hail'
  | 'berries'
  | 'buffalo'
  | 'swap'
  | 'nation'
  | 'cold'
  | 'rodney'
  | 'fog'
  | 'july4'
  | 'spring'
  | 'heat'
  | 'outOfFood';

export type ChoiceIcon =
  | 'spare'
  | 'wrench'
  | 'clock'
  | 'go'
  | 'rest'
  | 'food'
  | 'trade'
  | 'no'
  | 'party'
  | 'search'
  | 'hunt'
  | 'push'
  | 'ok';

export interface Choice {
  id: string;
  label: string;
  icon: ChoiceIcon;
}

export interface EventDef {
  id: EventId;
  title: string;
  text(t: Trip): string;
  /** Can it happen today? */
  when(t: Trip): boolean;
  weight: number;
  /** At most once a trip. */
  once?: boolean;
  choices(t: Trip): Choice[];
  resolve(t: Trip, choice: string, rng: Rng): { trip: Trip; result: string };
}

const month = (t: Trip) => monthOf(t.day);
function monthOf(day: number): number {
  const ends = [31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334, 365];
  const d = day % 365;
  return ends.findIndex((e) => d < e);
}
const inRegion = (t: Trip, ...rs: Region[]) => rs.includes(regionAt(t.next));

const OK: Choice = { id: 'ok', label: 'OK', icon: 'ok' };

export const EVENTS: Record<EventId, EventDef> = {
  wheel: {
    id: 'wheel',
    title: 'A wheel broke!',
    text: () => 'Crack! A wagon wheel hit a rock.',
    when: () => true,
    weight: 3,
    choices: (t) => [
      ...(t.parts > 0 ? [{ id: 'spare', label: 'Use a spare', icon: 'spare' as const }] : []),
      { id: 'fix', label: 'Fix it (2 days)', icon: 'wrench' },
    ],
    resolve: (t, c) =>
      c === 'spare' && t.parts > 0
        ? { trip: { ...t, parts: t.parts - 1 }, result: 'Uncle Abe puts on the spare. Off we go!' }
        : { trip: passDays(t, 2), result: 'Uncle Abe works for two days and the wheel is fixed.' },
  },
  strayOx: {
    id: 'strayOx',
    title: 'An ox wandered off!',
    text: () => 'In the morning, one ox is missing.',
    when: (t) => t.oxen >= WW.oxen.min,
    weight: 2,
    choices: () => [{ id: 'look', label: 'Look for it', icon: 'search' }],
    resolve: (t) => ({
      trip: passDays(t, 1),
      result: 'Tess finds the ox munching grass by a creek. One day lost.',
    }),
  },
  mud: {
    id: 'mud',
    title: 'Deep mud!',
    text: () => 'Rain turned the trail to mud. The wheels are stuck.',
    when: (t) => month(t) <= 5 && inRegion(t, 'prairie', 'platte'),
    weight: 3,
    choices: () => [
      { id: 'push', label: 'Push!', icon: 'push' },
      { id: 'wait', label: 'Wait a day', icon: 'clock' },
    ],
    resolve: (t, c) =>
      c === 'push'
        ? {
            trip: { ...t, energy: Math.max(0, t.energy - 12) },
            result: 'Everyone pushes. The wagon pops out, and everyone is muddy and tired.',
          }
        : { trip: passDays(t, 1, true), result: 'The sun dries the trail. One day lost.' },
  },
  hail: {
    id: 'hail',
    title: 'Hailstorm!',
    text: () => 'Hail as big as marbles! Everyone hides under the wagon cover.',
    when: (t) => month(t) >= 4 && month(t) <= 7,
    weight: 2,
    choices: () => [{ id: 'wait', label: 'Wait it out', icon: 'clock' }],
    resolve: (t) => ({ trip: passDays(t, 1), result: 'The storm passes. One day lost.' }),
  },
  berries: {
    id: 'berries',
    title: 'Wild berries!',
    text: () => 'Bushes full of berries by the trail.',
    when: (t) => month(t) >= 5 && month(t) <= 8 && !inRegion(t, 'mountains', 'snake'),
    weight: 2,
    choices: () => [
      { id: 'pick', label: 'Pick them (1 day)', icon: 'food' },
      { id: 'go', label: 'Keep going', icon: 'go' },
    ],
    resolve: (t, c) =>
      c === 'pick'
        ? {
            trip: { ...passDays(t, 1), food: t.food + 30 },
            result: 'Grandma June makes berry pie! +30 pounds of food.',
          }
        : { trip: t, result: 'On we roll.' },
  },
  buffalo: {
    id: 'buffalo',
    title: 'Buffalo crossing!',
    text: () => 'A huge herd of buffalo is crossing the trail.',
    when: (t) => inRegion(t, 'platte', 'plains'),
    weight: 2,
    choices: () => [{ id: 'wait', label: 'Wait for them', icon: 'clock' }],
    resolve: (t) => ({
      trip: passDays(t, 1),
      result: 'It takes all day for the herd to pass. What a sight!',
    }),
  },
  swap: {
    id: 'swap',
    title: 'Another family',
    text: (t) =>
      t.parts > 0
        ? 'A family needs a spare part. They offer 60 pounds of food for one.'
        : 'A family has extra food. They offer 40 pounds for $2.',
    when: (t) => t.parts > 0 || t.money >= 2,
    weight: 2,
    choices: () => [
      { id: 'trade', label: 'Trade', icon: 'trade' },
      { id: 'no', label: 'No thanks', icon: 'no' },
    ],
    resolve: (t, c) => {
      if (c !== 'trade') return { trip: t, result: 'They wave goodbye.' };
      if (t.parts > 0)
        return {
          trip: { ...t, parts: t.parts - 1, food: t.food + 60 },
          result: 'A fair trade! +60 pounds of food.',
        };
      return {
        trip: { ...t, money: t.money - 2, food: t.food + 40 },
        result: 'Thank you! +40 pounds of food.',
      };
    },
  },
  nation: {
    id: 'nation',
    title: 'Visitors',
    text: (t) => NATIONS[regionAt(t.next)]?.line ?? '',
    when: (t) => {
      const n = NATIONS[regionAt(t.next)];
      if (!n) return false;
      if (n.kind === 'toll') return t.money >= 2 && !t.once.includes('nation');
      return n.wants === 'clothes' ? t.clothes > 0 || t.difficulty === 'easy' : t.money >= 2;
    },
    weight: 3,
    choices: (t) =>
      NATIONS[regionAt(t.next)]?.kind === 'toll'
        ? [{ id: 'pay', label: 'Pay $2', icon: 'trade' }]
        : [
            { id: 'trade', label: 'Trade', icon: 'trade' },
            { id: 'no', label: 'No thanks', icon: 'no' },
          ],
    resolve: (t, c) => {
      const n = NATIONS[regionAt(t.next)];
      if (n && c === 'pay')
        return {
          trip: { ...t, money: Math.max(0, t.money - 2), once: [...t.once, 'nation'] },
          result: 'The family pays, and the wagon rolls on across Pawnee land.',
        };
      if (!n || c !== 'trade') return { trip: t, result: 'Everyone waves goodbye.' };
      const paid =
        n.wants === 'clothes' && t.clothes > 0
          ? { clothes: t.clothes - 1 }
          : { money: Math.max(0, t.money - 2) };
      const what =
        n.gives === 'salmon' ? 'fresh salmon' : n.gives === 'vegetables' ? 'vegetables' : 'food';
      return {
        trip: { ...t, ...paid, food: t.food + n.pounds },
        result: `A good trade: ${n.pounds} pounds of ${what}!`,
      };
    },
  },
  cold: {
    id: 'cold',
    title: 'Tess has a cold',
    text: () => 'Achoo! Tess is sniffly and tired.',
    when: () => true,
    weight: 2,
    choices: () => [
      { id: 'rest', label: 'Rest a day', icon: 'rest' },
      { id: 'go', label: 'Keep going', icon: 'go' },
    ],
    resolve: (t, c) =>
      c === 'rest'
        ? { trip: passDays(t, 1, true), result: 'Grandma June makes soup. Tess feels better!' }
        : {
            trip: { ...t, energy: Math.max(0, t.energy - 8) },
            result: 'Tess naps in the wagon. Everyone is a bit more tired.',
          },
  },
  rodney: {
    id: 'rodney',
    title: 'Who is in the flour?',
    text: () => 'The flour barrel is wiggling...',
    when: (t) => t.food >= 20,
    weight: 1,
    once: true,
    choices: () => [{ id: 'ok', label: 'Rodney!', icon: 'ok' }],
    resolve: (t) => ({
      trip: { ...t, food: t.food - 10 },
      result: 'Rodney the raccoon pops out, covered in flour! He ate 10 pounds of food.',
    }),
  },
  fog: {
    id: 'fog',
    title: 'Thick fog',
    text: () => 'Fog! You can hardly see the oxen.',
    when: () => true,
    weight: 1,
    choices: () => [
      { id: 'ruts', label: 'Follow the wheel ruts', icon: 'go' },
      { id: 'wait', label: 'Wait for it to lift', icon: 'clock' },
    ],
    resolve: (t, c) =>
      c === 'ruts'
        ? {
            trip: { ...t, energy: Math.max(0, t.energy - 4) },
            result: 'Slow and careful, following the tracks of earlier wagons. Made it!',
          }
        : { trip: passDays(t, 1, true), result: 'By the next morning the fog is gone.' },
  },
  july4: {
    id: 'july4',
    title: 'Fourth of July!',
    text: () => 'Wagon trains celebrated the Fourth of July on the trail.',
    when: () => false,
    weight: 0,
    once: true,
    choices: () => [
      { id: 'party', label: 'Celebrate (1 day)', icon: 'party' },
      { id: 'go', label: 'Keep rolling', icon: 'go' },
    ],
    resolve: (t, c) =>
      c === 'party'
        ? {
            trip: { ...passDays(t, 1, true), energy: Math.min(100, t.energy + 20) },
            result: 'Fiddles, singing and a big supper. Everyone feels great!',
          }
        : { trip: t, result: 'A cheer, and on we roll.' },
  },
  spring: {
    id: 'spring',
    title: 'A cool spring',
    text: () => 'Fresh, cold water bubbling out of the ground!',
    when: () => true,
    weight: 2,
    choices: () => [OK],
    resolve: (t) => ({
      trip: { ...t, energy: Math.min(100, t.energy + 10) },
      result: 'Everyone drinks and washes. Ahh!',
    }),
  },
  heat: {
    id: 'heat',
    title: 'Hot and dusty',
    text: () => 'The sun is hot and the dust gets everywhere.',
    when: (t) => month(t) >= 6 && month(t) <= 7 && inRegion(t, 'plains', 'snake'),
    weight: 2,
    choices: () => [
      { id: 'rest', label: 'Rest in the shade', icon: 'rest' },
      { id: 'go', label: 'Keep going', icon: 'go' },
    ],
    resolve: (t, c) =>
      c === 'rest'
        ? { trip: passDays(t, 1, true), result: 'A lazy day in the shade of the wagon.' }
        : {
            trip: { ...t, energy: Math.max(0, t.energy - 8) },
            result: 'Hot and tired, but further along.',
          },
  },
  outOfFood: {
    id: 'outOfFood',
    title: 'Out of food!',
    text: () => 'The food barrels are empty. Tummies are rumbling.',
    when: () => false,
    weight: 0,
    choices: () => [
      { id: 'hunt', label: 'Go hunting', icon: 'hunt' },
      { id: 'share', label: 'Ask other wagons', icon: 'trade' },
    ],
    resolve: (t, c) =>
      c === 'share'
        ? {
            trip: { ...passDays(t, 1), food: t.food + 60, money: Math.max(0, t.money - 2) },
            result: 'Another wagon shares 60 pounds of food. Kind neighbors!',
          }
        : { trip: t, result: '' },
  },
};

/** Picks today's event from the ones that can happen. */
export function pickEvent(t: Trip, rng: Rng): EventId | null {
  const pool = Object.values(EVENTS).filter(
    (e) => e.weight > 0 && !(e.once && t.once.includes(e.id)) && e.when(t),
  );
  if (pool.length === 0) return null;
  let roll = rng.next() * pool.reduce((a, e) => a + e.weight, 0);
  for (const e of pool) {
    roll -= e.weight;
    if (roll <= 0) return e.id;
  }
  return pool[pool.length - 1]!.id;
}

/** Applies a choice to the pending event and clears it. */
export function resolveEvent(
  t: Trip,
  id: EventId,
  choice: string,
  rng: Rng,
): { trip: Trip; result: string } {
  const def = EVENTS[id];
  const { trip, result } = def.resolve(t, choice, rng);
  return {
    trip: {
      ...trip,
      once: def.once && !trip.once.includes(id) ? [...trip.once, id] : trip.once,
      pending: null,
    },
    result,
  };
}
