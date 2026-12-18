/**
 * The painted colors of the story opening's backdrops (M7b): the hero's sunny backyard at home,
 * and the green hills the twister carries him over. A warm, safe, early-summer look.
 */
export const PAINTED_BACKYARD = {
  skyTop: '#3c8fdc',
  skyMid: '#86c9f2',
  skyBottom: '#f2fbff',
  sun: '#fff6cc',
  cloud: '#ffffff',
  cloudShade: '#c6dcf2',
  /** Rows of hills, farthest first, and the haze they fade into. */
  rows: ['#a8cfc0', '#86c08e', '#62a85e'],
  haze: '#e8f6ee',
  /** The nearer hills of the flight: patchwork fields and hedges. */
  fields: ['#9ccf5e', '#c8d86a', '#7ab84e', '#e0cf78'],
  hedge: '#3f7e3a',
  hedgeLight: '#6aa850',
  lawnTop: '#a2dc66',
  lawn: '#6cbc4c',
  lawnDark: '#3f8a3a',
  grass: '#4f9e3e',
  grassLight: '#b0e070',
  /** The house's back wall, its trim, roof and door. */
  wall: '#f4e2c4',
  wallShade: '#d8bf98',
  trim: '#ffffff',
  roof: '#b8483a',
  door: '#5e86c8',
  fence: '#fbf4e6',
  fenceShade: '#d8ccb6',
  trunk: '#7a5236',
  trunkDark: '#553824',
  leaves: ['#2f7a3e', '#46984a', '#6cb85a', '#a4dc78'],
  stone: '#d8d2c4',
  stoneShade: '#aea692',
  flowers: ['#ff6a8a', '#ffd23f', '#ffffff', '#b48aff'],
} as const;
