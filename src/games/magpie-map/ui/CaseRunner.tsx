import { MenuButton } from '../../../ui/MenuButton';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { avatarForProfile } from '../../../art/hero/avatar';
import { Hero } from '../../../art/hero/Hero';
import { Rodney } from '../../../art/rodney/Rodney';
import { playSfx, playSting } from '../../../audio/engine';
import type { PlayerView } from '../../../suite/contract';
import { Coin } from '../../../ui/icons';
import { Stars } from '../../../ui/Stars';
import { HIDING, SHRUGS, SUSPECTS, WITNESSES, getSuspect } from '../content/gang';
import { REGIONS, getPlace } from '../content/places';
import { Backdrop } from '../art/Backdrop';
import { SuspectArt, WitnessArt, type WitnessKind } from '../art/Cast';
import { Flag } from '../art/Flags';
import { Picture } from '../art/Pictures';
import { MAP_H, MAP_W, WorldMap, project } from '../art/WorldMap';
import {
  accuse,
  ask,
  atHideout,
  caseStars,
  currentPlace,
  flightChoices,
  fly,
  hoursLeft,
  witnessSays,
  type CaseState,
} from '../logic/play';
import type { Said } from '../logic/plan';
import { CluePic, Notebook, Suns, uniqueTraits } from './parts';
import { hush, say } from './voice';
import { PlaceCard } from './PlaceCard';
import { photoFor } from '../art/photos';
import { ZoomMap } from './ZoomMap';

const WITNESS_KIND: WitnessKind[] = ['goat', 'owl', 'pelican'];
const WITNESS_PITCH = [1.35, 0.75, 1.0];

type View =
  | { kind: 'briefing' }
  | { kind: 'city' }
  | { kind: 'witness'; w: number }
  | { kind: 'map' }
  | { kind: 'flying'; from: string; to: string; next: CaseState }
  | { kind: 'lineup' }
  | { kind: 'end' }
  | { kind: 'postcard' };

interface Props {
  player: PlayerView;
  start: CaseState;
  voice: boolean;
  /** The case ended: the final state (the game saves it and pays coins). Returns coins added. */
  onEnd(s: CaseState): number;
  /** Back to headquarters. */
  onLeave(): void;
  /** Same case again with fresh clues. */
  onRetry(): void;
}

