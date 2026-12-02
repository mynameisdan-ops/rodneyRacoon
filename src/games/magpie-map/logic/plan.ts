import type { Rng } from '../../../game/rng';
import { FLAG_WORDS } from '../content/flags';
import {
  GANG,
  MAGPIE_ID,
  SUSPECTS,
  TRAIT_WORDS,
  TREASURES,
  type Suspect,
  type TraitKind,
} from '../content/gang';
import {
  BANDS,
  CONTINENT_NAMES,
  PLACES,
  REGIONS,
  type Band,
  type Clue,
  type ClueKind,
  type Place,
  type RegionId,
} from '../content/places';
import { MM } from './config';

/**
 * Planning a case: the thief, the trail of cities, what each witness says, and the places offered
 * on each flight. Pure and seeded.
 */

export type Pic =
  | { type: 'flag'; code: string }
  | { type: 'art'; id: string }
  | { type: 'continent'; id: string }
  | { type: 'trait'; trait: TraitKind; value: string }
  | { type: 'icon'; kind: ClueKind };

/** One thing a witness says. */
export interface Said {
  kind: ClueKind | 'trait';
  say: string;
  pic: Pic;
  /** The clue's tag (destination clues) or the trait (thief clues). */
  tag: string;
}

export interface Hop {
  /** The three witnesses in this city, in order (market, museum, harbor). */
  witnesses: [Said, Said, Said];
  /** Place ids offered on the map, shuffled; one of them is the next city. */
  choices: string[];
}

export interface CasePlan {
  region: RegionId;
  /** 1..casesPerRegion. */
  caseNo: number;
  band: Band;
  thief: string;
  treasure: string;
  /** Place ids, first (where it was stolen) to last (where the thief hides). */
  trail: string[];
  /** One per city but the last. */
  hops: Hop[];
  seed: number;
}

const bandRank = (b: Band) => BANDS.indexOf(b);
const fits = (b: Band, player: Band) => bandRank(b) <= bandRank(player);

export function placesFor(band: Band): Place[] {
  return PLACES.filter((p) => fits(p.band, band));
}

/** Every clue a player of `band` can hear about `place`: its own, plus its flag and continent. */
export function cluesFor(place: Place, band: Band): Clue[] {
  const out: Clue[] = [];
  if (place.flag && FLAG_WORDS[place.flag]) {
    out.push({
      kind: 'flag',
      band: 'young',
      say: `The thief waved a flag that is ${FLAG_WORDS[place.flag]}.`,
      tag: `flag:${place.flag}`,
      src: 'country',
    });
  }
  out.push({
    kind: 'continent',
    band: 'young',
    say: `The thief wanted to go to ${CONTINENT_NAMES[place.continent]}!`,
    tag: `continent:${place.continent}`,
    src: 'country',
  });
  for (const c of place.clues) if (fits(c.band, band)) out.push(c);
  return out;
}

export function picFor(place: Place, clue: Clue): Pic {
  if (clue.kind === 'flag' && place.flag && clue.tag.startsWith('flag:'))
    return { type: 'flag', code: place.flag };
  if (clue.kind === 'continent') return { type: 'continent', id: place.continent };
  if (clue.pic) return { type: 'art', id: clue.pic };
  return { type: 'icon', kind: clue.kind };
}

function shuffle<T>(items: readonly T[], rng: Rng): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = rng.int(0, i);
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

/**
 * Two destination clues about `place`: one from the player's own band where there is one, the
 * other of a different kind. Young players get picture clues first; older ones get flag and
 * continent clues only when nothing else is left.
 */
export function pickClues(place: Place, band: Band, rng: Rng): Clue[] {
  const all = shuffle(cluesFor(place, band), rng);
  const score = (c: Clue) => {
    let s = bandRank(c.band) === bandRank(band) ? 4 : bandRank(c.band) * 1.2;
    if (band === 'young' && (c.pic || c.kind === 'flag' || c.kind === 'continent')) s += 3;
    if (band !== 'young' && (c.kind === 'flag' || c.kind === 'continent')) s -= 2.5;
    if (band === 'older' && c.kind === 'continent') s -= 3;
    return s + rng.next();
  };
  const ranked = all.map((c) => ({ c, s: score(c) })).sort((a, b) => b.s - a.s);
  const first = ranked[0]!.c;
  const second = (ranked.find((r) => r.c.kind !== first.kind) ?? ranked[1])!.c;
  return [first, second];
}

