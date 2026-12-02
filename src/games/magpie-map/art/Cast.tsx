import { memo, type ReactNode } from 'react';
import { INK, ink, shade, tint } from '../../../art/style';
import { SCARF_COLORS, type Suspect } from '../content/gang';

/*
 * Countess Magpie, the Glitter Gang and the three witnesses: one cartoon body (a belted coat,
 * stubby legs, mitten hands) with a head, hat, scarf and carried thing per character. Lined and
 * cel-shaded like the hero. View box 120×170, standing on y = 164.
 */

const OUT = 2.6;
const IN = 1.3;

export type CastPose = 'idle' | 'caught' | 'laugh' | 'talk';

interface Look {
  fur: string;
  coat: string;
  head: (pose: CastPose) => ReactNode;
  hat?: string;
  scarf?: string;
  item?: string;
  tail?: ReactNode;
}

// ---------- Heads (centered on 60, 50) ----------

const eye = (x: number, y: number, r = 4.2, iris = INK, pose: CastPose = 'idle') =>
  pose === 'caught' ? (
    <path
      d={`M${x - r} ${y - r * 0.7}L${x + r} ${y + r * 0.7}M${x + r} ${y - r * 0.7}L${x - r} ${y + r * 0.7}`}
      stroke={INK}
      strokeWidth={1.8}
      strokeLinecap="round"
    />
  ) : (
    <g>
      <ellipse cx={x} cy={y} rx={r} ry={r * 1.15} fill="#fff" {...ink(IN)} />
      <circle cx={x + r * 0.25} cy={y + 0.6} r={r * 0.55} fill={iris} />
      <circle cx={x + r * 0.4} cy={y - r * 0.3} r={r * 0.2} fill="#fff" />
    </g>
  );

const mouth = (x: number, y: number, pose: CastPose, w = 7) =>
  pose === 'laugh' || pose === 'talk' ? (
    <path
      d={`M${x - w / 2} ${y}Q${x} ${y + w * 0.9} ${x + w / 2} ${y}Z`}
      fill="#7a2030"
      {...ink(IN)}
    />
  ) : pose === 'caught' ? (
    <path
      d={`M${x - w / 2} ${y + 2}Q${x} ${y - 2} ${x + w / 2} ${y + 2}`}
      fill="none"
      {...ink(IN + 0.2)}
    />
  ) : (
    <path
      d={`M${x - w / 2} ${y}Q${x} ${y + 3.5} ${x + w / 2} ${y}`}
      fill="none"
      {...ink(IN + 0.2)}
    />
  );

function birdHead(fur: string, nape: string, iris: string, monocle: boolean) {
  return (pose: CastPose) => (
    <g>
      <path d="M36 54Q32 26 58 23Q84 22 84 48Q84 72 60 74Q40 74 36 54Z" fill={fur} {...ink(OUT)} />
      <path d="M38 52Q36 34 50 27Q42 40 46 62Q40 60 38 52Z" fill={nape} />
      <path d="M78 46L102 52L78 58Z" fill="#3a3640" {...ink(IN + 0.4)} />
      <path d="M78 52L100 52" stroke={tint('#3a3640', 0.5)} strokeWidth={1} />
      {eye(68, 42, 4.6, iris, pose)}
      {monocle && pose !== 'caught' && (
        <g>
          <circle cx={68} cy={42} r={7.4} fill="none" stroke="#d9b440" strokeWidth={1.8} />
          <path d="M62 47Q56 60 60 70" fill="none" stroke="#d9b440" strokeWidth={1} />
        </g>
      )}
      {pose === 'laugh' && <path d="M84 60l8 2" stroke={INK} strokeWidth={1.4} />}
    </g>
  );
}

