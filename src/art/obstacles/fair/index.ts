import type { ObstacleArt } from '../types';
import { BalloonBack, BalloonFront } from './balloon';
import { BumperCarsBack, BumperCarsFront } from './bumperCars';
import { CatapultBack, CatapultFront } from './catapult';
import { CoasterBack, CoasterFront } from './coaster';
import { CornMazeBack, CornMazeFront } from './cornMaze';
import { FerrisWheelBack, FerrisWheelFront } from './ferrisWheel';
import { HayRideBack, HayRideFront } from './hayRide';
import { BALLOON, BUMPER, CATAPULT, COASTER, CORN, FERRIS, HAY, PIE_CART } from './layout';
import { PieCartBack, PieCartFront } from './pieCart';

/** World 6 (Hometown Fair) obstacles by id, in level order. */
export const FAIR_OBSTACLES = {
  'pie-cart': { back: PieCartBack, front: PieCartFront, width: PIE_CART.width, focus: 100 },
  'bumper-cars': { back: BumperCarsBack, front: BumperCarsFront, width: BUMPER.width, focus: 300 },
  'corn-maze': { back: CornMazeBack, front: CornMazeFront, width: CORN.width, focus: 300 },
  'hay-ride': { back: HayRideBack, front: HayRideFront, width: HAY.width, focus: 300 },
  'ferris-wheel': {
    back: FerrisWheelBack,
    front: FerrisWheelFront,
    width: FERRIS.width,
    focus: FERRIS.stand,
  },
  catapult: { back: CatapultBack, front: CatapultFront, width: CATAPULT.width, focus: 100 },
  coaster: { back: CoasterBack, front: CoasterFront, width: COASTER.width, focus: 300 },
  balloon: { back: BalloonBack, front: BalloonFront, width: BALLOON.width, focus: 100 },
} satisfies Record<string, ObstacleArt>;
