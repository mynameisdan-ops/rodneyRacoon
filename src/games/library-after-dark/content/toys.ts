/**
 * The Clockwork Critters: five wind-up tin toys that wake up in the library at night. One of
 * them is Smudge the Ink Weasel in disguise. How a toy moves never changes; its key, what it
 * carries and its paint are new each night (seen only in a photo, since the halls are dark).
 */
export type ToyId = 'tumbler' | 'springer' | 'whirly' | 'wheely' | 'waddles';
export const TOY_IDS: readonly ToyId[] = ['tumbler', 'springer', 'whirly', 'wheely', 'waddles'];

export type KeyColor = 'red' | 'blue' | 'gold';
export type Carry = 'drum' | 'flag' | 'horn';
export type Paint = 'stripes' | 'spots' | 'stars';

export const KEYS: readonly KeyColor[] = ['red', 'blue', 'gold'];
export const CARRIES: readonly Carry[] = ['drum', 'flag', 'horn'];
export const PAINTS: readonly Paint[] = ['stripes', 'spots', 'stars'];

export interface ToyInfo {
  id: ToyId;
  name: string;
  /** What the toy is, for the album. */
  kind: string;
  /** Rolls along the floor (on a ball or wheels) or not. */
  rolls: boolean;
  /** Body color of the tin. */
  tin: string;
}

export const TOYS: Record<ToyId, ToyInfo> = {
  tumbler: {
    id: 'tumbler',
    name: 'Tumbler',
    kind: 'a tin bear on a ball',
    rolls: true,
    tin: '#d9884a',
  },
  springer: {
    id: 'springer',
    name: 'Springer',
    kind: 'a tin frog on a spring',
    rolls: false,
    tin: '#62b06a',
  },
  whirly: {
    id: 'whirly',
    name: 'Whirly',
    kind: 'a tin owl with a propeller',
    rolls: false,
    tin: '#9a7ad0',
  },
  wheely: {
    id: 'wheely',
    name: 'Wheely',
    kind: 'a tin mouse on wheels',
    rolls: true,
    tin: '#9fb3c4',
  },
  waddles: { id: 'waddles', name: 'Waddles', kind: 'a tin penguin', rolls: false, tin: '#5a8ac8' },
};

export const KEY_FILL: Record<KeyColor, string> = {
  red: '#e0483c',
  blue: '#3c7ae0',
  gold: '#f2c23a',
};