const HEADS = {
  magpie: birdHead('#1d1b26', '#2c4f6e', INK, true),
  jackdaw: birdHead('#2e2c36', '#8c8a96', '#e8eef0', false),
  possum: (pose: CastPose) => (
    <g>
      <circle cx={42} cy={30} r={9} fill="#2a2630" {...ink(OUT)} />
      <circle cx={42} cy={30} r={4.5} fill="#e8a0a8" />
      <circle cx={78} cy={30} r={9} fill="#2a2630" {...ink(OUT)} />
      <circle cx={78} cy={30} r={4.5} fill="#e8a0a8" />
      <path
        d="M36 50Q36 28 60 28Q84 28 84 50Q84 66 96 60Q90 74 62 74Q36 72 36 50Z"
        fill="#b9b6bf"
        {...ink(OUT)}
      />
      <path d="M52 40Q60 34 72 40Q86 50 96 60Q86 70 62 70Q50 66 52 40Z" fill="#f4f1f2" />
      <circle cx={96} cy={60} r={3.6} fill="#e48a98" {...ink(IN)} />
      {eye(58, 46, 3.8, INK, pose)}
      {eye(72, 46, 3.6, INK, pose)}
      {mouth(80, 64, pose, 6)}
    </g>
  ),
  ferret: (pose: CastPose) => (
    <g>
      <circle cx={42} cy={34} r={7} fill="#c9a77c" {...ink(OUT)} />
      <circle cx={78} cy={34} r={7} fill="#c9a77c" {...ink(OUT)} />
      <path
        d="M38 52Q36 28 60 28Q84 28 84 52Q84 74 60 76Q38 74 38 52Z"
        fill="#f1e3c8"
        {...ink(OUT)}
      />
      <path d="M40 46Q60 36 82 46L82 52Q60 44 40 52Z" fill="#5a3f2c" />
      {eye(52, 49, 3.8, INK, pose)}
      {eye(68, 49, 3.8, INK, pose)}
      <ellipse cx={60} cy={60} rx={3.4} ry={2.4} fill="#e07f8c" {...ink(IN)} />
      {mouth(60, 66, pose, 7)}
    </g>
  ),
  bullfrog: (pose: CastPose) => (
    <g>
      <path
        d="M30 56Q30 34 60 34Q90 34 90 56Q90 76 60 76Q30 76 30 56Z"
        fill="#6aa84f"
        {...ink(OUT)}
      />
      <path d="M34 62Q60 80 86 62Q80 74 60 75Q40 74 34 62Z" fill="#e7e2a2" />
      <circle cx={44} cy={36} r={10} fill="#6aa84f" {...ink(OUT)} />
      <circle cx={76} cy={36} r={10} fill="#6aa84f" {...ink(OUT)} />
      {eye(44, 36, 5.6, '#3a2a10', pose)}
      {eye(76, 36, 5.6, '#3a2a10', pose)}
      <path d="M40 60Q60 70 80 60" fill="none" {...ink(IN + 0.4)} />
      {(pose === 'laugh' || pose === 'talk') && <path d="M46 62Q60 72 74 62Z" fill="#7a2030" />}
    </g>
  ),
  squirrel: (pose: CastPose) => (
    <g>
      <path d="M40 34L36 16L50 28Z" fill="#b5652b" {...ink(OUT)} />
      <path d="M80 34L84 16L70 28Z" fill="#b5652b" {...ink(OUT)} />
      <path
        d="M36 52Q36 28 60 28Q84 28 84 52Q84 74 60 76Q36 74 36 52Z"
        fill="#c4743a"
        {...ink(OUT)}
      />
      <path d="M44 58Q52 52 60 58Q68 52 76 58Q74 72 60 72Q46 72 44 58Z" fill="#f3dcbc" />
      {eye(51, 48, 4, INK, pose)}
      {eye(69, 48, 4, INK, pose)}
      <ellipse cx={60} cy={58} rx={3} ry={2.2} fill="#3a2418" />
      {mouth(60, 64, pose, 6)}
    </g>
  ),
  mink: (pose: CastPose) => (
    <g>
      <circle cx={42} cy={34} r={6.5} fill="#4a3428" {...ink(OUT)} />
      <circle cx={78} cy={34} r={6.5} fill="#4a3428" {...ink(OUT)} />
      <path
        d="M38 52Q38 28 60 28Q82 28 82 52Q82 74 60 76Q38 74 38 52Z"
        fill="#5e4334"
        {...ink(OUT)}
      />
      <path d="M50 64Q60 60 70 64Q66 74 60 74Q54 74 50 64Z" fill="#f3ece6" />
      {eye(51, 48, 4, INK, pose)}
      {eye(69, 48, 4, INK, pose)}
      <path d="M50 42q-3-3 0-5M70 42q3-3 0-5" fill="none" stroke={INK} strokeWidth={1.2} />
      <ellipse cx={60} cy={58} rx={3} ry={2.2} fill="#2a1a12" />
      {mouth(60, 63, pose, 6)}
    </g>
  ),
  goat: (pose: CastPose) => (
    <g>
      <path d="M46 30Q36 12 26 22Q36 18 42 34Z" fill="#c9b48a" {...ink(OUT)} />
      <path d="M74 30Q84 12 94 22Q84 18 78 34Z" fill="#c9b48a" {...ink(OUT)} />
      <path d="M40 42L22 46L38 52Z" fill="#f2efe8" {...ink(IN + 0.6)} />
      <path d="M80 42L98 46L82 52Z" fill="#f2efe8" {...ink(IN + 0.6)} />
      <path
        d="M40 46Q40 26 60 26Q80 26 80 46Q80 66 70 76Q60 82 50 76Q40 66 40 46Z"
        fill="#f6f3ec"
        {...ink(OUT)}
      />
      <path d="M54 76Q60 92 66 76Z" fill="#e2dccd" {...ink(IN)} />
      {eye(52, 46, 3.8, '#6b4a1a', pose)}
      {eye(68, 46, 3.8, '#6b4a1a', pose)}
      <ellipse cx={60} cy={64} rx={6} ry={4} fill="#e8b7a4" {...ink(IN)} />
      {mouth(60, 71, pose, 6)}
    </g>
  ),
  owl: (pose: CastPose) => (
    <g>
      <path d="M38 32L42 16L52 28Z" fill="#8a6440" {...ink(OUT)} />
      <path d="M82 32L78 16L68 28Z" fill="#8a6440" {...ink(OUT)} />
      <path
        d="M34 52Q34 26 60 26Q86 26 86 52Q86 76 60 78Q34 76 34 52Z"
        fill="#9b7350"
        {...ink(OUT)}
      />
      <circle cx={49} cy={48} r={11} fill="#f2e2c4" {...ink(IN)} />
      <circle cx={71} cy={48} r={11} fill="#f2e2c4" {...ink(IN)} />
      {eye(49, 48, 5, '#d98a1a', pose)}
      {eye(71, 48, 5, '#d98a1a', pose)}
      <circle cx={49} cy={48} r={8.5} fill="none" stroke="#3a3040" strokeWidth={1.6} />
      <circle cx={71} cy={48} r={8.5} fill="none" stroke="#3a3040" strokeWidth={1.6} />
      <path d="M57.5 48h5" stroke="#3a3040" strokeWidth={1.6} />
      <path d="M56 58L64 58L60 66Z" fill="#e7a53a" {...ink(IN)} />
    </g>
  ),
  pelican: (pose: CastPose) => (
    <g>
      <path
        d="M38 50Q38 28 58 28Q78 28 78 48Q78 66 60 70Q40 70 38 50Z"
        fill="#f7f6f2"
        {...ink(OUT)}
      />
      <path d="M72 46L112 52L74 56Z" fill="#f2a43a" {...ink(IN + 0.6)} />
      <path d="M74 56Q96 72 110 54L74 54Z" fill="#f5c36a" {...ink(IN + 0.6)} />
      {eye(62, 42, 4.2, '#3a6ab0', pose)}
      {pose === 'talk' && <path d="M74 56L106 58" stroke={INK} strokeWidth={1} />}
    </g>
  ),
} as const;

