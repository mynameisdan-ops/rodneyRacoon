/**
 * Positions shared by the World 6 (Hometown Fair) obstacle art and the cut-scene scripts, in
 * local px from each scene's anchor (x right, y down, the ground line at 0). Every fair scene
 * has its anchor at 300.
 */

/** Level 41: the pie cart's brake pops; he rides it and the pies land on his head. */
export const PIE_CART = {
  /** Where the cart stands before it rolls. */
  park: 100,
  /** His feet on its deck, px up. */
  deck: 64,
  /** The hay bale it crashes into. */
  bale: 1590,
  pies: 3,
  width: 1700,
};

/** Level 42: the bumper cars break loose; he hops car to car. */
export const BUMPER = {
  /** His feet on a car's seat, px up. */
  seat: 50,
  /** Each car comes in from this side (−1 from the left, 1 from the right) at `speed`. */
  from: [-1, 1, -1] as const,
  speed: 0.6,
  /** The hay bale the last car bumps into. */
  bale: 1180,
  width: 1250,
};

/** Level 43: the corn closes in; he vaults the rows on the scarecrow's pole. */
export const CORN = {
  scarecrow: 60,
  /** The tall row he vaults, and how tall it stands. */
  row: [420, 640] as const,
  height: 240,
  /** Where the pole is planted. */
  plant: 380,
  width: 1150,
};

/** Level 44: the piglets escape and a hay bale rolls; he rides it. */
export const HAY = {
  pen: 0,
  /** The bale's radius (his feet on top are 2r up). */
  r: 50,
  /** Where the bale stops, against the mud wallow. */
  stop: 1480,
  mud: [1520, 1720] as const,
  width: 1350,
};

/** Level 45: the Ferris wheel pops off its stand; he runs inside it into the pond. */
export const FERRIS = {
  stand: 1000,
  /** The rim's radius; he stands on its inside, `floor` px up. */
  r: 170,
  floor: 12,
  /** px/ms as it rolls toward him. */
  speed: 0.55,
  pond: [1460, 1820] as const,
  /** Where it comes to rest in the pond. */
  rest: 1650,
  width: 1900,
};

/** Level 46: the pumpkin catapult flings him onto the bouncy castle. */
export const CATAPULT = {
  pivot: { x: 80, y: -100 },
  /** Where he sits in the bucket (local x, px up) before the launch. */
  bucket: { x: -100, lift: 40 },
  /** The arm's angle once it has swung, degrees (0 points right, −90 straight up). */
  thrown: -70,
  castle: [1500, 1800] as const,
  /** The castle's floor, px up. */
  floor: 90,
  width: 1950,
};

/** Level 47: the empty coaster car runs the loop; he rides it over the broken track. */
export const COASTER = {
  loop: { x: 300, r: 150 },
  /** His feet in the car, above the track. */
  seat: 40,
  /** The ramp up, the gap and the ramp down (local x), and the track's height over the gap. */
  rampUp: [900, 1200] as const,
  gap: [1200, 1500] as const,
  rampDown: [1500, 1800] as const,
  high: 120,
  station: [1780, 1960] as const,
  width: 1950,
};

/** Level 48 (boss): the balloon breaks loose; over the fireworks and down in his own backyard. */
export const BALLOON = {
  /** Where the basket stands, tethered, and his feet in it. */
  start: 100,
  floor: 30,
  /** The envelope's middle above the basket floor, and its radius (its neck is 200 up). */
  rise: 300,
  r: 110,
  /** How high the basket floor flies, at most (the envelope must stay on screen). */
  top: 200,
  /** Where it lands, and the porch of his house. */
  land: 1650,
  house: [1960, 2300] as const,
  width: 1800,
};
