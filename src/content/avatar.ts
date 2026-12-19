/**
 * The Look (M8, PLAN §5): the parts a player builds their hero from, all drawn (no photos), and
 * a few unnamed presets to start from. The shirt is the player's own color; shop gear goes on
 * top. Data only: `art/hero/` draws these, `state/schema.ts` checks saved ones against them.
 */

export const SKIN_TONES = [
  { name: 'Light', value: '#f6d2b5' },
  { name: 'Peach', value: '#f1c29b' },
  { name: 'Tan', value: '#d9a066' },
  { name: 'Brown', value: '#a86b3c' },
  { name: 'Dark brown', value: '#6e4222' },
] as const;

export const HAIR_COLORS = [
  { name: 'Black', value: '#2b2118' },
  { name: 'Brown', value: '#6b3e1e' },
  { name: 'Light brown', value: '#9a6433' },
  { name: 'Blond', value: '#e0b458' },
  { name: 'Red', value: '#b5502a' },
] as const;

export const HAIR_STYLES = [
  'short',
  'spiky',
  'curly',
  'buzz',
  'bob',
  'long',
  'ponytail',
  'pigtails',
] as const;
export type HairStyle = (typeof HAIR_STYLES)[number];

/** Iris colors. */
export const EYE_COLORS = [
  { name: 'Brown', value: '#5a3620' },
  { name: 'Dark', value: '#2e2018' },
  { name: 'Hazel', value: '#7a6a2a' },
  { name: 'Green', value: '#3f7a4a' },
  { name: 'Blue', value: '#3a6fb0' },
] as const;

export const PANTS_COLORS = ['#2d4a7a', '#4a4a4a', '#6b5a3e', '#2f6b4f'] as const;
export const SHOE_COLORS = ['#3b2a20', '#e63946', '#1d3557', '#f4f4f4'] as const;

/** A player's look: everything but the shirt (their color) and gear (the shop). */
export interface Look {
  skin: string;
  hairStyle: HairStyle;
  hairColor: string;
  eyes: string;
  /** Longer lashes at the outer corners. */
  lashes: boolean;
  freckles: boolean;
  /** Their own glasses; shop specs, when worn, replace them. */
  glasses: boolean;
  pants: string;
  shoes: string;
}

/** The look every hero had before M8, so nobody's hero changes when their save updates. */
export const DEFAULT_LOOK: Look = {
  skin: SKIN_TONES[1].value,
  hairStyle: 'short',
  hairColor: HAIR_COLORS[1].value,
  eyes: EYE_COLORS[0].value,
  lashes: false,
  freckles: false,
  glasses: false,
  pants: PANTS_COLORS[0],
  shoes: SHOE_COLORS[0],
};

/** Unnamed starting points for the Look picker; every part can be changed after. */
export const LOOK_PRESETS: readonly Look[] = [
  DEFAULT_LOOK,
  {
    ...DEFAULT_LOOK,
    skin: SKIN_TONES[0].value,
    hairStyle: 'ponytail',
    hairColor: HAIR_COLORS[3].value,
    eyes: EYE_COLORS[4].value,
    lashes: true,
  },
  {
    ...DEFAULT_LOOK,
    skin: SKIN_TONES[3].value,
    hairStyle: 'curly',
    hairColor: HAIR_COLORS[0].value,
    eyes: EYE_COLORS[1].value,
  },
  {
    ...DEFAULT_LOOK,
    skin: SKIN_TONES[0].value,
    hairStyle: 'spiky',
    hairColor: HAIR_COLORS[4].value,
    eyes: EYE_COLORS[3].value,
    freckles: true,
  },
  {
    ...DEFAULT_LOOK,
    skin: SKIN_TONES[4].value,
    hairStyle: 'pigtails',
    hairColor: HAIR_COLORS[0].value,
    eyes: EYE_COLORS[1].value,
    lashes: true,
  },
  {
    ...DEFAULT_LOOK,
    skin: SKIN_TONES[2].value,
    hairStyle: 'long',
    hairColor: HAIR_COLORS[2].value,
    eyes: EYE_COLORS[2].value,
    lashes: true,
    glasses: true,
  },
];