// ---------- Hats (sitting on y ≈ 30 over the head) ----------

export function HatShape({ id }: { id: string }): ReactNode {
  switch (id) {
    case 'flatcap':
      return (
        <g>
          <path d="M36 32Q38 16 62 16Q84 18 82 32Z" fill="#6c6f7a" {...ink(OUT)} />
          <path
            d="M70 30Q90 28 94 34Q84 36 70 34Z"
            fill={shade('#6c6f7a', 0.3)}
            {...ink(IN + 0.4)}
          />
        </g>
      );
    case 'buckethat':
      return (
        <g>
          <path d="M40 30Q42 12 60 12Q78 12 80 30Z" fill="#c9b26a" {...ink(OUT)} />
          <path
            d="M30 34Q60 24 90 34Q88 40 60 36Q32 40 30 34Z"
            fill={shade('#c9b26a', 0.2)}
            {...ink(OUT)}
          />
        </g>
      );
    case 'beret':
      return (
        <g>
          <path d="M34 30Q34 14 62 14Q90 16 84 30Q60 36 34 30Z" fill="#2c2a4a" {...ink(OUT)} />
          <path d="M60 14l2 -6" stroke={INK} strokeWidth={2.4} strokeLinecap="round" />
        </g>
      );
    case 'tophat':
      return (
        <g>
          <rect x={44} y={-6} width={32} height={34} rx={2} fill="#26222e" {...ink(OUT)} />
          <rect x={44} y={18} width={32} height={6} fill="#b8323a" />
          <path d="M32 30Q60 24 88 30Q88 35 60 33Q32 35 32 30Z" fill="#26222e" {...ink(OUT)} />
        </g>
      );
    case 'helmet':
      return (
        <g>
          <path d="M34 34Q34 10 60 10Q86 10 86 34Z" fill="#e8463a" {...ink(OUT)} />
          <path d="M50 12v20M60 10v22M70 12v20" stroke={shade('#e8463a', 0.35)} strokeWidth={2.4} />
          <path d="M34 34Q60 30 86 34" fill="none" {...ink(IN + 0.4)} />
        </g>
      );
    case 'sunhat':
      return (
        <g>
          <path d="M18 34Q60 18 102 34Q96 42 60 38Q24 42 18 34Z" fill="#f2d68a" {...ink(OUT)} />
          <path d="M42 30Q44 14 60 14Q76 14 78 30Z" fill="#f2d68a" {...ink(OUT)} />
          <path d="M42 28Q60 32 78 28" fill="none" stroke="#e07a9a" strokeWidth={4} />
        </g>
      );
    case 'tiara':
      return (
        <g>
          <path d="M40 28L44 14L52 24L60 8L68 24L76 14L80 28Z" fill="#f4cf4a" {...ink(OUT)} />
          <circle cx={60} cy={16} r={3} fill="#2fb7c9" {...ink(IN)} />
          <circle cx={46} cy={21} r={2} fill="#e8466a" />
          <circle cx={74} cy={21} r={2} fill="#e8466a" />
        </g>
      );
    case 'captain':
      return (
        <g>
          <path d="M38 28Q38 14 58 14Q80 14 80 28Z" fill="#fff" {...ink(OUT)} />
          <rect x={38} y={26} width={42} height={7} rx={2} fill="#1f2c54" {...ink(IN + 0.4)} />
          <path d="M56 22l3-4 3 4z" fill="#e0b040" />
          <path d="M66 33Q80 32 84 37Q72 39 64 36Z" fill="#14182a" />
        </g>
      );
    default:
      return null;
  }
}

