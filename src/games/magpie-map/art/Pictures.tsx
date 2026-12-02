import { memo, type ReactNode } from 'react';
import { INK, ink, shade } from '../../../art/style';
import type { ClueKind } from '../content/places';

/*
 * Clue pictures: animals, landmarks and a few foods, like stickers in a scrapbook (lined, flat
 * colors with one shade). View box 100×100, sitting on y ≈ 92. Landmarks double as the big
 * landmark on a city's backdrop.
 */

const O = 2.4;
const I = 1.2;

const eye = (x: number, y: number, r = 2.6) => (
  <g>
    <circle cx={x} cy={y} r={r} fill={INK} />
    <circle cx={x + r * 0.35} cy={y - r * 0.35} r={r * 0.35} fill="#fff" />
  </g>
);

const ART: Record<string, () => ReactNode> = {
  // ---------- Animals ----------
  camel: () => (
    <g>
      <path
        d="M18 92V66M30 92V68M62 92V68M74 92V66"
        stroke={INK}
        strokeWidth={7}
        strokeLinecap="round"
      />
      <path
        d="M18 92V66M30 92V68M62 92V68M74 92V66"
        stroke="#c99a5a"
        strokeWidth={4}
        strokeLinecap="round"
      />
      <path
        d="M12 66Q14 50 28 48Q34 30 44 46Q52 30 62 46Q76 46 78 58L84 40Q86 26 94 30Q98 34 94 38L90 60Q86 72 70 72H22Q12 72 12 66Z"
        fill="#d8aa66"
        {...ink(O)}
      />
      {eye(92, 33, 1.8)}
    </g>
  ),
  giraffe: () => (
    <g>
      <path
        d="M38 92V64M48 92V66M66 92V66M74 92V64"
        stroke={INK}
        strokeWidth={6}
        strokeLinecap="round"
      />
      <path
        d="M38 92V64M48 92V66M66 92V66M74 92V64"
        stroke="#f0c050"
        strokeWidth={3.4}
        strokeLinecap="round"
      />
      <path
        d="M32 66Q32 52 50 52H70L72 24Q72 12 80 12Q90 12 90 20L84 26L80 56Q80 70 68 70H40Q32 70 32 66Z"
        fill="#f0c050"
        {...ink(O)}
      />
      {[
        [44, 60],
        [56, 58],
        [66, 62],
        [76, 44],
        [76, 32],
      ].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={3.4} fill="#b8702a" />
      ))}
      <path d="M76 12l-2-6M82 12l1-6" stroke={INK} strokeWidth={2} strokeLinecap="round" />
      {eye(82, 18, 1.8)}
    </g>
  ),
  lion: () => (
    <g>
      <path
        d="M24 92V72M36 92V74M64 92V74M76 92V72"
        stroke={INK}
        strokeWidth={7}
        strokeLinecap="round"
      />
      <path
        d="M24 92V72M36 92V74M64 92V74M76 92V72"
        stroke="#e0a848"
        strokeWidth={4}
        strokeLinecap="round"
      />
      <ellipse cx={52} cy={70} rx={34} ry={14} fill="#e0a848" {...ink(O)} />
      <circle cx={30} cy={46} r={22} fill="#a8582a" {...ink(O)} />
      <circle cx={30} cy={48} r={14} fill="#f0c060" {...ink(I)} />
      {eye(25, 45)}
      {eye(36, 45)}
      <path d="M28 53h5l-2.5 3z" fill={INK} />
      <path d="M86 66q8-4 6 8" fill="none" {...ink(O)} />
    </g>
  ),
  penguin: () => (
    <g>
      <path d="M30 88Q22 60 34 30Q50 8 66 30Q78 60 70 88Z" fill="#20202c" {...ink(O)} />
      <path d="M38 86Q32 62 40 40Q50 30 60 40Q68 62 62 86Z" fill="#fff" />
      <path d="M44 40Q50 34 56 40" fill="#f2b23a" />
      {eye(44, 28)}
      {eye(56, 28)}
      <path d="M46 34L54 34L50 40Z" fill="#f2903a" {...ink(I)} />
      <path d="M38 90h10M54 90h10" stroke="#f2903a" strokeWidth={5} strokeLinecap="round" />
    </g>
  ),
  lemur: () => (
    <g>
      <path
        d="M66 80Q96 70 90 30Q88 18 80 22"
        fill="none"
        stroke={INK}
        strokeWidth={10}
        strokeLinecap="round"
      />
      <path
        d="M66 80Q96 70 90 30Q88 18 80 22"
        fill="none"
        stroke="#e8e6ea"
        strokeWidth={6}
        strokeLinecap="round"
        strokeDasharray="5 5"
      />
      <path d="M30 90Q26 60 40 50Q56 44 64 60Q70 80 64 90Z" fill="#a8a4b0" {...ink(O)} />
      <path
        d="M28 42Q28 22 46 22Q62 22 62 40Q62 54 46 54Q28 54 28 42Z"
        fill="#a8a4b0"
        {...ink(O)}
      />
      <path d="M36 40Q46 50 56 40Q52 54 46 54Q40 54 36 40Z" fill="#fff" />
      <circle cx={39} cy={36} r={5} fill="#2a2630" />
      <circle cx={53} cy={36} r={5} fill="#2a2630" />
      <circle cx={39} cy={36} r={2.6} fill="#f2a83a" />
      <circle cx={53} cy={36} r={2.6} fill="#f2a83a" />
    </g>
  ),
  panda: () => (
    <g>
      <ellipse cx={50} cy={72} rx={30} ry={20} fill="#fff" {...ink(O)} />
      <path
        d="M22 70Q20 88 34 90M78 70Q80 88 66 90"
        fill="none"
        stroke={INK}
        strokeWidth={10}
        strokeLinecap="round"
      />
      <circle cx={30} cy={22} r={8} fill={INK} />
      <circle cx={70} cy={22} r={8} fill={INK} />
      <circle cx={50} cy={40} r={24} fill="#fff" {...ink(O)} />
      <ellipse cx={40} cy={40} rx={6} ry={8} fill={INK} transform="rotate(-20 40 40)" />
      <ellipse cx={60} cy={40} rx={6} ry={8} fill={INK} transform="rotate(20 60 40)" />
      <circle cx={41} cy={39} r={2} fill="#fff" />
      <circle cx={59} cy={39} r={2} fill="#fff" />
      <ellipse cx={50} cy={50} rx={4} ry={3} fill={INK} />
      <path d="M78 92L92 30" stroke="#5aa84a" strokeWidth={5} />
      <path d="M86 56l8-6M84 70l8-4" stroke="#5aa84a" strokeWidth={3} />
    </g>
  ),
  tiger: () => (
    <g>
      <ellipse cx={56} cy={70} rx={32} ry={15} fill="#f08a2a" {...ink(O)} />
      {[44, 54, 64, 74].map((x) => (
        <path key={x} d={`M${x} 56q3 8 0 14`} stroke={INK} strokeWidth={3} fill="none" />
      ))}
      <path
        d="M24 92V76M36 92V78M70 92V78M82 92V76"
        stroke={INK}
        strokeWidth={7}
        strokeLinecap="round"
      />
      <path
        d="M24 92V76M36 92V78M70 92V78M82 92V76"
        stroke="#f08a2a"
        strokeWidth={4}
        strokeLinecap="round"
      />
      <circle cx={26} cy={22} r={6} fill="#f08a2a" {...ink(O)} />
      <circle cx={48} cy={22} r={6} fill="#f08a2a" {...ink(O)} />
      <circle cx={37} cy={40} r={20} fill="#f08a2a" {...ink(O)} />
      <path d="M26 46Q37 58 48 46Q44 58 37 58Q30 58 26 46Z" fill="#fff" />
      <path d="M30 26l3 6M44 26l-3 6M37 24v6" stroke={INK} strokeWidth={2.2} />
      {eye(31, 38)}
      {eye(43, 38)}
      <path d="M34 46h6l-3 3z" fill={INK} />
    </g>
  ),
  elephant: () => (
    <g>
      <path
        d="M30 92V70M44 92V72M62 92V72M76 92V70"
        stroke={INK}
        strokeWidth={11}
        strokeLinecap="round"
      />
      <path
        d="M30 92V70M44 92V72M62 92V72M76 92V70"
        stroke="#9aa0ac"
        strokeWidth={8}
        strokeLinecap="round"
      />
      <ellipse cx={56} cy={58} rx={32} ry={22} fill="#9aa0ac" {...ink(O)} />
      <path
        d="M30 40Q12 40 14 60Q14 74 10 86"
        fill="none"
        stroke={INK}
        strokeWidth={10}
        strokeLinecap="round"
      />
      <path
        d="M30 40Q12 40 14 60Q14 74 10 86"
        fill="none"
        stroke="#9aa0ac"
        strokeWidth={7}
        strokeLinecap="round"
      />
      <path d="M30 32Q44 24 48 44Q46 60 32 56Z" fill="#b6bcc6" {...ink(O)} />
      {eye(26, 42)}
    </g>
  ),
  eagle: () => (
    <g>
      <path
        d="M8 46Q30 30 46 50L54 50Q70 30 92 46Q76 50 66 62Q58 76 50 76Q42 76 34 62Q24 50 8 46Z"
        fill="#5a3a22"
        {...ink(O)}
      />
      <path d="M38 34Q38 18 50 18Q62 18 62 34Q62 46 50 48Q38 46 38 34Z" fill="#fff" {...ink(O)} />
      <path d="M50 30L62 34L52 40Z" fill="#f2c23a" {...ink(I)} />
      {eye(46, 29, 2)}
      <path d="M44 76l-4 14M56 76l4 14" stroke="#f2c23a" strokeWidth={3} />
    </g>
  ),
  beaver: () => (
    <g>
      <ellipse
        cx={78}
        cy={80}
        rx={16}
        ry={8}
        fill="#5a4a3a"
        {...ink(O)}
        transform="rotate(-20 78 80)"
      />
      <path d="M22 90Q18 58 40 50Q62 46 68 66Q72 84 64 90Z" fill="#8a5a32" {...ink(O)} />
      <circle cx={38} cy={40} r={18} fill="#8a5a32" {...ink(O)} />
      <circle cx={26} cy={26} r={5} fill="#8a5a32" {...ink(I)} />
      <circle cx={50} cy={26} r={5} fill="#8a5a32" {...ink(I)} />
      <ellipse cx={38} cy={46} rx={9} ry={7} fill="#c8996a" />
      {eye(32, 36)}
      {eye(44, 36)}
      <ellipse cx={38} cy={43} rx={3} ry={2} fill={INK} />
      <rect x={34.5} y={49} width={7} height={7} fill="#fff" {...ink(I)} />
    </g>
  ),
  moose: () => (
    <g>
      <path
        d="M30 92V66M42 92V68M66 92V68M76 92V66"
        stroke={INK}
        strokeWidth={7}
        strokeLinecap="round"
      />
      <path
        d="M30 92V66M42 92V68M66 92V68M76 92V66"
        stroke="#6a4a30"
        strokeWidth={4}
        strokeLinecap="round"
      />
      <ellipse cx={56} cy={58} rx={28} ry={16} fill="#6a4a30" {...ink(O)} />
      <path
        d="M22 44Q20 30 30 30Q36 34 36 54Q30 62 20 60Q14 56 22 44Z"
        fill="#7a5638"
        {...ink(O)}
      />
      <path
        d="M26 30Q10 28 8 14Q16 22 20 16Q22 24 30 22Z M32 30Q46 28 48 14Q40 22 36 16Q34 24 28 22Z"
        fill="#d8c08a"
        {...ink(I)}
      />
      {eye(28, 40, 2)}
    </g>
  ),
  toucan: () => (
    <g>
      <path d="M52 90L56 70" stroke="#5a3a22" strokeWidth={4} />
      <path d="M10 92H90" stroke="#5a3a22" strokeWidth={5} strokeLinecap="round" />
      <path d="M34 80Q28 50 40 32Q52 22 60 34Q66 60 58 82Z" fill="#20202c" {...ink(O)} />
      <path d="M44 36Q52 30 58 38Q58 48 48 48Q42 44 44 36Z" fill="#fff" />
      <path d="M56 32Q86 28 94 44Q80 44 58 44Z" fill="#f27a2a" {...ink(O)} />
      <path d="M58 38Q80 36 94 44" fill="none" stroke="#f2c23a" strokeWidth={3} />
      {eye(50, 36)}
    </g>
  ),
  llama: () => (
    <g>
      <path
        d="M28 92V66M40 92V68M62 92V68M72 92V66"
        stroke={INK}
        strokeWidth={7}
        strokeLinecap="round"
      />
      <path
        d="M28 92V66M40 92V68M62 92V68M72 92V66"
        stroke="#f2eadc"
        strokeWidth={4}
        strokeLinecap="round"
      />
      <path
        d="M22 64Q22 48 40 48H62L64 22Q64 12 72 12Q80 12 82 20L76 24L74 56Q74 70 62 70H30Q22 70 22 64Z"
        fill="#f2eadc"
        {...ink(O)}
      />
      <path d="M66 12l-2-8 5 6M76 12l2-8-5 6" fill="#f2eadc" {...ink(I)} />
      <path d="M30 52h30" stroke="#e0463a" strokeWidth={4} />
      {eye(72, 19, 1.8)}
    </g>
  ),
  tortoise: () => (
    <g>
      <path d="M78 62Q94 60 92 72Q88 78 80 74" fill="#9aa86a" {...ink(O)} />
      <path
        d="M26 92V76M42 92V78M58 92V78M72 92V76"
        stroke={INK}
        strokeWidth={9}
        strokeLinecap="round"
      />
      <path
        d="M26 92V76M42 92V78M58 92V78M72 92V76"
        stroke="#9aa86a"
        strokeWidth={6}
        strokeLinecap="round"
      />
      <path d="M14 78Q16 36 48 34Q80 36 82 78Z" fill="#7a6a3a" {...ink(O)} />
      <path
        d="M30 76L36 52L48 44L60 52L66 76M36 52H60"
        fill="none"
        stroke={shade('#7a6a3a', 0.4)}
        strokeWidth={2}
      />
      {eye(86, 66, 1.8)}
    </g>
  ),
  kangaroo: () => (
    <g>
      <path d="M48 84Q80 90 96 78" fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round" />
      <path
        d="M48 84Q80 90 96 78"
        fill="none"
        stroke="#c8823a"
        strokeWidth={6}
        strokeLinecap="round"
      />
      <path d="M30 92Q24 60 40 40Q54 32 60 50Q66 74 56 92Z" fill="#c8823a" {...ink(O)} />
      <path d="M36 92h22" stroke={INK} strokeWidth={6} strokeLinecap="round" />
      <path d="M30 34Q26 18 40 16Q50 18 48 34Q44 42 36 40Z" fill="#c8823a" {...ink(O)} />
      <path d="M34 18l-2-12 6 10M42 16l4-11 0 12" fill="#c8823a" {...ink(I)} />
      <path d="M38 50q-6 10 0 14" fill="none" stroke={INK} strokeWidth={2} />
      {eye(40, 26, 2)}
      <circle cx={31} cy={33} r={2} fill={INK} />
    </g>
  ),
  koala: () => (
    <g>
      <path d="M70 92L78 10" stroke="#7a5a3a" strokeWidth={9} />
      <ellipse cx={52} cy={66} rx={20} ry={24} fill="#9aa0ac" {...ink(O)} />
      <circle cx={30} cy={32} r={12} fill="#9aa0ac" {...ink(O)} />
      <circle cx={30} cy={32} r={6} fill="#f2e6e8" />
      <circle cx={72} cy={32} r={12} fill="#9aa0ac" {...ink(O)} />
      <circle cx={72} cy={32} r={6} fill="#f2e6e8" />
      <circle cx={51} cy={42} r={20} fill="#9aa0ac" {...ink(O)} />
      {eye(43, 40)}
      {eye(59, 40)}
      <ellipse cx={51} cy={49} rx={5} ry={7} fill="#2a2630" />
    </g>
  ),
  kiwi: () => (
    <g>
      <path d="M40 74l-4 18M58 74l4 18" stroke="#c8a24a" strokeWidth={3} />
      <ellipse cx={50} cy={58} rx={30} ry={22} fill="#8a6a42" {...ink(O)} />
      <path
        d="M26 56q6-4 10 0M40 48q6-4 10 0M54 52q6-4 10 0"
        fill="none"
        stroke={shade('#8a6a42', 0.4)}
        strokeWidth={2}
      />
      <path d="M76 52Q90 62 96 80" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
      <path
        d="M76 52Q90 62 96 80"
        fill="none"
        stroke="#e8d8a8"
        strokeWidth={2}
        strokeLinecap="round"
      />
      {eye(72, 48, 2)}
    </g>
  ),
  sloth: () => (
    <g>
      <path d="M4 18H96" stroke="#6a4a2a" strokeWidth={7} strokeLinecap="round" />
      <path
        d="M30 20Q26 44 34 56M70 20Q74 44 66 56"
        fill="none"
        stroke={INK}
        strokeWidth={10}
        strokeLinecap="round"
      />
      <path
        d="M30 20Q26 44 34 56M70 20Q74 44 66 56"
        fill="none"
        stroke="#a88a64"
        strokeWidth={7}
        strokeLinecap="round"
      />
      <ellipse cx={50} cy={64} rx={22} ry={24} fill="#a88a64" {...ink(O)} />
      <circle cx={50} cy={58} r={13} fill="#efe2c6" {...ink(I)} />
      <ellipse cx={44} cy={56} rx={5} ry={3} fill="#4a3424" transform="rotate(20 44 56)" />
      <ellipse cx={56} cy={56} rx={5} ry={3} fill="#4a3424" transform="rotate(-20 56 56)" />
      <circle cx={44} cy={56} r={1.4} fill="#fff" />
      <circle cx={56} cy={56} r={1.4} fill="#fff" />
      <path d="M45 64q5 4 10 0" fill="none" stroke={INK} strokeWidth={1.6} />
    </g>
  ),
  // ---------- Landmarks ----------
  pyramids: () => (
    <g>
      <path d="M2 92L34 40L66 92Z" fill="#e8c070" {...ink(O)} />
      <path d="M34 40L66 92H44Z" fill={shade('#e8c070', 0.25)} />
      <path d="M50 92L74 52L98 92Z" fill="#e8c070" {...ink(O)} />
      <path d="M74 52L98 92H82Z" fill={shade('#e8c070', 0.25)} />
    </g>
  ),
  savanna: () => (
    <g>
      <circle cx={70} cy={30} r={14} fill="#f6c04a" />
      <path d="M44 92V54" stroke="#6a4a2a" strokeWidth={5} />
      <path d="M18 56Q44 38 72 56Z" fill="#5a8a3a" {...ink(O)} />
      <path d="M2 92Q50 80 98 92Z" fill="#d8b060" />
    </g>
  ),
  tablemountain: () => (
    <g>
      <path d="M4 92L18 44H80L96 92Z" fill="#8a8a7a" {...ink(O)} />
      <path d="M18 44H80L76 52H22Z" fill={shade('#8a8a7a', 0.25)} />
      <path d="M14 46Q48 34 86 46" fill="none" stroke="#fff" strokeWidth={4} opacity={0.8} />
    </g>
  ),
  falls: () => (
    <g>
      <path d="M2 30H98V40H2Z" fill="#6a8a4a" {...ink(O)} />
      <path d="M8 40H92V86H8Z" fill="#8fd0f0" {...ink(O)} />
      {[18, 32, 46, 60, 74, 86].map((x) => (
        <path key={x} d={`M${x} 42V84`} stroke="#fff" strokeWidth={2.4} opacity={0.8} />
      ))}
      <ellipse cx={50} cy={88} rx={46} ry={7} fill="#fff" opacity={0.8} />
    </g>
  ),
  fuji: () => (
    <g>
      <path d="M2 92L40 26H60L98 92Z" fill="#5a78b0" {...ink(O)} />
      <path d="M40 26H60L72 46Q64 42 58 48Q50 40 44 48Q36 42 28 46Z" fill="#fff" {...ink(I)} />
    </g>
  ),
  greatwall: () => (
    <g>
      <path
        d="M2 80Q30 50 56 62Q78 72 98 40"
        fill="none"
        stroke={INK}
        strokeWidth={14}
        strokeLinecap="round"
      />
      <path
        d="M2 80Q30 50 56 62Q78 72 98 40"
        fill="none"
        stroke="#c8a878"
        strokeWidth={10}
        strokeLinecap="round"
      />
      <rect x={20} y={50} width={14} height={16} fill="#c8a878" {...ink(O)} />
      <rect x={72} y={52} width={14} height={16} fill="#c8a878" {...ink(O)} />
      <path d="M20 50v-4h4v4h3v-4h4v4" fill="none" stroke={INK} strokeWidth={1.6} />
    </g>
  ),
  tajmahal: () => (
    <g>
      <rect x={24} y={54} width={52} height={38} fill="#f6f3ec" {...ink(O)} />
      <path d="M36 54Q34 30 50 22Q66 30 64 54Z" fill="#f6f3ec" {...ink(O)} />
      <path d="M50 22V14" stroke={INK} strokeWidth={2} />
      <path d="M42 92V70Q50 60 58 70V92Z" fill="#c8c0b0" {...ink(I)} />
      {[12, 88].map((x) => (
        <g key={x}>
          <rect x={x - 3} y={40} width={6} height={52} fill="#f6f3ec" {...ink(I)} />
          <circle cx={x} cy={38} r={4} fill="#f6f3ec" {...ink(I)} />
        </g>
      ))}
    </g>
  ),
  everest: () => (
    <g>
      <path d="M2 92L30 46L44 60L64 20L98 92Z" fill="#6a6a8a" {...ink(O)} />
      <path d="M64 20L74 42Q68 38 64 44Q58 38 54 42Z" fill="#fff" {...ink(I)} />
      <path d="M30 46L36 56L32 54L26 56Z" fill="#fff" />
    </g>
  ),
  eiffel: () => (
    <g>
      <path d="M50 6L56 30L62 58L78 92H64Q50 70 36 92H22L38 58L44 30Z" fill="#8a6a4a" {...ink(O)} />
      <path d="M40 58H60M44 30H56" stroke={INK} strokeWidth={2.4} />
      <path
        d="M46 40l8 10M54 40l-8 10M42 66l16 14M58 66L42 80"
        stroke={shade('#8a6a4a', 0.4)}
        strokeWidth={1.4}
      />
    </g>
  ),
  bigben: () => (
    <g>
      <rect x={36} y={30} width={28} height={62} fill="#c8a870" {...ink(O)} />
      <path d="M36 30L50 6L64 30Z" fill="#3a4a5a" {...ink(O)} />
      <circle cx={50} cy={42} r={9} fill="#fff" {...ink(I)} />
      <path d="M50 42V36M50 42h4" stroke={INK} strokeWidth={1.6} />
      <path d="M42 58v26M50 58v26M58 58v26" stroke={shade('#c8a870', 0.4)} strokeWidth={2} />
    </g>
  ),
  colosseum: () => (
    <g>
      <path d="M6 92V44Q50 30 94 44V92Z" fill="#d8b888" {...ink(O)} />
      {[0, 1, 2].map((r) =>
        [14, 28, 42, 56, 70, 84].map((x) => (
          <path
            key={`${r}-${x}`}
            d={`M${x - 4} ${82 - r * 14}v-6q4-5 8 0v6`}
            fill={shade('#d8b888', 0.45)}
          />
        )),
      )}
      <path d="M6 58Q50 46 94 58M6 72Q50 62 94 72" fill="none" stroke={INK} strokeWidth={1.4} />
    </g>
  ),
  parthenon: () => (
    <g>
      <path d="M8 34L50 14L92 34Z" fill="#efe6d2" {...ink(O)} />
      <rect x={8} y={34} width={84} height={8} fill="#efe6d2" {...ink(O)} />
      {[16, 30, 44, 58, 72, 84].map((x) => (
        <rect key={x} x={x - 3} y={42} width={6} height={40} fill="#efe6d2" {...ink(I)} />
      ))}
      <rect x={4} y={82} width={92} height={10} fill="#efe6d2" {...ink(O)} />
    </g>
  ),
  windmill: () => (
    <g>
      <path d="M36 92L42 40H58L64 92Z" fill="#8a5a3a" {...ink(O)} />
      <path d="M40 40Q50 26 60 40Z" fill="#5a3a2a" {...ink(O)} />
      <g transform="rotate(20 50 40)">
        {[0, 90, 180, 270].map((a) => (
          <rect
            key={a}
            x={48}
            y={6}
            width={8}
            height={32}
            fill="#f2eadc"
            {...ink(I)}
            transform={`rotate(${a} 50 40)`}
          />
        ))}
      </g>
      {[14, 24, 76, 86].map((x, i) => (
        <g key={x}>
          <path d={`M${x} 92V78`} stroke="#4a8a3a" strokeWidth={2} />
          <ellipse
            cx={x}
            cy={76}
            rx={4}
            ry={5}
            fill={['#e8463a', '#f2c23a', '#e85a9a', '#e8463a'][i]}
            {...ink(I)}
          />
        </g>
      ))}
    </g>
  ),
  liberty: () => (
    <g>
      <rect x={34} y={70} width={32} height={22} fill="#b8a888" {...ink(O)} />
      <path d="M40 70L44 38H56L60 70Z" fill="#6fb8a0" {...ink(O)} />
      <circle cx={50} cy={32} r={7} fill="#6fb8a0" {...ink(O)} />
      <path d="M43 27l-3-6M50 25v-7M57 27l3-6" stroke="#6fb8a0" strokeWidth={2.4} />
      <path d="M56 40L64 14" stroke={INK} strokeWidth={6} strokeLinecap="round" />
      <path d="M56 40L64 14" stroke="#6fb8a0" strokeWidth={3.6} strokeLinecap="round" />
      <path d="M62 14Q62 4 66 2Q70 8 66 14Z" fill="#f2b23a" {...ink(I)} />
    </g>
  ),
  peacetower: () => (
    <g>
      <rect x={10} y={62} width={80} height={30} fill="#c8b8a0" {...ink(O)} />
      <rect x={38} y={26} width={24} height={36} fill="#c8b8a0" {...ink(O)} />
      <path d="M38 26L50 6L62 26Z" fill="#5a8a7a" {...ink(O)} />
      <circle cx={50} cy={36} r={6} fill="#fff" {...ink(I)} />
      {[18, 28, 72, 82].map((x) => (
        <path key={x} d={`M${x} 70v14`} stroke={shade('#c8b8a0', 0.4)} strokeWidth={3} />
      ))}
    </g>
  ),
  redeemer: () => (
    <g>
      <path d="M2 92Q30 60 50 64Q70 60 98 92Z" fill="#4a8a4a" {...ink(O)} />
      <path d="M44 64L46 30H54L56 64Z" fill="#efeae0" {...ink(O)} />
      <path d="M16 30H84" stroke={INK} strokeWidth={8} strokeLinecap="round" />
      <path d="M16 30H84" stroke="#efeae0" strokeWidth={5} strokeLinecap="round" />
      <circle cx={50} cy={22} r={6} fill="#efeae0" {...ink(O)} />
    </g>
  ),
  machupicchu: () => (
    <g>
      <path d="M50 92L70 16L96 92Z" fill="#4a7a4a" {...ink(O)} />
      <path d="M2 92V70H54V92Z" fill="#a8a090" {...ink(O)} />
      <path d="M8 70V58H24V70M30 70V54H46V70" fill="#a8a090" {...ink(O)} />
      <path d="M2 80H54" stroke={INK} strokeWidth={1.4} />
    </g>
  ),
  operahouse: () => (
    <g>
      <path d="M2 92H98" stroke="#3a7ab8" strokeWidth={8} />
      <path d="M10 86H90" stroke="#c8b8a0" strokeWidth={8} />
      <path d="M14 82Q20 40 44 30Q36 60 40 82Z" fill="#fff" {...ink(O)} />
      <path d="M38 82Q48 34 72 28Q62 60 66 82Z" fill="#fff" {...ink(O)} />
      <path d="M62 82Q70 50 90 46Q84 66 86 82Z" fill="#fff" {...ink(O)} />
    </g>
  ),
  iceberg: () => (
    <g>
      <path d="M2 80H98" stroke="#3a6ab0" strokeWidth={24} />
      <path d="M14 72L30 30L46 46L62 18L86 72Z" fill="#eaf6fc" {...ink(O)} />
      <path d="M62 18L86 72H70Z" fill="#bfe0f0" />
    </g>
  ),
  uluru: () => (
    <g>
      <path d="M2 92H98V84H2Z" fill="#e0a060" />
      <path d="M8 86Q10 56 40 52Q70 48 92 60Q96 74 92 86Z" fill="#c8582a" {...ink(O)} />
      <path d="M30 60v20M50 56v24M70 58v22" stroke={shade('#c8582a', 0.35)} strokeWidth={2} />
    </g>
  ),
  moai: () => (
    <g>
      <path d="M2 92H98" stroke="#6a8a4a" strokeWidth={8} />
      {[28, 70].map((x) => (
        <g key={x}>
          <path
            d={`M${x - 14} 88V40Q${x - 14} 14 ${x} 14Q${x + 14} 14 ${x + 12} 40V88Z`}
            fill="#7a7068"
            {...ink(O)}
          />
          <path d={`M${x - 10} 36H${x + 10}`} stroke={INK} strokeWidth={3} />
          <path d={`M${x} 38V58`} stroke={shade('#7a7068', 0.4)} strokeWidth={4} />
          <path d={`M${x - 6} 66H${x + 6}`} stroke={INK} strokeWidth={2} />
        </g>
      ))}
    </g>
  ),
  // ---------- Food ----------
  pasta: () => (
    <g>
      <ellipse cx={50} cy={70} rx={42} ry={16} fill="#fff" {...ink(O)} />
      <path d="M22 66Q30 44 50 46Q72 44 78 66Q50 74 22 66Z" fill="#f2d48a" {...ink(I)} />
      <path
        d="M30 60q10-10 20 0q10-10 20 0M34 54q8-8 16 0q8-8 16 0"
        fill="none"
        stroke="#d8b060"
        strokeWidth={2}
      />
      <circle cx={50} cy={52} r={8} fill="#d8462a" {...ink(I)} />
    </g>
  ),
};