/** Places that could stand in for `answer` without contradicting `clues`. */
export function decoysFor(
  answer: Place,
  clues: readonly { tag: string }[],
  pool: readonly Place[],
  exclude: ReadonlySet<string>,
  band: Band,
): Place[] {
  const tags = new Set(clues.map((c) => c.tag));
  return pool.filter((p) => {
    if (p.id === answer.id || exclude.has(p.id)) return false;
    // Young players always get choices on other continents.
    if (band === 'young' && p.continent === answer.continent) return false;
    const own = cluesFor(p, 'older');
    return !own.some((c) => tags.has(c.tag));
  });
}

function weightedPick(items: readonly Place[], weight: (p: Place) => number, rng: Rng): Place {
  const total = items.reduce((a, p) => a + weight(p), 0);
  let roll = rng.next() * total;
  for (const p of items) {
    roll -= weight(p);
    if (roll <= 0) return p;
  }
  return items[items.length - 1]!;
}

export function thiefFor(region: RegionId, caseNo: number): Suspect {
  if (caseNo >= MM.casesPerRegion) return SUSPECTS.find((s) => s.id === MAGPIE_ID)!;
  const r = REGIONS.findIndex((x) => x.id === region);
  return GANG[(r * (MM.casesPerRegion - 1) + caseNo - 1) % GANG.length]!;
}

export function treasureFor(region: RegionId, caseNo: number): string {
  const r = REGIONS.findIndex((x) => x.id === region);
  return TREASURES[(r * MM.casesPerRegion + caseNo - 1) % TREASURES.length]!;
}

export interface PlanOptions {
  region: RegionId;
  caseNo: number;
  band: Band;
  seed: number;
  /** Place id → how often the child missed it; missed places come back more often. */
  misses?: Readonly<Record<string, number>>;
}

/** Plans a case. Starts and ends in the region; the cities between can be anywhere. */
export function planCase(opts: PlanOptions, rng: Rng): CasePlan {
  const { region, caseNo, band } = opts;
  const pool = placesFor(band);
  const misses = opts.misses ?? {};
  const weight = (p: Place) => 1 + MM.missWeight * Math.min(MM.missCap, misses[p.id] ?? 0);
  const local = pool.filter((p) => p.region === region);
  const length = MM.trailLength[band];
  const thief = thiefFor(region, caseNo);

  // Try a few trails; keep the first where every flight has enough wrong choices.
  for (let attempt = 0; attempt < 40; attempt++) {
    const start = weightedPick(local, weight, rng);
    const endPool = local.filter((p) => p.id !== start.id);
    if (endPool.length === 0) break;
    const end = weightedPick(endPool, weight, rng);
    const trail: Place[] = [start];
    const used = new Set([start.id, end.id]);
    while (trail.length < length - 1) {
      const prev = trail[trail.length - 1]!;
      const next = pool.filter((p) => !used.has(p.id) && p.country !== prev.country);
      if (next.length === 0) break;
      const p = weightedPick(next, weight, rng);
      used.add(p.id);
      trail.push(p);
    }
    trail.push(end);
    if (trail.length !== length) continue;

    const traits = shuffle<TraitKind>(['hat', 'scarf', 'item'], rng);
    const hops: Hop[] = [];
    let ok = true;
    for (let i = 0; i < trail.length - 1; i++) {
      const next = trail[i + 1]!;
      const clues = pickClues(next, band, rng);
      const decoys = decoysFor(next, clues, pool, used, band);
      const need = MM.choices[band] - 1;
      if (decoys.length < need) {
        ok = false;
        break;
      }
      const picked = shuffle(decoys, rng).slice(0, need);
      const trait = traits[i % traits.length]!;
      const traitSaid: Said = {
        kind: 'trait',
        say: TRAIT_WORDS[trait][thief[trait]]!,
        pic: { type: 'trait', trait, value: thief[trait] },
        tag: `${trait}:${thief[trait]}`,
      };
      const said: Said[] = clues.map((c) => ({
        kind: c.kind,
        say: c.say,
        pic: picFor(next, c),
        tag: c.tag,
      }));
      const witnesses = shuffle([said[0]!, said[1]!, traitSaid], rng) as [Said, Said, Said];
      hops.push({ witnesses, choices: shuffle([next.id, ...picked.map((p) => p.id)], rng) });
    }
    if (!ok) continue;
    return {
      region,
      caseNo,
      band,
      thief: thief.id,
      treasure: treasureFor(region, caseNo),
      trail: trail.map((p) => p.id),
      hops,
      seed: opts.seed,
    };
  }
  throw new Error(`No trail for ${region} case ${caseNo} (${band})`);
}