// ---------- Things they carry (in the right hand, about 92, 118) ----------

export function ItemShape({ id }: { id: string }): ReactNode {
  switch (id) {
    case 'spyglass':
      return (
        <g transform="rotate(-30 92 118)">
          <rect x={80} y={112} width={30} height={10} rx={2} fill="#c89a3a" {...ink(OUT)} />
          <rect x={106} y={110} width={8} height={14} rx={2} fill="#8a6420" {...ink(IN + 0.4)} />
          <path d="M88 112v10M96 112v10" stroke={shade('#c89a3a', 0.35)} strokeWidth={1.6} />
        </g>
      );
    case 'lunchbox':
      return (
        <g>
          <path d="M86 114q0-8 8-8h4q8 0 8 8" fill="none" {...ink(OUT)} />
          <rect x={80} y={114} width={32} height={24} rx={4} fill="#e2453c" {...ink(OUT)} />
          <rect x={80} y={120} width={32} height={4} fill="#f4c43a" />
        </g>
      );
    case 'skateboard':
      return (
        <g transform="rotate(-70 96 118)">
          <rect x={72} y={113} width={48} height={8} rx={4} fill="#3a8fd8" {...ink(OUT)} />
          <circle cx={80} cy={124} r={3.6} fill="#f2e04a" {...ink(IN)} />
          <circle cx={112} cy={124} r={3.6} fill="#f2e04a" {...ink(IN)} />
        </g>
      );
    case 'umbrella':
      return (
        <g>
          <path
            d="M96 76V148q0 5-5 5"
            fill="none"
            stroke={INK}
            strokeWidth={2.6}
            strokeLinecap="round"
          />
          <path
            d="M74 84Q96 58 118 84Q112 80 107 84Q102 80 96 84Q90 80 85 84Q80 80 74 84Z"
            fill="#2b2b3a"
            {...ink(OUT)}
          />
        </g>
      );
    case 'kite':
      return (
        <g>
          <path d="M96 120Q100 100 104 76" fill="none" stroke={INK} strokeWidth={1.2} />
          <path d="M104 52L118 70L104 92L90 70Z" fill="#f27a3a" {...ink(OUT)} />
          <path d="M104 52V92M90 70H118" stroke={shade('#f27a3a', 0.35)} strokeWidth={1.4} />
          <path d="M104 92q-4 6 0 10q4 4 0 10" fill="none" stroke={INK} strokeWidth={1.2} />
        </g>
      );
    case 'camera':
      return (
        <g>
          <rect x={80} y={110} width={32} height={22} rx={4} fill="#3a3640" {...ink(OUT)} />
          <rect x={86} y={106} width={10} height={5} rx={1} fill="#3a3640" {...ink(IN)} />
          <circle cx={96} cy={121} r={7} fill="#8fd0f0" {...ink(IN + 0.4)} />
          <circle cx={98} cy={119} r={2} fill="#fff" />
        </g>
      );
    case 'jewelbag':
      return (
        <g>
          <path
            d="M82 120Q78 142 96 142Q114 142 110 120Q104 112 96 116Q88 112 82 120Z"
            fill="#7a4ac0"
            {...ink(OUT)}
          />
          <path d="M86 116Q96 122 106 116" fill="none" stroke="#f4cf4a" strokeWidth={2.2} />
          <circle cx={90} cy={110} r={4} fill="#2fd0e0" {...ink(IN)} />
          <circle cx={100} cy={108} r={4} fill="#f04a7a" {...ink(IN)} />
          <circle cx={95} cy={104} r={3} fill="#f4cf4a" {...ink(IN)} />
        </g>
      );
    case 'clipboard':
      return (
        <g>
          <rect x={82} y={106} width={24} height={30} rx={2} fill="#b98a4a" {...ink(OUT)} />
          <rect x={86} y={112} width={16} height={20} fill="#fff" />
          <path d="M88 117h12M88 122h12M88 127h8" stroke="#8a8a9a" strokeWidth={1.2} />
        </g>
      );
    case 'basket':
      return (
        <g>
          <path d="M84 116q12-14 24 0" fill="none" {...ink(OUT)} />
          <path d="M80 116h32l-4 20h-24z" fill="#c9954a" {...ink(OUT)} />
          <circle cx={90} cy={113} r={4} fill="#e8463a" {...ink(IN)} />
          <circle cx={100} cy={112} r={4} fill="#f2c230" {...ink(IN)} />
        </g>
      );
    case 'rope':
      return (
        <g>
          <circle cx={96} cy={122} r={12} fill="none" stroke="#c9a36a" strokeWidth={5} />
          <circle cx={96} cy={122} r={12} fill="none" stroke={INK} strokeWidth={1} />
        </g>
      );
    default:
      return null;
  }
}

