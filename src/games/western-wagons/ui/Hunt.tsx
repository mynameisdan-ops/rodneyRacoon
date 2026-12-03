import { shellPaused } from '../../../ui/leaveMenu';
import { useEffect, useMemo, useRef, useState, type PointerEvent } from 'react';
import { playSfx } from '../../../audio/engine';
import { randomSeed } from '../../../game/rng';
import { AnimalView, Bundle } from '../art/Animals';
import { Backdrop } from '../art/Backdrop';
import { HUNT_CARD } from '../content/stops';
import { WW } from '../logic/config';
import {
  afterHunt,
  ANIMAL,
  animalX,
  hitTest,
  huntPlan,
  huntResult,
  shotsFor,
  type HuntResult,
} from '../logic/hunt';
import { regionAt } from '../logic/route';
import type { Trip } from '../logic/trip';
import { FactCard } from './Bits';

/**
 * The hunt: 20 seconds of animals running across a meadow. Tap one to catch it; it turns into a
 * food bundle in a puff of dust. Only 100 pounds fit in the wagon.
 */
export function Hunt({ trip, onDone }: { trip: Trip; onDone(t: Trip): void }) {
  const region = regionAt(trip.next);
  const plan = useMemo(() => huntPlan(region, randomSeed(), trip.hunts), [region, trip.hunts]);
  const [t, setT] = useState(0);
  const [caught, setCaught] = useState<Map<number, { x: number; y: number }>>(new Map());
  const [shots, setShots] = useState(shotsFor(trip));
  const [puffs, setPuffs] = useState<{ id: number; x: number; y: number }[]>([]);
  const [result, setResult] = useState<HuntResult | null>(null);
  const startShots = useRef(shotsFor(trip));
  const field = useRef<HTMLDivElement>(null);
  const over = t >= WW.hunt.ms || shots <= 0;

  useEffect(() => {
    if (result) return;
    let raf = 0;
    let last = performance.now();
    const frame = (now: number) => {
      const dt = Math.min(100, now - last);
      last = now;
      if (!document.hidden && !shellPaused()) setT((v) => v + dt);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [result]);

  useEffect(() => {
    if (!over || result) return;
    const id = window.setTimeout(() => {
      const r = huntResult(plan, new Set(caught.keys()), startShots.current - shots);
      setResult(r);
      playSfx(r.carried > 0 ? 'tally' : 'tap');
    }, 700);
    return () => window.clearTimeout(id);
  }, [over, result, plan, caught, shots]);

  const tap = (e: PointerEvent<HTMLDivElement>) => {
    if (over || !field.current) return;
    const r = field.current.getBoundingClientRect();
    const x = ((e.clientX - r.left) * 1280) / r.width;
    const y = ((e.clientY - r.top) * 800) / r.height;
    setShots((s) => s - 1);
    playSfx('pop');
    const id = puffs.length;
    setPuffs((p) => [...p, { id, x, y }]);
    const hit = hitTest(plan, t, x, y, new Set(caught.keys()));
    if (hit) {
      const ax = animalX(hit, t) ?? x;
      setCaught((m) => new Map(m).set(hit.id, { x: ax, y: hit.y }));
      playSfx('puff');
    }
  };

  const left = Math.max(0, Math.ceil((WW.hunt.ms - t) / 1000));

  return (
    <div className="ww-hunt">
      <Backdrop region={region} />
      <div className="ww-hunt__field" ref={field} onPointerDown={tap}>
        {plan.map((a) => {
          if (caught.has(a.id)) return null;
          const x = animalX(a, t);
          if (x === null) return null;
          const { w, h } = ANIMAL[a.kind];
          return (
            <div
              key={a.id}
              className="ww-hunt__animal"
              style={{ transform: `translate(${x - w / 2}px, ${a.y - h}px)` }}
            >
              <AnimalView kind={a.kind} facing={a.dir === 1 ? 'right' : 'left'} />
            </div>
          );
        })}
        {[...caught.entries()].map(([id, p]) => (
          <div
            key={id}
            className="ww-hunt__bundle"
            style={{ transform: `translate(${p.x - 30}px, ${p.y - 60}px)` }}
          >
            <Bundle size={60} />
          </div>
        ))}
        {puffs.slice(-6).map((p) => (
          <span key={p.id} className="ww-hunt__puff" style={{ left: p.x, top: p.y }} />
        ))}
      </div>
      <div className="ww-hunt__hud">
        <span className="ww-chip">Time: {left}</span>
        <span className="ww-chip">Shots: {shots}</span>
        <span className="ww-chip">Caught: {caught.size}</span>
      </div>
      {t < 2500 && !result && <div className="ww-hunt__tip">Tap the animals!</div>}
      {result && (
        <div className="ww-overlay">
          <div className="ww-card ww-hunt__result">
            <h2 className="ww-card__title">
              {result.carried > 0 ? `${result.carried} pounds of food!` : 'No luck this time'}
            </h2>
            {result.pounds > WW.hunt.carry && (
              <p className="ww-event__text">
                You caught {result.pounds} pounds, but only {WW.hunt.carry} fit in the wagon.
              </p>
            )}
            <FactCard card={HUNT_CARD} />
            <button
              type="button"
              className="ww-btn ww-btn--go"
              onClick={() => onDone(afterHunt(trip, result))}
              autoFocus
            >
              Back to the wagon ▶
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