/** An icon for a clue with no picture of its own, by kind. */
const ICONS: Record<ClueKind, () => ReactNode> = {
  flag: () => (
    <g>
      <path d="M24 92V10" stroke={INK} strokeWidth={4} strokeLinecap="round" />
      <path d="M26 12H80L70 30L80 48H26Z" fill="#e0463a" {...ink(O)} />
    </g>
  ),
  continent: () => <circle cx={50} cy={50} r={40} fill="#5aa0d8" {...ink(O)} />,
  animal: () => (
    <g>
      {[
        [30, 34],
        [50, 26],
        [70, 34],
        [24, 56],
      ].map(([x, y], i) => (
        <ellipse key={i} cx={x} cy={y} rx={7} ry={9} fill="#7a5a3a" />
      ))}
      <ellipse cx={52} cy={64} rx={18} ry={16} fill="#7a5a3a" />
    </g>
  ),
  landmark: () => (
    <g>
      <rect x={22} y={40} width={56} height={50} fill="#d8c8a8" {...ink(O)} />
      <path d="M16 40L50 14L84 40Z" fill="#c8583a" {...ink(O)} />
      <rect x={44} y={64} width={12} height={26} fill="#7a5a3a" {...ink(I)} />
    </g>
  ),
  money: () => (
    <g>
      <circle cx={50} cy={50} r={36} fill="#f2c23a" {...ink(O)} />
      <circle cx={50} cy={50} r={27} fill="none" stroke={shade('#f2c23a', 0.35)} strokeWidth={3} />
      <path
        d="M50 30v40M42 38q8-6 16 0q-8 6 0 12q8 6 0 12q-8 6-16 0"
        fill="none"
        stroke={shade('#f2c23a', 0.5)}
        strokeWidth={4}
        strokeLinecap="round"
      />
    </g>
  ),
  language: () => (
    <g>
      <path d="M12 20H88V66H44L26 84V66H12Z" fill="#fff" {...ink(O)} />
      <circle cx={32} cy={43} r={5} fill={INK} />
      <circle cx={50} cy={43} r={5} fill={INK} />
      <circle cx={68} cy={43} r={5} fill={INK} />
    </g>
  ),
  nature: () => (
    <g>
      <path d="M4 88L36 30L56 62L70 44L96 88Z" fill="#5a8a5a" {...ink(O)} />
      <path d="M36 30L46 48Q40 46 36 50Q32 46 28 46Z" fill="#fff" />
      <circle cx={78} cy={22} r={10} fill="#f6c04a" />
    </g>
  ),
  history: () => (
    <g>
      <path d="M20 18H74Q84 18 84 28V82H30Q20 82 20 72Z" fill="#f2e2b8" {...ink(O)} />
      <path d="M30 34H72M30 46H72M30 58H62" stroke="#a88a5a" strokeWidth={3} />
      <path d="M20 72Q20 82 30 82Q40 82 40 72Z" fill="#e2cf9e" {...ink(I)} />
    </g>
  ),
  food: () => (
    <g>
      <path d="M10 50H90Q88 86 50 86Q12 86 10 50Z" fill="#e8f0f6" {...ink(O)} />
      <path
        d="M30 40q6-14 0-24M50 40q6-14 0-24M70 40q6-14 0-24"
        fill="none"
        stroke="#a8b8c8"
        strokeWidth={3}
        strokeLinecap="round"
      />
    </g>
  ),
};

export const PICTURE_IDS = Object.keys(ART);

export const Picture = memo(function Picture({ id, size }: { id: string; size: number }) {
  const draw = ART[id];
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden className="mm-pic">
      {draw ? draw() : null}
    </svg>
  );
});

export const KindIcon = memo(function KindIcon({ kind, size }: { kind: ClueKind; size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden className="mm-pic">
      {ICONS[kind]()}
    </svg>
  );
});