function Scarf({ color }: { color: string }) {
  return (
    <g>
      <path d="M38 74Q60 86 82 74L84 84Q60 96 36 84Z" fill={color} {...ink(OUT)} />
      <path d="M44 84L40 110L50 108L54 86Z" fill={shade(color, 0.15)} {...ink(OUT)} />
      <path d="M40 106h10" stroke={tint(color, 0.5)} strokeWidth={1.4} />
    </g>
  );
}

const SUSPECT_LOOK: Record<Suspect['species'], { fur: string; coat: string }> = {
  magpie: { fur: '#1d1b26', coat: '#2a2838' },
  jackdaw: { fur: '#2e2c36', coat: '#6c6a76' },
  possum: { fur: '#b9b6bf', coat: '#c8a878' },
  ferret: { fur: '#f1e3c8', coat: '#7a7d4a' },
  bullfrog: { fur: '#6aa84f', coat: '#8a5a3a' },
  squirrel: { fur: '#c4743a', coat: '#4a6a9a' },
  mink: { fur: '#5e4334', coat: '#9a8ab0' },
};

export type WitnessKind = 'goat' | 'owl' | 'pelican';

const WITNESS_LOOK: Record<WitnessKind, Omit<Look, 'head'> & { head: keyof typeof HEADS }> = {
  goat: { fur: '#f6f3ec', coat: '#5a9a5a', head: 'goat', item: 'basket' },
  owl: { fur: '#9b7350', coat: '#7a6a8a', head: 'owl', item: 'clipboard' },
  pelican: { fur: '#f7f6f2', coat: '#24345e', head: 'pelican', hat: 'captain', item: 'rope' },
};

