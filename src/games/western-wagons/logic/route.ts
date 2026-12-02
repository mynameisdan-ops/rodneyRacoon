import { STOPS, type Region, type Stop, type StopId } from '../content/stops';

/** Helpers over the route (data in `content/stops.ts`). Pure. */

export const LAST = STOPS.length - 1;
export const TRAIL_MILES = STOPS[LAST]!.mile;

export function stopIndex(id: StopId): number {
  return STOPS.findIndex((s) => s.id === id);
}

export function stopAt(i: number): Stop {
  return STOPS[Math.max(0, Math.min(LAST, i))]!;
}

/** The land between the stop just passed and the next one. */
export function regionAt(next: number): Region {
  return stopAt(Math.max(0, next - 1)).region;
}

/** Rough land (mountains, forest) slows the wagon. */
export function isRough(region: Region): boolean {
  return region === 'mountains' || region === 'blue';
}

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];
const DAYS_IN = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

/** A day count from Jan 1, 1849 as a calendar date (rolls into 1850). */
export function dateOf(day: number): { year: number; month: number; date: number } {
  let year = 1849;
  let d = Math.max(0, Math.floor(day));
  while (d >= 365) {
    d -= 365;
    year += 1;
  }
  let month = 0;
  while (d >= DAYS_IN[month]!) {
    d -= DAYS_IN[month]!;
    month += 1;
  }
  return { year, month, date: d + 1 };
}

export function monthName(month: number): string {
  return MONTHS[month]!;
}

/** "May 1, 1849". */
export function dateText(day: number): string {
  const { year, month, date } = dateOf(day);
  return `${MONTHS[month]} ${date}, ${year}`;
}

/** "May 1". */
export function shortDate(day: number): string {
  const { month, date } = dateOf(day);
  return `${MONTHS[month]!.slice(0, 3)} ${date}`;
}
