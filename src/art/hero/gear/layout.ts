import type { HatArt, ShopItem } from '../../../content/shop';

/*
 * Where shop gear sits (M7b). Hats are drawn in the head's own units (around the middle of the
 * skull, see `Head`), so they turn and scale with it; capes, packs and pets in the hero's
 * 100×170 view.
 */

/**
 * The hat's band, in head units: hair above it is tucked under the hat (so spikes don't poke
 * through a helmet). Left out for hats that sit on top of the hair, like the crown.
 */
export const HAT_LINE: Partial<Record<HatArt, number>> = {
  bandana: -20,
  explorer: -19,
  miner: -18,
  wizard: -19,
  viking: -18,
  cap: -19,
  beanie: -20,
  cowboy: -19,
  chef: -20,
  pirate: -20,
  tophat: -21,
  knight: -18,
};

/** The viewBox that frames each item on its own (shop cards and tabs), around its drawing. */
const ICON_VIEW: Record<ShopItem['art'], string> = {
  // Hats, in head units.
  bandana: '-52 -64 92 92',
  explorer: '-48 -78 100 100',
  miner: '-32 -86 110 110',
  wizard: '-50 -102 100 100',
  viking: '-53 -86 100 100',
  crown: '-32 -72 66 66',
  cap: '-32 -64 86 86',
  beanie: '-36 -70 72 72',
  party: '-36 -110 92 92',
  cowboy: '-48 -84 102 102',
  chef: '-42 -88 90 90',
  pirate: '-44 -88 94 94',
  tophat: '-38 -92 82 82',
  knight: '-52 -80 88 88',
  // Glasses, in head units too.
  round: '-26 -24 54 54',
  shades: '-26 -24 54 54',
  '3d': '-26 -24 54 54',
  heart: '-26 -24 54 54',
  star: '-26 -24 54 54',
  goggles: '-30 -26 60 60',
  aviator: '-30 -26 60 60',
  mask: '-34 -30 64 64',
  // Capes, packs and pets, in the hero's view.
  plain: '-15 45 96 96',
  leaves: '-15 45 96 96',
  stars: '-15 45 96 96',
  flames: '-15 45 96 96',
  waves: '-15 45 96 96',
  dots: '-15 45 96 96',
  checks: '-15 45 96 96',
  zigzag: '-15 45 96 96',
  hearts: '-15 45 96 96',
  bolts: '-15 45 96 96',
  rainbow: '-15 45 96 96',
  backpack: '12 51 44 44',
  'map-tube': '-4 32 72 72',
  bedroll: '6 43 52 52',
  rocket: '0 49 66 66',
  skateboard: '-2 42 64 64',
  shell: '0 46 56 56',
  boombox: '5 46 44 44',
  guitar: '2 34 62 62',
  butterfly: '-1 35 58 58',
  wings: '-6 24 56 56',
  // Shoes, in a shin's frame (the sole at y 33).
  sneakers: '-10 8 40 40',
  rain: '-10 8 40 40',
  'cowboy-boots': '-10 8 40 40',
  snow: '-10 8 40 40',
  flippers: '-10 8 40 40',
  'light-up': '-10 8 40 40',
  skates: '-10 8 40 40',
  'rocket-boots': '-10 10 40 40',
  puppy: '60 104 68 68',
  kitten: '60 104 68 68',
  fox: '60 104 68 68',
  raccoon: '60 104 68 68',
  owl: '67 79 56 56',
  dragon: '60 74 64 64',
  bunny: '60 104 68 68',
  frog: '60 104 68 68',
  turtle: '60 104 68 68',
  penguin: '60 104 68 68',
  parrot: '64 92 60 60',
  robot: '60 104 68 68',
  dino: '60 104 68 68',
};

export const iconView = (item: ShopItem) => ICON_VIEW[item.art];
