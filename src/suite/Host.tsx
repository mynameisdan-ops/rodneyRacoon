import { Rodney } from '../art/rodney/Rodney';

/** The menu's host: Rodney the raccoon (the same art as the cruncher in Crunchy Numbers). */
export function Host({ size }: { size: number }) {
  return <Rodney pose="wave" size={size} className="host" />;
}