export function CaseRunner({ player, start, voice, onEnd, onLeave, onRetry }: Props) {
  const [s, setS] = useState(start);
  const [view, setView] = useState<View>({ kind: 'briefing' });
  const [notebook, setNotebook] = useState(false);
  /** The place overview: shown on landing, and again from the city's name. */
  const [about, setAbout] = useState(false);
  const [coins, setCoins] = useState(0);
  const speak = useCallback(
    (text: string, pitch = 1) => {
      if (voice) say(text, pitch);
    },
    [voice],
  );
  useEffect(() => () => hush(), []);

  const place = getPlace(currentPlace(s));
  const thief = getSuspect(s.plan.thief);
  const hero = useMemo(() => avatarForProfile(player), [player]);

  const finish = useCallback(
    (next: CaseState) => {
      setS(next);
      setCoins(onEnd(next));
      setView({ kind: 'end' });
      if (next.ending === 'caught') {
        playSting('win');
      } else playSting('retry');
    },
    [onEnd],
  );

  // ---------- Briefing ----------
  if (view.kind === 'briefing') {
    const from = getPlace(s.plan.trail[0]!);
    const line = `Detective! ${cap(s.plan.treasure)} was stolen in ${from.city}! Follow the thief!`;
    return (
      <Briefing
        line={line}
        speak={speak}
        thiefId={s.plan.thief}
        from={from.id}
        scarf={player.color}
        treasure={s.plan.treasure}
        onGo={() => {
          hush();
          setView({ kind: 'city' });
          setAbout(true);
        }}
        onLeave={onLeave}
      />
    );
  }

  // ---------- Flight ----------
  if (view.kind === 'flying') {
    return (
      <Flight
        from={view.from}
        to={view.to}
        onDone={() => {
          if (view.next.ending) finish(view.next);
          else {
            setS(view.next);
            setView({ kind: 'city' });
            setAbout(true);
          }
        }}
      />
    );
  }

  // ---------- The end ----------
  if (view.kind === 'end') {
    const caught = s.ending === 'caught';
    const stars = caseStars(s);
    return (
      <div className="mm-root mm-end">
        <Backdrop region={place.region} seed={3} />
        <div className="mm-end__stage">
          <Hero avatar={hero} pose={caught ? 'cheer' : 'idle'} size={270} />
          <SuspectArt suspect={thief} size={260} pose={caught ? 'caught' : 'laugh'} />
          {caught && <Rodney pose="cheer" scarf={player.color} size={220} />}
        </div>
        <div className="mm-card mm-end__card">
          <h2 className="mm-card__title">
            {caught ? `You caught ${thief.name}!` : 'They got away this time!'}
          </h2>
          <p className="mm-card__line">
            {caught
              ? `${cap(s.plan.treasure)} is back!`
              : s.ending === 'outOfTime'
                ? 'The week ran out. Try again!'
                : `It was ${thief.name}. Try again!`}
          </p>
          {caught && (
            <div className="mm-card__row">
              <Stars count={stars} size={60} />
              <span className="mm-card__coins">
                <Coin size={44} /> +{coins}
              </span>
            </div>
          )}
          <div className="mm-card__row">
            {caught ? (
              <button
                type="button"
                className="mm-btn mm-btn--go"
                onClick={() => setView({ kind: 'postcard' })}
                autoFocus
              >
                Postcard ▶
              </button>
            ) : (
              <>
                <button
                  type="button"
                  className="mm-btn mm-btn--small"
                  onClick={onLeave}
                  aria-label="Back"
                >
                  ◀
                </button>
                <button type="button" className="mm-btn mm-btn--go" onClick={onRetry} autoFocus>
                  Try again ▶
                </button>
              </>
            )}
          </div>
        </div>
        <EndVoice caught={caught} thief={thief.name} speak={speak} />
      </div>
    );
  }

  // ---------- Postcard ----------
  if (view.kind === 'postcard') {
    return <Postcard trail={s.visited} speak={speak} onDone={onLeave} />;
  }

  // ---------- The lineup ----------
  if (view.kind === 'lineup') {
    const traits = uniqueTraits(s.notes);
    return (
      <div className="mm-root mm-lineup">
        <Backdrop region={place.region} seed={5} />
        <div className="mm-lineup__head">
          <h2>Who is the thief?</h2>
          <div className="mm-lineup__clues">
            {traits.map((n, i) => (
              <span key={i} className="mm-lineup__clue">
                <CluePic pic={n.said.pic} size={64} />
              </span>
            ))}
          </div>
        </div>
        <div className="mm-lineup__row">
          {SUSPECTS.map((x) => (
            <button
              key={x.id}
              type="button"
              className="mm-suspect"
              onClick={() => {
                const next = accuse(s, x.id);
                finish(next);
              }}
            >
              <SuspectArt suspect={x} size={210} />
              <span className="mm-suspect__name">{x.name}</span>
            </button>
          ))}
        </div>
        <LineupVoice speak={speak} />
      </div>
    );
  }

  // ---------- The map ----------
  if (view.kind === 'map') {
    const choices = flightChoices(s);
    const here = currentPlace(s);
    const hereM = project(place.lat, place.lon);
    const pick = (c: string) => {
      const next = fly(s, c);
      playSfx('whoosh');
      setView({ kind: 'flying', from: here, to: c, next });
    };
    return (
      <div className="mm-root mm-mapview">
        <div className="mm-mapview__map">
          <ZoomMap
            width={MAP_PX}
            labels
            focus={[hereM, ...choices.map((c) => project(getPlace(c).lat, getPlace(c).lon))]}
            overlay={(toScreen) => {
              const h = toScreen(hereM.x, hereM.y);
              const pts = choices.map((c) => {
                const m = project(getPlace(c).lat, getPlace(c).lon);
                return toScreen(m.x, m.y);
              });
              const tags = spreadPins(
                choices.map((c, k) => ({
                  x: pts[k]!.x,
                  y: pts[k]!.y - PIN_LIFT,
                  w: pinWidth(getPlace(c).city),
                })),
                [
                  { x: h.x, y: h.y + 30, w: pinWidth(place.city) - 40 },
                  ...pts.map((q) => ({ x: q.x, y: q.y, w: 24 })),
                ],
              );
              return (
                <>
                  <svg className="mm-mapview__lines" width={MAP_PX} height={MAP_PX_H} aria-hidden>
                    {pts.map((q, k) => (
                      <path
                        key={choices[k]}
                        d={`M${h.x} ${h.y}Q${(h.x + q.x) / 2} ${Math.min(h.y, q.y) - 50} ${q.x} ${q.y}`}
                        fill="none"
                        stroke="#fff"
                        strokeWidth={3}
                        strokeDasharray="8 8"
                        opacity={0.7}
                      />
                    ))}
                    {pts.map((q, k) => (
                      <path
                        key={`l${choices[k]}`}
                        d={`M${q.x} ${q.y}L${tags[k]!.x} ${tags[k]!.y + 22}`}
                        stroke="#1a1220"
                        strokeWidth={3}
                      />
                    ))}
                    {pts.map((q, k) => (
                      <circle
                        key={`d${choices[k]}`}
                        cx={q.x}
                        cy={q.y}
                        r={8}
                        fill="#fffaf0"
                        stroke="#1a1220"
                        strokeWidth={3}
                      />
                    ))}
                    <circle
                      cx={h.x}
                      cy={h.y}
                      r={10}
                      fill="#e0433a"
                      stroke="#1a1220"
                      strokeWidth={3}
                    />
                  </svg>
                  <div className="mm-pin mm-pin--here" style={{ left: h.x, top: h.y }}>
                    <span>{place.city}</span>
                  </div>
                  {choices.map((c, k) => {
                    const p = getPlace(c);
                    return (
                      <button
                        key={c}
                        type="button"
                        className="mm-pin"
                        style={{ left: tags[k]!.x, top: tags[k]!.y }}
                        onClick={() => pick(c)}
                      >
                        <span className="mm-pin__tag">
                          <span className="mm-pin__pic">
                            {p.landmark ? (
                              <Picture id={p.landmark} size={40} />
                            ) : p.flag ? (
                              <Flag code={p.flag} width={40} />
                            ) : (
                              <Picture id="falls" size={40} />
                            )}
                          </span>
                          <span className="mm-pin__name">{p.city}</span>
                        </span>
                      </button>
                    );
                  })}
                </>
              );
            }}
          />
        </div>
        <div className="mm-topbar">
          <button
            type="button"
            className="mm-btn mm-btn--small"
            onClick={() => setView({ kind: 'city' })}
            aria-label="Back"
          >
            ◀
          </button>
          <div className="mm-chip">
            {s.where.kind === 'wrong' ? 'Fly back' : 'Where did the thief go?'}
          </div>
          <Suns hours={s.hours} budget={s.budget} />
          <button
            type="button"
            className="mm-btn mm-btn--small"
            onClick={() => setNotebook(true)}
            aria-label="Notebook"
          >
            📒
          </button>
        </div>
        {notebook && <Notebook notes={s.notes} onClose={() => setNotebook(false)} />}
      </div>
    );
  }

  // ---------- A city ----------
  const hideout = atHideout(s);
  const wrong = s.where.kind === 'wrong';
  const witness = view.kind === 'witness' ? view.w : null;
  const asked = (w: number) => s.asked.includes(`${place.id}:${w}`);
  const lineFor = (w: number): { said: Said | null; text: string } => {
    const said = witnessSays(s, w);
    if (said) return { said, text: said.say };
    if (hideout) return { said: null, text: HIDING[w]! };
    return { said: null, text: SHRUGS[w]! };
  };
  const open = (w: number) => {
    const next = ask(s, w);
    const { said, text } = lineFor(w);
    playSfx(said ? 'sparkle' : 'tap');
    speak(text, WITNESS_PITCH[w]);
    if (next.ending) {
      finish(next);
      return;
    }
    setS(next);
    setView({ kind: 'witness', w });
  };
  return (
    <div className="mm-root mm-city">
      <Backdrop region={place.region} seed={place.city.length} />
      {place.landmark ? (
        <div className="mm-city__landmark">
          <Picture id={place.landmark} size={400} />
        </div>
      ) : (
        place.flag && (
          <div className="mm-city__landmark mm-city__pole">
            <svg width={400} height={400} viewBox="0 0 100 100" aria-hidden>
              <rect
                x={22}
                y={8}
                width={5}
                height={88}
                rx={2}
                fill="#d8d2c4"
                stroke="#1a1220"
                strokeWidth={2}
              />
              <circle cx={24.5} cy={7} r={4} fill="#f6b52a" stroke="#1a1220" strokeWidth={2} />
            </svg>
            <span className="mm-city__flag">
              <Flag code={place.flag} width={210} />
            </span>
          </div>
        )
      )}
      {!wrong && !hideout && <Feather />}
      <div className="mm-city__hero">
        <Hero avatar={hero} pose="idle" size={250} />
      </div>
      <div className="mm-topbar">
        <button
          type="button"
          className="mm-btn mm-btn--small"
          onClick={onLeave}
          aria-label="Back to the Bureau"
        >
          ⌂
        </button>
        <MenuButton className="mm-btn mm-btn--small" />
        <button
          type="button"
          className="mm-chip mm-chip--city"
          onClick={() => setAbout(true)}
          aria-label={`About ${place.city}`}
        >
          {place.flag && <Flag code={place.flag} width={54} />}
          <span>{place.city}</span>
          <span className="mm-chip__info" aria-hidden>
            i
          </span>
        </button>
        <Suns hours={s.hours} budget={s.budget} />
        <button
          type="button"
          className="mm-btn mm-btn--small"
          onClick={() => setNotebook(true)}
          aria-label="Notebook"
        >
          📒
        </button>
      </div>
      <div className="mm-doors">
        {WITNESSES.map((wi, w) => (
          <button
            key={wi.id}
            type="button"
            className={`mm-door${asked(w) ? ' mm-door--asked' : ''}`}
            onClick={() => open(w)}
          >
            <span className="mm-door__who">
              <WitnessArt kind={WITNESS_KIND[w]!} size={150} />
            </span>
            <span className="mm-door__place">{wi.place}</span>
            {asked(w) && <span className="mm-door__tick">✓</span>}
          </button>
        ))}
      </div>
      <div className="mm-city__go">
        {hideout ? (
          <button
            type="button"
            className="mm-btn mm-btn--go"
            onClick={() => setView({ kind: 'lineup' })}
          >
            Who is it?
          </button>
        ) : (
          <button
            type="button"
            className="mm-btn mm-btn--go"
            onClick={() => setView({ kind: 'map' })}
          >
            {wrong ? 'Fly back ✈' : 'Fly ✈'}
          </button>
        )}
      </div>
      {witness !== null && (
        <WitnessCard
          w={witness}
          line={lineFor(witness)}
          voice={voice}
          onReplay={() => speak(lineFor(witness).text, WITNESS_PITCH[witness])}
          onClose={() => {
            hush();
            setView({ kind: 'city' });
          }}
        />
      )}
      {notebook && <Notebook notes={s.notes} onClose={() => setNotebook(false)} />}
      {about && witness === null && (
        <PlaceCard
          place={place}
          band={s.plan.band}
          voice={voice}
          speak={speak}
          onClose={() => {
            hush();
            setAbout(false);
          }}
        />
      )}
      {hoursLeft(s) <= 12 && <div className="mm-hurry">Hurry! The week is almost over.</div>}
    </div>
  );
}

