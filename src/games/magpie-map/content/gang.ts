/**
 * Countess Magpie and the Glitter Gang, the treasures they steal, and the three witnesses. Data
 * only. Every suspect differs from every other in all three traits, so any one trait clue is
 * enough to pick the thief from the lineup.
 */

export type TraitKind = 'hat' | 'scarf' | 'item';

export interface Suspect {
  id: string;
  name: string;
  /** For "she was here" lines in the lineup and the catch. */
  pronoun: 'he' | 'she';
  species: 'magpie' | 'jackdaw' | 'possum' | 'ferret' | 'bullfrog' | 'squirrel' | 'mink';
  hat: string;
  scarf: string;
  item: string;
}

export const MAGPIE_ID = 'magpie';

export const SUSPECTS: readonly Suspect[] = [
  {
    id: 'jasper',
    name: 'Jasper Jackdaw',
    pronoun: 'he',
    species: 'jackdaw',
    hat: 'flatcap',
    scarf: 'yellow',
    item: 'spyglass',
  },
  {
    id: 'pockets',
    name: 'Pockets the Possum',
    pronoun: 'he',
    species: 'possum',
    hat: 'buckethat',
    scarf: 'green',
    item: 'lunchbox',
  },
  {
    id: 'nettie',
    name: 'Nettie the Ferret',
    pronoun: 'she',
    species: 'ferret',
    hat: 'beret',
    scarf: 'red',
    item: 'skateboard',
  },
  {
    id: 'biglou',
    name: 'Big Lou the Bullfrog',
    pronoun: 'he',
    species: 'bullfrog',
    hat: 'tophat',
    scarf: 'blue',
    item: 'umbrella',
  },
  {
    id: 'twitch',
    name: 'Twitch the Squirrel',
    pronoun: 'she',
    species: 'squirrel',
    hat: 'helmet',
    scarf: 'orange',
    item: 'kite',
  },
  {
    id: 'velvet',
    name: 'Velvet the Mink',
    pronoun: 'she',
    species: 'mink',
    hat: 'sunhat',
    scarf: 'purple',
    item: 'camera',
  },
  {
    id: MAGPIE_ID,
    name: 'Countess Magpie',
    pronoun: 'she',
    species: 'magpie',
    hat: 'tiara',
    scarf: 'teal',
    item: 'jewelbag',
  },
];

export const GANG = SUSPECTS.filter((s) => s.id !== MAGPIE_ID);

export function getSuspect(id: string): Suspect {
  const s = SUSPECTS.find((x) => x.id === id);
  if (!s) throw new Error(`Unknown suspect ${id}`);
  return s;
}

/** How a witness says each trait. */
export const TRAIT_WORDS: Record<TraitKind, Record<string, string>> = {
  hat: {
    flatcap: 'The thief wore a flat cap!',
    buckethat: 'The thief wore a floppy bucket hat!',
    beret: 'The thief wore a beret!',
    tophat: 'The thief wore a tall top hat!',
    helmet: 'The thief wore a bike helmet!',
    sunhat: 'The thief wore a big sun hat!',
    tiara: 'The thief wore a sparkly tiara!',
  },
  scarf: {
    yellow: 'The thief had a yellow scarf!',
    green: 'The thief had a green scarf!',
    red: 'The thief had a red scarf!',
    blue: 'The thief had a blue scarf!',
    orange: 'The thief had an orange scarf!',
    purple: 'The thief had a purple scarf!',
    teal: 'The thief had a teal scarf!',
  },
  item: {
    spyglass: 'The thief carried a spyglass!',
    lunchbox: 'The thief carried a lunchbox!',
    skateboard: 'The thief carried a skateboard!',
    umbrella: 'The thief carried an umbrella!',
    kite: 'The thief carried a kite!',
    camera: 'The thief carried a camera!',
    jewelbag: 'The thief carried a bag of jewels!',
  },
};

export const SCARF_COLORS: Record<string, string> = {
  yellow: '#f2c230',
  green: '#4caf50',
  red: '#e0433a',
  blue: '#3b74d9',
  orange: '#f08a24',
  purple: '#8e57c9',
  teal: '#1fa89a',
};

/** Made-up shiny treasures, one per case (cycled). Never real artworks. */
export const TREASURES: readonly string[] = [
  'the Golden Teaspoon',
  'the Moonstone Marble',
  'the Silver Whistle',
  'the Ruby Yo-yo',
  'the Crystal Kazoo',
  'the Diamond Doorknob',
  'the Pearl Button',
  'the Emerald Egg',
  'the Sapphire Snow Globe',
  'the Golden Harmonica',
  'the Opal Spinning Top',
  'the Silver Seashell',
  'the Copper Compass',
  'the Jade Jigsaw Piece',
  'the Amber Acorn',
  'the Platinum Paperclip',
  'the Topaz Teacup',
  'the Golden Bell',
  'the Crystal Crayon',
  'the Silver Spoon of Sparkles',
  'the Glitter Globe',
  'the Ruby Roller Skate',
  'the Diamond Dice',
  'the Golden Goldfish Bowl',
  'the Pearl Pencil',
  'the Emerald Eraser',
  'the Starlight Lantern',
  'the Sapphire Slipper',
  'the Golden Pinecone',
  'the Rainbow Ribbon',
];

export type WitnessId = 'market' | 'museum' | 'harbor';

export const WITNESSES: readonly { id: WitnessId; place: string; name: string }[] = [
  { id: 'market', place: 'Market', name: 'Greta the Goat' },
  { id: 'museum', place: 'Museum', name: 'Professor Hoot' },
  { id: 'harbor', place: 'Harbor', name: 'Captain Gulp' },
];

/** What witnesses say in a city the thief never visited. */
export const SHRUGS: readonly string[] = [
  'No birds like that here!',
  'Hmm, nobody like that came by.',
  'Sorry, detective. I saw nothing!',
];

/** What witnesses say in the last city, where the thief is hiding. */
export const HIDING: readonly string[] = [
  'Shh! The thief is hiding somewhere in this city!',
  'I saw something shiny run past. They are close!',
  'Quick! The thief is still here!',
];
