import { PHOTO_CREDITS, type PhotoCredit } from '../content/photoCredits';

/**
 * Real photos of the places and facts (from Wikimedia Commons, each free to reuse with credit:
 * see `content/photoCredits.ts`). The files live in `../photos/` and ship with the app, so they
 * work offline; nothing is fetched at run time.
 */

const FILES = import.meta.glob<string>('../photos/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
});

export interface Photo extends PhotoCredit {
  /** The file's URL in the built app. */
  src: string;
}

/** The photo for a place (`place:<id>`) or a lesson key, if there is one. */
export function photoFor(key: string): Photo | null {
  const credit = PHOTO_CREDITS[key];
  if (!credit) return null;
  const src = FILES[`../photos/${credit.file}`];
  return src ? { ...credit, src } : null;
}