const MAP_PX = 1240;
const MAP_PX_H = (MAP_PX * MAP_H) / MAP_W;
/** How far above its dot a city's tag sits. */
const PIN_LIFT = 46;
/** A city tag's width in design px (a picture and the name). */
const pinWidth = (city: string) => 70 + city.length * 13;

type Box = { x: number; y: number; w: number };

/**
 * Nudges the map's city tags apart, and off the current city's tag and the dots, so none hides
 * another. Tags whose dot is off the map (panned away) are left where they are, out of sight.
 */
function spreadPins(tags: Box[], fixed: Box[]) {
  const H = 76;
  const out = tags.map((p) => ({ ...p }));
  const onMap = tags.map(
    (t) => t.x >= 0 && t.x <= MAP_PX && t.y + PIN_LIFT >= 0 && t.y <= MAP_PX_H,
  );
  for (let round = 0; round < 60; round++) {
    let moved = false;
    for (let i = 0; i < out.length; i++) {
      if (!onMap[i]) continue;
      const a = out[i]!;
      const others = [
        ...out.filter((_, j) => j !== i && onMap[j]).map((b) => ({ ...b, h: H, share: 0.5 })),
        ...fixed.map((b) => ({ ...b, h: b.w < 40 ? 24 : 46, share: 1 })),
      ];
      for (const b of others) {
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const ox = (a.w + b.w) / 2 + 6 - Math.abs(dx);
        const oy = (H + b.h) / 2 - Math.abs(dy);
        if (ox <= 0 || oy <= 0) continue;
        moved = true;
        if (ox < oy) a.x += Math.sign(dx || 1) * ox * b.share;
        else a.y += Math.sign(dy || -1) * oy * b.share;
      }
      a.x = Math.max(a.w / 2, Math.min(MAP_PX - a.w / 2, a.x));
      a.y = Math.max(H / 2, Math.min(MAP_PX_H - H / 2, a.y));
    }
    if (!moved) break;
  }
  return out;
}

