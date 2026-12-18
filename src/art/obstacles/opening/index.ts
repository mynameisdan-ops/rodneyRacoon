import type { ObstacleArt } from '../types';
import { FlightBack, FlightFront, LandingBack, LandingFront, YardBack, YardFront } from './shots';

/**
 * The story opening's shots, drawn like obstacles but kept out of the levels' registry: the
 * backyard, the flight over the hills, and the landing in the old mine.
 */
export const OPENING_PROPS = {
  yard: { back: YardBack, front: YardFront, width: 0 },
  flight: { back: FlightBack, front: FlightFront, width: 0 },
  landing: { back: LandingBack, front: LandingFront, width: 0 },
} satisfies Record<string, ObstacleArt>;

export type OpeningPropId = keyof typeof OPENING_PROPS;