function Body({ look, pose, cape }: { look: Look; pose: CastPose; cape?: boolean }) {
  const { coat, fur } = look;
  const armsUp = pose === 'caught';
  return (
    <g>
      {look.tail}
      {cape && (
        <path d="M30 80Q18 130 22 156Q60 146 98 156Q102 130 90 80Z" fill="#1a6f8a" {...ink(OUT)} />
      )}
      {/* Legs. */}
      <rect x={44} y={140} width={12} height={22} rx={5} fill={shade(fur, 0.25)} {...ink(OUT)} />
      <rect x={64} y={140} width={12} height={22} rx={5} fill={shade(fur, 0.25)} {...ink(OUT)} />
      <ellipse cx={48} cy={162} rx={10} ry={5} fill="#2a2030" {...ink(IN + 0.4)} />
      <ellipse cx={72} cy={162} rx={10} ry={5} fill="#2a2030" {...ink(IN + 0.4)} />
      {/* Coat. */}
      <path d="M40 80Q60 72 80 80L88 146Q60 152 32 146Z" fill={coat} {...ink(OUT)} />
      <path d="M40 80L32 146Q44 149 52 150L50 84Z" fill={shade(coat, 0.25)} />
      <path d="M60 80V148" stroke={shade(coat, 0.4)} strokeWidth={1.4} />
      <rect x={35} y={112} width={50} height={7} fill={shade(coat, 0.35)} {...ink(IN)} />
      <rect x={56} y={111} width={8} height={9} rx={1} fill="#d9b440" {...ink(IN)} />
      {/* Arms and mittens. */}
      {armsUp ? (
        <g>
          <path
            d="M40 90Q26 70 30 56"
            fill="none"
            stroke={INK}
            strokeWidth={13}
            strokeLinecap="round"
          />
          <path
            d="M40 90Q26 70 30 56"
            fill="none"
            stroke={coat}
            strokeWidth={9}
            strokeLinecap="round"
          />
          <circle cx={30} cy={52} r={7} fill={fur} {...ink(OUT)} />
          <path
            d="M80 90Q94 70 90 56"
            fill="none"
            stroke={INK}
            strokeWidth={13}
            strokeLinecap="round"
          />
          <path
            d="M80 90Q94 70 90 56"
            fill="none"
            stroke={coat}
            strokeWidth={9}
            strokeLinecap="round"
          />
          <circle cx={90} cy={52} r={7} fill={fur} {...ink(OUT)} />
        </g>
      ) : (
        <g>
          <path
            d="M40 88Q30 104 34 122"
            fill="none"
            stroke={INK}
            strokeWidth={13}
            strokeLinecap="round"
          />
          <path
            d="M40 88Q30 104 34 122"
            fill="none"
            stroke={shade(coat, 0.15)}
            strokeWidth={9}
            strokeLinecap="round"
          />
          <circle cx={34} cy={124} r={7} fill={fur} {...ink(OUT)} />
          <path
            d="M80 88Q90 102 92 116"
            fill="none"
            stroke={INK}
            strokeWidth={13}
            strokeLinecap="round"
          />
          <path
            d="M80 88Q90 102 92 116"
            fill="none"
            stroke={coat}
            strokeWidth={9}
            strokeLinecap="round"
          />
        </g>
      )}
    </g>
  );
}