const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

function WitnessCard({
  w,
  line,
  voice,
  onReplay,
  onClose,
}: {
  w: number;
  line: { said: Said | null; text: string };
  voice: boolean;
  onReplay(): void;
  onClose(): void;
}) {
  return (
    <div className="mm-overlay" onPointerDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="mm-witness">
        <div className="mm-witness__who">
          <WitnessArt kind={WITNESS_KIND[w]!} size={330} pose="talk" />
          <span className="mm-witness__name">{WITNESSES[w]!.name}</span>
        </div>
        <div className="mm-bubble">
          {line.said && (
            <div className="mm-bubble__pic">
              <CluePic pic={line.said.pic} size={170} />
            </div>
          )}
          <p className="mm-bubble__text">{line.text}</p>
          <div className="mm-bubble__btns">
            {voice && (
              <button
                type="button"
                className="mm-btn mm-btn--small"
                onClick={onReplay}
                aria-label="Say it again"
              >
                🔊
              </button>
            )}
            <button type="button" className="mm-btn" onClick={onClose} autoFocus>
              OK ✓
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Briefing({
  line,
  speak,
  thiefId,
  from,
  scarf,
  treasure,
  onGo,
  onLeave,
}: {
  line: string;
  speak(text: string, pitch?: number): void;
  thiefId: string;
  from: string;
  scarf: string;
  treasure: string;
  onGo(): void;
  onLeave(): void;
}) {
  useEffect(() => speak(line, 0.9), [line, speak]);
  const place = getPlace(from);
  return (
    <div className="mm-root mm-briefing">
      <Backdrop region="hq" />
      <div className="mm-briefing__rodney">
        <Rodney pose="wave" scarf={scarf} size={330} />
      </div>
      <div className="mm-bubble mm-briefing__bubble">
        <p className="mm-bubble__text">{line}</p>
        <div className="mm-briefing__facts">
          <span className="mm-treasure">
            <TreasureArt />
            <span>{cap(treasure)}</span>
          </span>
          <span className="mm-briefing__from">
            {place.flag && <Flag code={place.flag} width={90} />}
            <span>{place.city}</span>
          </span>
          <span className="mm-briefing__thief mm-silhouette">
            <SuspectArt suspect={getSuspect(thiefId)} size={170} />
            <span className="mm-briefing__q">?</span>
          </span>
        </div>
      </div>
      <div className="mm-briefing__btns">
        <button type="button" className="mm-btn mm-btn--small" onClick={onLeave} aria-label="Back">
          ◀
        </button>
        <button type="button" className="mm-btn mm-btn--go" onClick={onGo} autoFocus>
          Go! ▶
        </button>
      </div>
    </div>
  );
}

function TreasureArt() {
  return (
    <svg width={90} height={90} viewBox="0 0 100 100" aria-hidden>
      <path
        d="M50 8L62 38L94 40L68 60L78 92L50 74L22 92L32 60L6 40L38 38Z"
        fill="#ffd84a"
        stroke="#1a1220"
        strokeWidth={4}
        strokeLinejoin="round"
      />
      <circle cx={42} cy={40} r={6} fill="#fff" opacity={0.8} />
    </svg>
  );
}

function Feather() {
  return (
    <svg className="mm-feather" width={90} height={90} viewBox="0 0 100 100" aria-hidden>
      <path d="M20 88Q30 40 82 12Q70 60 20 88Z" fill="#1fa89a" stroke="#1a1220" strokeWidth={3} />
      <path d="M20 88L74 22" stroke="#1a1220" strokeWidth={2} />
      <circle cx={70} cy={24} r={5} fill="#fff" opacity={0.9} />
    </svg>
  );
}

function Flight({ from, to, onDone }: { from: string; to: string; onDone(): void }) {
  const a = getPlace(from);
  const b = getPlace(to);
  const p = project(a.lat, a.lon);
  const q = project(b.lat, b.lon);
  const mid = { x: (p.x + q.x) / 2, y: Math.min(p.y, q.y) - 60 };
  const [t, setT] = useState(0);
  useEffect(() => {
    let raf = 0;
    const t0 = performance.now();
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / 1800);
      setT(k);
      if (k < 1) raf = requestAnimationFrame(step);
      else window.setTimeout(onDone, 250);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [onDone]);
  const e = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
  const x = (1 - e) ** 2 * p.x + 2 * (1 - e) * e * mid.x + e * e * q.x;
  const y = (1 - e) ** 2 * p.y + 2 * (1 - e) * e * mid.y + e * e * q.y;
  const dx = 2 * (1 - e) * (mid.x - p.x) + 2 * e * (q.x - mid.x);
  const dy = 2 * (1 - e) * (mid.y - p.y) + 2 * e * (q.y - mid.y);
  const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
  return (
    <div className="mm-root mm-mapview" onPointerDown={onDone}>
      <div className="mm-mapview__map">
        <WorldMap width={MAP_PX} labels>
          <path
            d={`M${p.x} ${p.y}Q${mid.x} ${mid.y} ${q.x} ${q.y}`}
            fill="none"
            stroke="#fff"
            strokeWidth={4}
            strokeDasharray="10 9"
          />
          <circle cx={q.x} cy={q.y} r={10} fill="#ffd84a" stroke="#1a1220" strokeWidth={3} />
          <g transform={`translate(${x} ${y}) rotate(${angle}) scale(1.6)`}>
            <path d="M-16 -3H10Q18 0 10 3H-16Z" fill="#fff" stroke="#1a1220" strokeWidth={2} />
            <path
              d="M-2 -2L-10 -16H-4L6 -2ZM-2 2L-10 16H-4L6 2Z"
              fill="#e0433a"
              stroke="#1a1220"
              strokeWidth={2}
            />
            <path
              d="M-14 -2L-18 -9H-14L-10 -2Z"
              fill="#e0433a"
              stroke="#1a1220"
              strokeWidth={1.5}
            />
          </g>
        </WorldMap>
      </div>
      <div className="mm-topbar mm-topbar--center">
        <div className="mm-chip">
          {a.city} ✈ {b.city}
        </div>
      </div>
    </div>
  );
}

function EndVoice({
  caught,
  thief,
  speak,
}: {
  caught: boolean;
  thief: string;
  speak(t: string): void;
}) {
  useEffect(() => {
    speak(
      caught
        ? `You caught ${thief}! Great detective work!`
        : 'They got away this time! Let’s try again.',
    );
  }, [caught, thief, speak]);
  return null;
}

function LineupVoice({ speak }: { speak(t: string): void }) {
  useEffect(() => speak('Who is the thief? Look at your clues!'), [speak]);
  return null;
}

function Postcard({
  trail,
  speak,
  onDone,
}: {
  trail: string[];
  speak(t: string): void;
  onDone(): void;
}) {
  const [i, setI] = useState(0);
  const p = getPlace(trail[i]!);
  useEffect(() => speak(`${p.city}. ${p.fact}`), [p, speak]);
  const pts = trail.map((id) => {
    const q = getPlace(id);
    return project(q.lat, q.lon);
  });
  const region = REGIONS.find((r) => r.id === p.region)!;
  const photo = photoFor(`place:${p.id}`);
  const last = i === trail.length - 1;
  return (
    <div className="mm-root mm-postcard">
      <Backdrop region={p.region} seed={7} />
      <div className="mm-postcard__card">
        <div className="mm-postcard__map">
          <WorldMap width={620}>
            <path
              d={pts.map((q, k) => `${k ? 'L' : 'M'}${q.x} ${q.y}`).join('')}
              fill="none"
              stroke="#fff"
              strokeWidth={5}
              strokeDasharray="12 9"
            />
            {pts.map((q, k) => (
              <circle
                key={k}
                cx={q.x}
                cy={q.y}
                r={k === i ? 14 : 9}
                fill={k === i ? '#ffd84a' : '#fff'}
                stroke="#1a1220"
                strokeWidth={3}
              />
            ))}
          </WorldMap>
        </div>
        <div className="mm-postcard__side">
          <div className="mm-postcard__stamp" style={{ borderColor: region.color }}>
            {photo ? (
              <img className="mm-postcard__photo" src={photo.src} alt={photo.alt} />
            ) : p.landmark ? (
              <Picture id={p.landmark} size={130} />
            ) : p.flag ? (
              <Flag code={p.flag} width={130} />
            ) : null}
          </div>
          {photo && (
            <p className="mm-postcard__credit">
              Photo: {photo.author} · {photo.license}
            </p>
          )}
          <h2>{p.city}</h2>
          <p className="mm-postcard__fact">{p.fact}</p>
          <div className="mm-card__row">
            <span className="mm-chip">
              {i + 1} / {trail.length}
            </span>
            <button
              type="button"
              className="mm-btn mm-btn--go"
              onClick={() => (last ? onDone() : setI(i + 1))}
              autoFocus
            >
              {last ? 'Done ✓' : 'Next ▶'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
