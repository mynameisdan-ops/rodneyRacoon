import { LESSONS } from '../content/lessons';
import {
  CONTINENT_NAMES,
  type Band,
  type Clue,
  type ClueKind,
  type Place,
} from '../content/places';
import { MM } from './config';
import { cluesFor, picFor, type Pic } from './plan';

/** A fact about a place, ready to show: the plain fact, the "Learn more" text and its source. */
export interface PlaceFact {
  /** The lesson's key in `LESSONS` (and in the photo credits). */
  key: string;
  tag: string;
  kind: ClueKind;
  pic: Pic;
  fact: string;
  more: string;
  src: string;
}

/** The order facts appear in a place's overview: things to see first, money last. */
const ORDER: ClueKind[] = [
  'landmark',
  'animal',
  'nature',
  'history',
  'food',
  'language',
  'flag',
  'money',
];

/** A country's name as it reads in a sentence: "the United States", "Egypt". */
export const countryName = (country: string) =>
  /^(United|Czech|Netherlands)/.test(country) ? `the ${country}` : country;

const fill = (text: string, place: Place) =>
  text.replaceAll('{city}', place.city).replaceAll('{country}', countryName(place.country));

/** The lesson for one of a place's own clues, or null if there is none. */
export function lessonFor(place: Place, clue: Clue): PlaceFact | null {
  const key = LESSONS[`${place.id}:${clue.tag}`] ? `${place.id}:${clue.tag}` : clue.tag;
  const l = LESSONS[key];
  if (!l) return null;
  const src =
    l.src ??
    (clue.src === 'site'
      ? (place.sources.site ?? place.sources.country)
      : clue.src === 'country'
        ? place.sources.country
        : clue.src);
  return {
    key,
    tag: clue.tag,
    kind: clue.kind,
    pic: picFor(place, clue),
    fact: fill(l.fact, place),
    more: fill(l.more, place),
    src,
  };
}

/** The facts the overview shows for `place`, for a player of `band`: its own clues, best first. */
export function placeFacts(place: Place, band: Band, max = MM.overviewFacts): PlaceFact[] {
  const own = cluesFor(place, band).filter(
    (c) => !c.tag.startsWith('flag:') && !c.tag.startsWith('continent:'),
  );
  const out: PlaceFact[] = [];
  for (const c of [...own].sort((a, b) => ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind))) {
    const f = lessonFor(place, c);
    if (f && !out.some((o) => o.fact === f.fact)) out.push(f);
  }
  return out.slice(0, max);
}

/** The overview's first line, read aloud on landing: "Cairo is in Egypt, in Africa." */
export function placeIntro(place: Place): string {
  const where = CONTINENT_NAMES[place.continent];
  if (place.continent === 'antarctica')
    return 'Welcome to Antarctica, the icy land at the bottom of the world!';
  if (place.city === place.country) return `Welcome to ${place.city}, a country in ${where}!`;
  if (place.country.includes(' and ')) return `Welcome to ${place.city}, in ${where}!`;
  return `Welcome to ${place.city}, in ${countryName(place.country)}, in ${where}!`;
}

/** A source URL's site name, for the small print: "UNESCO", "Britannica". */
export function sourceName(url: string): string {
  const host = new URL(url).hostname.replace(/^www\./, '');
  if (host.endsWith('unesco.org')) return 'UNESCO';
  if (host.endsWith('britannica.com')) return 'Britannica';
  if (host.endsWith('banrep.gov.co')) return 'Banco de la República, Colombia';
  return host;
}