function Figure({
  look,
  pose,
  size,
  cape,
}: {
  look: Look;
  pose: CastPose;
  size: number;
  cape?: boolean;
}) {
  const armsUp = pose === 'caught';
  return (
    <svg
      width={(size * 120) / 170}
      height={size}
      viewBox="0 -12 120 182"
      className={`mm-cast mm-cast--${pose}`}
      aria-hidden
    >
      <ellipse cx={60} cy={164} rx={34} ry={5} fill="rgba(20,10,40,0.22)" />
      <Body look={look} pose={pose} cape={cape} />
      {look.scarf && <Scarf color={look.scarf} />}
      <g className="mm-cast__head">
        {look.head(pose)}
        {look.hat && <HatShape id={look.hat} />}
      </g>
      {!armsUp && look.item && <ItemShape id={look.item} />}
      {!armsUp && <circle cx={92} cy={118} r={7} fill={look.fur} {...ink(OUT)} />}
      {pose === 'caught' && (
        <g>
          <path d="M88 26q4-6 8 0q-4 4-8 0z" fill="#8fd0f0" {...ink(IN)} />
          <path d="M26 30l-6-4M24 38l-8 0" stroke={INK} strokeWidth={1.6} strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
}

const SQUIRREL_TAIL = (
  <path
    d="M80 140Q118 140 112 96Q108 70 90 74Q104 90 96 110Q90 124 74 128Z"
    fill="#c4743a"
    {...ink(OUT)}
  />
);

/** A suspect: one of the Glitter Gang, or Countess Magpie herself. */
export const SuspectArt = memo(function SuspectArt({
  suspect,
  size,
  pose = 'idle',
}: {
  suspect: Suspect;
  size: number;
  pose?: CastPose;
}) {
  const base = SUSPECT_LOOK[suspect.species];
  const look: Look = {
    ...base,
    head: HEADS[suspect.species],
    hat: suspect.hat,
    scarf: SCARF_COLORS[suspect.scarf],
    item: suspect.item,
    tail: suspect.species === 'squirrel' ? SQUIRREL_TAIL : undefined,
  };
  return <Figure look={look} pose={pose} size={size} cape={suspect.species === 'magpie'} />;
});

/** A witness: Greta the Goat at the market, Professor Hoot at the museum, Captain Gulp at the harbor. */
export const WitnessArt = memo(function WitnessArt({
  kind,
  size,
  pose = 'idle',
}: {
  kind: WitnessKind;
  size: number;
  pose?: CastPose;
}) {
  const w = WITNESS_LOOK[kind];
  const look: Look = { ...w, head: HEADS[w.head] };
  return <Figure look={look} pose={pose} size={size} />;
});

/** A trait on its own, for clue cards and the notebook. */
export function TraitPic({
  trait,
  value,
  size,
}: {
  trait: 'hat' | 'scarf' | 'item';
  value: string;
  size: number;
}) {
  const box =
    trait === 'hat'
      ? '14 -10 92 52'
      : trait === 'scarf'
        ? '30 68 60 46'
        : value === 'kite'
          ? '82 46 44 72'
          : value === 'umbrella'
            ? '68 54 56 104'
            : '70 96 52 52';
  return (
    <svg width={size} height={size} viewBox={box} aria-hidden className="mm-trait">
      {trait === 'hat' && <HatShape id={value} />}
      {trait === 'scarf' && <Scarf color={SCARF_COLORS[value] ?? '#888'} />}
      {trait === 'item' && <ItemShape id={value} />}
    </svg>
  );
}
