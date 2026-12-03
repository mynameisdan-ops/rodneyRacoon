import { describe, expect, it } from 'vitest';
import { createRng } from '../../../game/rng';
import { FLAG_WORDS } from '../content/flags';
import { GANG, SUSPECTS, TRAIT_WORDS, type TraitKind } from '../content/gang';
import { BANDS, PLACES, REGIONS, getPlace } from '../content/places';
import { LESSONS } from '../content/lessons';
import { MM } from './config';
import { lessonFor, placeFacts, placeIntro } from './learn';
import { clampView, fitView, zoomAt } from './mapView';
import { project } from '../art/WorldMap';
import { accuse, ask, atHideout, caseStars, currentPlace, fly, startCase } from './play';
import { cluesFor, planCase, placesFor } from './plan';
import {
  afterCase,
  bandFor,
  difficultyFor,
  emptySave,
  migrateSave,
  nextCase,
  rankFor,
  summary,
} from './progress';

describe('places', () => {
  it('has 60 places with unique ids, 15 or more for the youngest', () => {
    expect(PLACES).toHaveLength(60);
    expect(new Set(PLACES.map((p) => p.id)).size).toBe(60);
    expect(placesFor('young').length).toBeGreaterThanOrEqual(15);
    expect(placesFor('middle')).toHaveLength(35);
  });

  it('cites a source for every clue: UNESCO, Britannica or another https page, never Wikipedia', () => {
    for (const p of PLACES) {
      expect(p.sources.country).toMatch(/^https:\/\/www\.britannica\.com\/place\//);
      for (const c of p.clues) {
        const url =
          c.src === 'site' ? p.sources.site : c.src === 'country' ? p.sources.country : c.src;
        expect(url, `${p.id}: ${c.say}`).toMatch(/^https:\/\//);
        expect(url).not.toMatch(/wikipedia/i);
      }
    }
  });

  it('has a drawn, described flag for every place with a flag', () => {
    for (const p of PLACES) if (p.flag) expect(FLAG_WORDS[p.flag], p.id).toBeTruthy();
  });

  it('gives each place at least two clues for its own band', () => {
    for (const p of PLACES) expect(cluesFor(p, p.band).length, p.id).toBeGreaterThanOrEqual(2);
  });

  it('starts and ends every region with at least two places for each band', () => {
    for (const b of BANDS)
      for (const r of REGIONS)
        expect(
          placesFor(b).filter((p) => p.region === r.id).length,
          `${r.id} ${b}`,
        ).toBeGreaterThanOrEqual(2);
  });

  it('keeps every caption short enough to read', () => {
    for (const p of PLACES)
      for (const c of p.clues) expect(c.say.length, c.say).toBeLessThanOrEqual(110);
  });
});

describe('the gang', () => {
  it('differs in every trait, and every trait has words', () => {
    for (const t of ['hat', 'scarf', 'item'] as TraitKind[]) {
      const values = SUSPECTS.map((s) => s[t]);
      expect(new Set(values).size).toBe(SUSPECTS.length);
      for (const v of values) expect(TRAIT_WORDS[t][v]).toBeTruthy();
    }
    expect(GANG).toHaveLength(6);
  });
});

describe('planCase', () => {
  it('plans every case in every region for every band, with one right answer per flight', () => {
    for (const band of BANDS)
      for (const r of REGIONS)
        for (let caseNo = 1; caseNo <= MM.casesPerRegion; caseNo++)
          for (let seed = 1; seed <= 6; seed++) {
            const plan = planCase(
              { region: r.id, caseNo, band, seed },
              createRng(seed * 101 + caseNo),
            );
            expect(plan.trail).toHaveLength(MM.trailLength[band]);
            expect(new Set(plan.trail).size).toBe(plan.trail.length);
            expect(getPlace(plan.trail[0]!).region).toBe(r.id);
            expect(getPlace(plan.trail.at(-1)!).region).toBe(r.id);
            expect(plan.hops).toHaveLength(plan.trail.length - 1);
            const traits = new Set<string>();
            plan.hops.forEach((hop, i) => {
              const next = plan.trail[i + 1]!;
              expect(hop.choices).toHaveLength(MM.choices[band]);
              expect(hop.choices).toContain(next);
              expect(hop.choices).not.toContain(plan.trail[i]);
              const tags = hop.witnesses.filter((w) => w.kind !== 'trait').map((w) => w.tag);
              expect(tags).toHaveLength(2);
              for (const c of hop.choices) {
                const place = getPlace(c);
                expect(placesFor(band).map((p) => p.id)).toContain(c);
                if (c === next) continue;
                const own = cluesFor(place, 'older').map((x) => x.tag);
                for (const t of tags) expect(own, `${c} shares ${t}`).not.toContain(t);
                if (band === 'young') expect(place.continent).not.toBe(getPlace(next).continent);
              }
              hop.witnesses
                .filter((w) => w.kind === 'trait')
                .forEach((w) => traits.add(w.tag.split(':')[0]!));
            });
            expect(traits.size).toBe(Math.min(3, plan.hops.length));
            if (caseNo === MM.casesPerRegion) expect(plan.thief).toBe('magpie');
            else expect(plan.thief).not.toBe('magpie');
          }
  });

  it('brings missed places back more often', () => {
    let withMiss = 0;
    let without = 0;
    for (let seed = 1; seed <= 200; seed++) {
      const a = planCase({ region: 'europe', caseNo: 1, band: 'middle', seed }, createRng(seed));
      const b = planCase(
        { region: 'europe', caseNo: 1, band: 'middle', seed, misses: { cairo: 4 } },
        createRng(seed),
      );
      if (a.trail.includes('cairo')) without++;
      if (b.trail.includes('cairo')) withMiss++;
    }
    expect(withMiss).toBeGreaterThan(without);
  });
});

function play(seed: number, wrongFirst: boolean) {
  const plan = planCase({ region: 'asia', caseNo: 2, band: 'middle', seed }, createRng(seed));
  let s = startCase(plan, 7);
  for (let i = 0; i < plan.hops.length; i++) {
    s = ask(ask(ask(s, 0), 1), 2);
    const right = plan.trail[i + 1]!;
    if (wrongFirst && i === 0) {
      const wrong = plan.hops[0]!.choices.find((c) => c !== right)!;
      s = fly(s, wrong);
      expect(s.where.kind).toBe('wrong');
      expect(currentPlace(s)).toBe(wrong);
      s = fly(s, plan.trail[0]!);
      expect(s.where).toEqual({ kind: 'trail', index: 0 });
    }
    s = fly(s, right);
  }
  return s;
}

describe('playing a case', () => {
  it('follows the trail to the hideout, notes every clue, and catches the right thief', () => {
    let s = play(3, false);
    expect(atHideout(s)).toBe(true);
    expect(s.notes).toHaveLength(3 * s.plan.hops.length);
    expect(s.ending).toBeNull();
    s = accuse(s, s.plan.thief);
    expect(s.ending).toBe('caught');
    expect(caseStars(s)).toBeGreaterThanOrEqual(2);
  });

  it('charges asking only once', () => {
    const plan = planCase({ region: 'asia', caseNo: 2, band: 'middle', seed: 1 }, createRng(1));
    const s = ask(startCase(plan, 7), 0);
    expect(ask(s, 0)).toBe(s);
    expect(s.hours).toBe(MM.askHours);
  });

  it('a wrong flight costs time and the second star, never the case', () => {
    let s = play(4, true);
    expect(s.wrongFlights).toBe(1);
    expect(s.missed).toEqual([s.plan.trail[1]]);
    s = accuse(s, s.plan.thief);
    expect(caseStars(s)).toBe(1);
  });

  it('the wrong suspect lets the thief get away', () => {
    const s = play(5, false);
    const other = SUSPECTS.find((x) => x.id !== s.plan.thief)!.id;
    expect(accuse(s, other).ending).toBe('wrongThief');
  });

  it('running out of the week ends the case', () => {
    const plan = planCase({ region: 'asia', caseNo: 2, band: 'middle', seed: 9 }, createRng(9));
    let s = startCase(plan, 1);
    const wrong = plan.hops[0]!.choices.find((c) => c !== plan.trail[1])!;
    for (let i = 0; i < 10 && !s.ending; i++) s = fly(fly(s, wrong), plan.trail[0]!);
    expect(s.ending).toBe('outOfTime');
  });
});

describe('the save', () => {
  it('moves a region on after a catch, and keeps the best stars', () => {
    let s = play(3, false);
    s = accuse(s, s.plan.thief);
    const save = afterCase(emptySave(), s);
    expect(save.solved.asia).toBe(2);
    expect(nextCase(save, 'asia')).toBe(3);
    expect(save.catches).toBe(1);
    expect(save.passport).toEqual(s.visited);
    expect(summary(save).stars).toBe(caseStars(s));
  });

  it('remembers misses, and forgets them as the place is found', () => {
    let s = play(4, true);
    const missed = s.plan.trail[1]!;
    s = accuse(s, 'nobody');
    const save = afterCase(emptySave(), s);
    expect(save.misses[missed]).toBe(1);
    expect(save.solved.asia).toBeUndefined();
  });

  it('migrates junk to an empty save and keeps what is valid', () => {
    expect(migrateSave(null)).toEqual(emptySave());
    const m = migrateSave({
      solved: { asia: 3, mars: 2 },
      stars: { 'asia-1': 3, 'asia-2': 9 },
      passport: ['tokyo', 'atlantis'],
      misses: { cairo: 2, nowhere: 1 },
      catches: 4,
      settings: { difficulty: 'hard', voice: false, days: 10 },
    });
    expect(m.solved).toEqual({ asia: 3 });
    expect(m.stars).toEqual({ 'asia-1': 3 });
    expect(m.passport).toEqual(['tokyo']);
    expect(m.misses).toEqual({ cairo: 2 });
    expect(m.settings).toEqual({ difficulty: 'hard', voice: false, days: 10 });
  });

  it('turns an old age-band setting into a difficulty', () => {
    const d = (band: unknown) => migrateSave({ settings: { band } }).settings.difficulty;
    expect(d('young')).toBe('easy');
    expect(d('middle')).toBe('medium');
    expect(d('older')).toBe('hard');
    expect(d('auto')).toBe('auto');
    expect(d('bogus')).toBe('auto');
    expect(migrateSave({ settings: { difficulty: 'nope' } }).settings.difficulty).toBe('auto');
  });

  it('picks a difficulty by age, or the one the parent set, and plans its band', () => {
    expect(difficultyFor(emptySave(), 6)).toBe('easy');
    expect(difficultyFor(emptySave(), 9)).toBe('medium');
    expect(difficultyFor(emptySave(), 11)).toBe('hard');
    expect(difficultyFor(emptySave(), null)).toBe('medium');
    const hard = {
      ...emptySave(),
      settings: { ...emptySave().settings, difficulty: 'hard' as const },
    };
    expect(difficultyFor(hard, 6)).toBe('hard');
    expect(bandFor(hard, 6)).toBe('older');
  });

  it('names ranks by catches', () => {
    expect(rankFor(0)).toBe('Rookie');
    expect(rankFor(5)).toBe('Sleuth');
    expect(rankFor(30)).toBe('Chief Inspector');
  });
});

describe('place facts', () => {
  it('has a plain fact and a "learn more" for every clue of every place', () => {
    for (const p of PLACES)
      for (const c of p.clues) {
        const f = lessonFor(p, c);
        expect(f, `${p.id} ${c.tag}`).not.toBeNull();
        expect(f!.fact.length, `${p.id} ${c.tag}`).toBeLessThanOrEqual(110);
        expect(f!.more.length, `${p.id} ${c.tag}`).toBeLessThanOrEqual(280);
        expect(f!.fact + f!.more).not.toMatch(/[{}]/);
        expect(f!.src).toMatch(/^https:\/\//);
        expect(f!.src).not.toMatch(/wikipedia/i);
      }
  });

  it('has no lesson left over that no clue uses', () => {
    const used = new Set<string>();
    for (const p of PLACES)
      for (const c of p.clues) used.add(LESSONS[`${p.id}:${c.tag}`] ? `${p.id}:${c.tag}` : c.tag);
    expect(Object.keys(LESSONS).filter((k) => !used.has(k))).toEqual([]);
  });

  it('gives every place at least one fact for every band, landmarks first', () => {
    for (const p of PLACES)
      for (const b of BANDS) {
        if (BANDS.indexOf(p.band) > BANDS.indexOf(b)) continue;
        const facts = placeFacts(p, b);
        expect(facts.length, `${p.id} ${b}`).toBeGreaterThan(0);
        expect(facts.length).toBeLessThanOrEqual(MM.overviewFacts);
      }
    expect(placeFacts(getPlace('cairo'), 'young')[0]!.tag).toBe('pyramids');
    expect(placeIntro(getPlace('newyork'))).toBe(
      'Welcome to New York, in the United States, in North America!',
    );
  });
});

describe('map view', () => {
  it('fits the trail, stays on the map and zooms around a point', () => {
    const near = fitView([project(48.9, 2.35), project(48.2, 4)]);
    expect(near.w).toBeCloseTo(1200 / MM.startZoom);
    const far = fitView([project(48.9, 2.35), project(-33.9, 151.2)]);
    expect(far.w).toBeGreaterThan(near.w);
    const v = clampView({ x: -50, y: 9999, w: 10 });
    expect(v.x).toBe(0);
    expect(v.w).toBe(1200 / MM.maxZoom);
    expect(v.y + v.w * (520 / 1200)).toBeCloseTo(520);
    const z = zoomAt({ x: 0, y: 0, w: 1200 }, 2, 620, 268, 1240);
    expect(z.w).toBe(600);
    expect(z.x + (620 * 600) / 1240).toBeCloseTo((620 * 1200) / 1240);
  });
});
