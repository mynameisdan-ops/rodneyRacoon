import { INK, ink, PROP_IN as IN, PROP_OUT as OUT, shade, tint } from '../style';
import { SAND, SAND_SHADE } from './canyon/kit';

/*
 * The twister, shared by level 40 (it rises between him and home, then spins away) and the
 * story opening (it scoops him up from his backyard and sets him down in the old mine). The
 * opening's wears a silly face, so it reads as a playful cartoon wind, never a scary one.
 */

/** The twister's half-width at height h (px up): narrow at the ground, wide at the top. */
const funnel = (h: number, s: number) => (16 + 110 * (h / 430) ** 1.4) * s;

/**
 * The twister (cel): a lined funnel of whirling sand, bands of dust swirling round it, leaves
 * caught up in it, and a cloud of dust churning at its foot.
 */
/**
 * The twister. `face` (the opening's) gives it a silly face at that fraction of its height (0..1);
 * level 40's has none.
 */
export function Twister({ t, s, face }: { t: number; s: number; face?: number }) {
  const n = 12;
  const wob = (i: number) => 14 * Math.sin(t / 110 + i * 0.7) * s;
  const left: string[] = [];
  const right: string[] = [];
  for (let i = 0; i <= n; i++) {
    const h = (430 * i) / n;
    const w = funnel(h, s);
    left.push(`${(wob(i) - w).toFixed(1)} ${(-h * s).toFixed(1)}`);
    right.push(`${(wob(i) + w).toFixed(1)} ${(-h * s).toFixed(1)}`);
  }
  const outline = `M${left.join(' L')} Q${wob(n).toFixed(1)} ${(-430 * s - 30 * s).toFixed(1)} ${right[n]} L${right.slice(0, n).reverse().join(' L')} Z`;
  // Bands of dust swirling round it, drifting up.
  const bands = Array.from({ length: 6 }, (_, i) => {
    const h = (((t * 0.12 + i * 72) % 430) + 430) % 430;
    const w = funnel(h, s);
    const x = wob((h / 430) * n);
    const y = -h * s;
    return `M${(x - w).toFixed(1)} ${y.toFixed(1)} Q${x.toFixed(1)} ${(y + 16 * s).toFixed(1)} ${(x + w).toFixed(1)} ${(y - 4 * s).toFixed(1)}`;
  });
  return (
    <g>
      <path d={outline} fill={SAND} />
      <path
        d={`M${left.join(' L')} L${wob(n).toFixed(1)} ${(-430 * s).toFixed(1)} L${left
          .map((p) => p.replace(/^(-?[\d.]+)/, (v) => (+v * 0.35).toFixed(1)))
          .reverse()
          .join(' L')} Z`}
        fill={SAND_SHADE}
        opacity={0.8}
      />
      <path
        d={bands.join('')}
        stroke={shade(SAND, 0.35)}
        strokeWidth={IN + 2}
        fill="none"
        strokeLinecap="round"
      />
      <path
        d={bands.slice(0, 3).join('')}
        stroke={tint(SAND, 0.6)}
        strokeWidth={3}
        fill="none"
        strokeLinecap="round"
        transform={`translate(0 ${-8 * s})`}
      />
      <path d={outline} fill="none" {...ink(OUT)} />
      {face !== undefined && <TwisterFace t={t} s={s} at={face} x={wob(n * face)} />}
      {/* Leaves whirling round it. */}
      {[0, 1, 2, 3].map((i) => {
        const a = t / 140 + i * 1.6;
        const h = 80 + i * 90;
        const r = funnel(h, s) + 20 * s;
        return (
          <path
            key={i}
            d="M0 0 Q5 -5 12 0 Q5 5 0 0 Z"
            fill={i % 2 ? '#6aa85a' : '#e8a040'}
            stroke={INK}
            strokeWidth={1.4}
            transform={`translate(${(Math.cos(a) * r).toFixed(1)} ${(-h * s + Math.sin(a) * 10).toFixed(1)}) rotate(${(a * 60) % 360}) scale(1.4)`}
            opacity={Math.sin(a) > -0.3 ? 1 : 0.5}
          />
        );
      })}
    </g>
  );
}

/**
 * The opening twister's face, `at` of the way up the funnel: big googly eyes whose pupils
 * roll round and round, and a wide goofy grin with its tongue out.
 */
function TwisterFace({ t, s, x, at }: { t: number; s: number; x: number; at: number }) {
  const y = -430 * at * s;
  const roll = t / 260;
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(3)})`}>
      {[-26, 26].map((ex, i) => {
        const a = roll + i * 0.9;
        return (
          <g key={ex}>
            <ellipse cx={ex} cy={0} rx={21} ry={24} fill="#ffffff" {...ink(OUT)} />
            <circle cx={ex + 8 * Math.cos(a)} cy={6 * Math.sin(a)} r={9} fill={INK} />
            <circle cx={ex + 8 * Math.cos(a) + 3} cy={6 * Math.sin(a) - 3} r={3} fill="#ffffff" />
          </g>
        );
      })}
      <path
        d="M-44 -30 Q-28 -40 -10 -30 M10 -32 Q28 -42 44 -30"
        stroke={INK}
        strokeWidth={4}
        fill="none"
        strokeLinecap="round"
      />
      <path d="M-34 30 Q0 66 34 30 Q0 44 -34 30 Z" fill="#7a2e3a" {...ink(IN + 1)} />
      <path d="M-8 44 Q2 60 12 44 Q2 48 -8 44 Z" fill="#ff7a8a" {...ink(1.2)} />
      <ellipse cx={-46} cy={24} rx={9} ry={5} fill="#ff9aa8" opacity={0.7} />
      <ellipse cx={46} cy={24} rx={9} ry={5} fill="#ff9aa8" opacity={0.7} />
    </g>
  );
}
