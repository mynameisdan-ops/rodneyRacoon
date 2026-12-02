import type { ReactNode } from 'react';
import { Rodney } from '../../../art/rodney/Rodney';
import { INK } from '../../../art/style';
import type { NATIONS } from '../content/nations';
import type { ItemId } from '../logic/config';
import type { ChoiceIcon, EventId } from '../logic/events';
import { AnimalView } from './Animals';
import { FamilyMember } from './Family';

/* Small lined pictures: store items, choice buttons and event cards. 100×100 views. */

const OUT = 4;
const IN = 2;

const svg = (size: number, body: ReactNode) => (
  <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden>
    {body}
  </svg>
);

const sack = (
  <g>
    <path
      d="M30 26 C22 40 16 60 20 80 C24 92 76 92 80 80 C84 60 78 40 70 26Z"
      fill="#e8d6aa"
      stroke={INK}
      strokeWidth={OUT}
    />
    <path d="M60 28 C70 44 74 62 72 86 C78 84 80 82 80 80 C84 60 78 40 70 26Z" fill="#cbb688" />
    <path
      d="M32 26 C40 18 60 18 68 26 L64 32 C56 28 44 28 36 32Z"
      fill="#cbb688"
      stroke={INK}
      strokeWidth={IN}
    />
    <path d="M34 22 L66 22" stroke="#8a4a2a" strokeWidth={5} strokeLinecap="round" />
    <text
      x={50}
      y={66}
      textAnchor="middle"
      fontSize={20}
      fontFamily="var(--font-display)"
      fill="#8a5a3a"
    >
      FLOUR
    </text>
  </g>
);

const wheel = (
  <g>
    <circle cx={50} cy={50} r={38} fill="none" stroke={INK} strokeWidth={14} />
    <circle cx={50} cy={50} r={38} fill="none" stroke="#3a3440" strokeWidth={7} />
    <circle cx={50} cy={50} r={31} fill="none" stroke="#9a5f34" strokeWidth={6} />
    {Array.from({ length: 8 }, (_, i) => {
      const a = (i * Math.PI) / 4;
      return (
        <line
          key={i}
          x1={50}
          y1={50}
          x2={50 + Math.cos(a) * 30}
          y2={50 + Math.sin(a) * 30}
          stroke="#7a4a2a"
          strokeWidth={5}
        />
      );
    })}
    <circle cx={50} cy={50} r={8} fill="#6a3a22" stroke={INK} strokeWidth={IN} />
  </g>
);

const oxHead = (
  <g>
    <path
      d="M24 30 C10 26 6 14 12 8 C16 18 24 20 32 22Z"
      fill="#f2e6c8"
      stroke={INK}
      strokeWidth={IN}
    />
    <path
      d="M76 30 C90 26 94 14 88 8 C84 18 76 20 68 22Z"
      fill="#f2e6c8"
      stroke={INK}
      strokeWidth={IN}
    />
    <path
      d="M26 30 C24 18 76 18 74 30 C80 50 74 74 62 86 C56 92 44 92 38 86 C26 74 20 50 26 30Z"
      fill="#b07a4a"
      stroke={INK}
      strokeWidth={OUT}
    />
    <path d="M58 22 C70 26 76 40 72 60 C70 72 66 80 62 86 C70 70 70 44 58 22Z" fill="#8a5a34" />
    <ellipse cx={50} cy={78} rx={16} ry={11} fill="#e8c8a8" stroke={INK} strokeWidth={IN} />
    <circle cx={44} cy={78} r={2.5} fill={INK} />
    <circle cx={56} cy={78} r={2.5} fill={INK} />
    <circle cx={38} cy={46} r={4} fill={INK} />
    <circle cx={62} cy={46} r={4} fill={INK} />
    <path d="M40 30 C46 36 54 36 60 30 C56 42 44 42 40 30Z" fill="#f4ead2" />
  </g>
);

const shirt = (
  <g>
    <path
      d="M30 14 L14 28 L22 44 L30 38 L30 88 L70 88 L70 38 L78 44 L86 28 L70 14 C64 22 36 22 30 14Z"
      fill="#6a8ac8"
      stroke={INK}
      strokeWidth={OUT}
      strokeLinejoin="round"
    />
    <path d="M56 22 C62 20 66 18 70 14 L86 28 L78 44 L70 38 L70 88 L58 88Z" fill="#4a6aa8" />
    <path d="M40 18 C44 26 56 26 60 18" fill="none" stroke={INK} strokeWidth={IN} />
    <circle cx={50} cy={40} r={2.5} fill={INK} />
    <circle cx={50} cy={54} r={2.5} fill={INK} />
  </g>
);

const shot = (
  <g>
    <path
      d="M24 34 C20 56 26 84 50 88 C74 84 80 56 76 34Z"
      fill="#8a5a3a"
      stroke={INK}
      strokeWidth={OUT}
    />
    <path d="M60 36 C66 56 64 78 50 88 C74 84 80 56 76 34Z" fill="#6a4228" />
    <path d="M22 34 L78 34 L72 24 L28 24Z" fill="#a8744a" stroke={INK} strokeWidth={IN} />
    <path d="M38 24 C38 10 62 10 62 24" fill="none" stroke={INK} strokeWidth={IN + 1} />
    {[
      [42, 56],
      [54, 60],
      [48, 70],
    ].map(([x, y], i) => (
      <circle key={i} cx={x} cy={y} r={5} fill="#9a9aa8" stroke={INK} strokeWidth={1.5} />
    ))}
  </g>
);

export function ItemIcon({ item, size = 80 }: { item: ItemId; size?: number }) {
  return svg(
    size,
    item === 'oxen'
      ? oxHead
      : item === 'food'
        ? sack
        : item === 'parts'
          ? wheel
          : item === 'clothes'
            ? shirt
            : shot,
  );
}

const clock = (
  <g>
    <circle cx={50} cy={50} r={38} fill="#fff6dc" stroke={INK} strokeWidth={OUT} />
    <path d="M50 22 L50 50 L70 60" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
  </g>
);
const arrow = (
  <path
    d="M14 40 L56 40 L56 20 L90 50 L56 80 L56 60 L14 60Z"
    fill="#5fd08a"
    stroke={INK}
    strokeWidth={OUT}
    strokeLinejoin="round"
  />
);
const cross = (
  <path
    d="M26 20 L50 44 L74 20 L82 28 L58 52 L82 76 L74 84 L50 60 L26 84 L18 76 L42 52 L18 28Z"
    fill="#e8736a"
    stroke={INK}
    strokeWidth={IN + 1}
    strokeLinejoin="round"
  />
);
const tick = (
  <path
    d="M14 52 L26 40 L42 56 L76 20 L88 32 L42 80Z"
    fill="#5fd08a"
    stroke={INK}
    strokeWidth={IN + 1}
    strokeLinejoin="round"
  />
);
const wrench = (
  <g>
    <path
      d="M30 86 L22 78 L58 42 C52 28 60 12 76 12 L66 24 L72 32 L84 22 C86 38 72 48 60 44Z"
      fill="#a8a8b8"
      stroke={INK}
      strokeWidth={OUT}
      strokeLinejoin="round"
    />
  </g>
);
const moon = (
  <path
    d="M60 14 C36 18 22 40 28 62 C34 82 58 92 80 82 C58 78 44 62 46 42 C48 30 54 20 60 14Z"
    fill="#f4e08a"
    stroke={INK}
    strokeWidth={OUT}
  />
);
const glass = (
  <g>
    <circle cx={42} cy={42} r={24} fill="#cfe8f4" stroke={INK} strokeWidth={OUT + 2} />
    <path d="M60 60 L84 84" stroke={INK} strokeWidth={12} strokeLinecap="round" />
    <path d="M60 60 L84 84" stroke="#8a5a3a" strokeWidth={6} strokeLinecap="round" />
  </g>
);
const flag = (
  <g>
    <rect x={18} y={10} width={6} height={84} fill="#6a4a30" stroke={INK} strokeWidth={IN} />
    <rect x={24} y={14} width={62} height={40} fill="#fff" stroke={INK} strokeWidth={IN} />
    {[0, 1, 2, 3].map((i) => (
      <rect key={i} x={24} y={14 + i * 10} width={62} height={5} fill="#d8404a" />
    ))}
    <rect x={24} y={14} width={26} height={20} fill="#2a4a8a" />
  </g>
);
const target = (
  <g>
    <circle cx={50} cy={50} r={36} fill="none" stroke="#e8736a" strokeWidth={8} />
    <circle cx={50} cy={50} r={8} fill="#e8736a" />
    <path
      d="M50 6 L50 30 M50 70 L50 94 M6 50 L30 50 M70 50 L94 50"
      stroke={INK}
      strokeWidth={5}
      strokeLinecap="round"
    />
  </g>
);
const trade = (
  <g>
    <path
      d="M14 36 L70 36 L70 22 L90 42 L70 62 L70 48 L14 48Z"
      fill="#f0c050"
      stroke={INK}
      strokeWidth={IN + 1}
      strokeLinejoin="round"
    />
    <path
      d="M86 64 L30 64 L30 50 L10 70 L30 90 L30 76 L86 76Z"
      fill="#7ab8e8"
      stroke={INK}
      strokeWidth={IN + 1}
      strokeLinejoin="round"
    />
  </g>
);
const pushHands = (
  <g>
    <rect
      x={12}
      y={30}
      width={40}
      height={40}
      rx={6}
      fill="#9a5f34"
      stroke={INK}
      strokeWidth={OUT}
    />
    <path d="M58 40 L84 40 M58 60 L84 60" stroke={INK} strokeWidth={8} strokeLinecap="round" />
    <circle cx={88} cy={40} r={7} fill="#e8b48c" stroke={INK} strokeWidth={IN} />
    <circle cx={88} cy={60} r={7} fill="#e8b48c" stroke={INK} strokeWidth={IN} />
  </g>
);

export function ChoiceIconView({ icon, size = 56 }: { icon: ChoiceIcon; size?: number }) {
  const body: Record<ChoiceIcon, ReactNode> = {
    spare: wheel,
    wrench,
    clock,
    go: arrow,
    rest: moon,
    food: sack,
    trade,
    no: cross,
    party: flag,
    search: glass,
    hunt: target,
    push: pushHands,
    ok: tick,
  };
  return svg(size, body[icon]);
}

const cloud = (dark: boolean) => (
  <path
    d="M20 60 C8 60 6 42 20 40 C20 24 40 20 48 30 C54 16 78 18 80 34 C94 34 96 56 82 60Z"
    fill={dark ? '#8a8aa0' : '#eef2f6'}
    stroke={INK}
    strokeWidth={OUT}
  />
);

/** The big picture on an event card, 220 units tall. */
export function EventPicture({
  id,
  scarf,
  nation,
}: {
  id: EventId;
  scarf: string;
  nation?: (typeof NATIONS)[keyof typeof NATIONS];
}) {
  const big = (body: ReactNode) => (
    <svg width={220} height={220} viewBox="0 0 100 100" aria-hidden>
      {body}
    </svg>
  );
  switch (id) {
    case 'wheel':
      return big(
        <g>
          {wheel}
          <path
            d="M20 30 L40 46 L30 52 L54 70"
            fill="none"
            stroke="#fff6dc"
            strokeWidth={4}
            strokeLinecap="round"
          />
        </g>,
      );
    case 'strayOx':
      return big(oxHead);
    case 'mud':
      return big(
        <g>
          <g transform="translate(10 6) scale(0.8)">{wheel}</g>
          <path
            d="M0 70 C20 60 40 74 60 66 C76 60 90 70 100 66 L100 100 L0 100Z"
            fill="#6a4a2a"
            stroke={INK}
            strokeWidth={IN}
          />
        </g>,
      );
    case 'hail':
      return big(
        <g>
          {cloud(true)}
          {[
            [30, 72],
            [46, 84],
            [62, 74],
            [74, 88],
            [38, 92],
          ].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={4} fill="#ffffff" stroke={INK} strokeWidth={1.5} />
          ))}
        </g>,
      );
    case 'berries':
      return big(
        <g>
          <path d="M10 80 C20 40 80 40 90 80Z" fill="#4f8a3a" stroke={INK} strokeWidth={OUT} />
          {[
            [30, 62],
            [44, 54],
            [58, 60],
            [70, 68],
            [40, 72],
            [54, 72],
          ].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={6} fill="#7a2a6a" stroke={INK} strokeWidth={1.5} />
          ))}
        </g>,
      );
    case 'buffalo':
      return <AnimalView kind="buffalo" />;
    case 'swap':
      return (
        <div className="ww-pic-row">
          <FamilyMember who="abe" size={180} walking={false} />
          <ChoiceIconView icon="trade" size={90} />
          <ItemIcon item="food" size={110} />
        </div>
      );
    case 'nation':
      // The trade is shown as the goods that change hands, not as drawings of people.
      return (
        <div className="ww-pic-row">
          {nation?.gives === 'salmon'
            ? svg(
                130,
                <g>
                  <path
                    d="M10 50 C30 26 70 26 82 50 C70 74 30 74 10 50Z"
                    fill="#e8806a"
                    stroke={INK}
                    strokeWidth={OUT}
                  />
                  <path d="M82 50 L96 36 L96 64Z" fill="#d86a5a" stroke={INK} strokeWidth={IN} />
                  <circle cx={24} cy={46} r={3} fill={INK} />
                  <path d="M40 40 C48 50 48 56 40 62" fill="none" stroke={INK} strokeWidth={IN} />
                </g>,
              )
            : nation?.kind === 'toll'
              ? svg(130, <g>{flag}</g>)
              : svg(
                  130,
                  <g>
                    <path
                      d="M14 46 L86 46 L76 88 L24 88Z"
                      fill="#c8a060"
                      stroke={INK}
                      strokeWidth={OUT}
                    />
                    <circle cx={36} cy={42} r={10} fill="#e8a040" stroke={INK} strokeWidth={IN} />
                    <circle cx={56} cy={38} r={11} fill="#8ab84a" stroke={INK} strokeWidth={IN} />
                    <circle cx={72} cy={44} r={9} fill="#c84a3a" stroke={INK} strokeWidth={IN} />
                    <path d="M20 60 L80 60 M22 74 L78 74" stroke="#8a6a3a" strokeWidth={2} />
                  </g>,
                )}
          <ChoiceIconView icon="trade" size={90} />
          {nation?.wants === 'clothes' ? <ItemIcon item="clothes" size={110} /> : coinPile}
        </div>
      );
    case 'cold':
      return <FamilyMember who="tess" size={220} walking={false} />;
    case 'rodney':
      return (
        <div className="ww-pic-barrel">
          <Rodney pose="chew" scarf={scarf} size={170} />
          {svg(
            150,
            <g>
              <path
                d="M18 10 L82 10 C88 40 88 70 82 98 L18 98 C12 70 12 40 18 10Z"
                fill="#a8744a"
                stroke={INK}
                strokeWidth={OUT}
              />
              <path d="M14 30 L86 30 M12 76 L88 76" stroke="#5a5a64" strokeWidth={6} />
              <ellipse
                cx={50}
                cy={12}
                rx={32}
                ry={7}
                fill="#f6f2ea"
                stroke={INK}
                strokeWidth={IN}
              />
            </g>,
          )}
        </div>
      );
    case 'fog':
      return big(
        <g>
          {cloud(false)}
          <g transform="translate(0 30)">{cloud(false)}</g>
        </g>,
      );
    case 'july4':
      return big(flag);
    case 'spring':
      return big(
        <g>
          <path
            d="M50 10 C66 36 78 52 78 66 C78 84 64 94 50 94 C36 94 22 84 22 66 C22 52 34 36 50 10Z"
            fill="#7ac0e8"
            stroke={INK}
            strokeWidth={OUT}
          />
          <path
            d="M36 62 C36 72 42 80 50 82"
            fill="none"
            stroke="#fff"
            strokeWidth={5}
            strokeLinecap="round"
          />
        </g>,
      );
    case 'heat':
      return big(
        <g>
          <circle cx={50} cy={50} r={22} fill="#f4c040" stroke={INK} strokeWidth={OUT} />
          {Array.from({ length: 8 }, (_, i) => {
            const a = (i * Math.PI) / 4;
            return (
              <line
                key={i}
                x1={50 + Math.cos(a) * 30}
                y1={50 + Math.sin(a) * 30}
                x2={50 + Math.cos(a) * 42}
                y2={50 + Math.sin(a) * 42}
                stroke="#e8a020"
                strokeWidth={6}
                strokeLinecap="round"
              />
            );
          })}
        </g>,
      );
    case 'outOfFood':
      return (
        <div className="ww-pic-row">
          {svg(
            150,
            <g>
              <path
                d="M18 10 L82 10 C88 40 88 70 82 98 L18 98 C12 70 12 40 18 10Z"
                fill="#a8744a"
                stroke={INK}
                strokeWidth={OUT}
              />
              <path d="M14 30 L86 30 M12 76 L88 76" stroke="#5a5a64" strokeWidth={6} />
              <ellipse
                cx={50}
                cy={12}
                rx={32}
                ry={7}
                fill="#3a2a22"
                stroke={INK}
                strokeWidth={IN}
              />
            </g>,
          )}
        </div>
      );
  }
}

const coinPile = svg(
  110,
  <g>
    {[
      [36, 70],
      [64, 70],
      [50, 50],
    ].map(([x, y], i) => (
      <g key={i}>
        <ellipse cx={x} cy={y} rx={20} ry={20} fill="#f0c050" stroke={INK} strokeWidth={IN + 1} />
        <text
          x={x}
          y={(y ?? 0) + 7}
          textAnchor="middle"
          fontSize={20}
          fontFamily="var(--font-display)"
          fill="#8a5a10"
        >
          $
        </text>
      </g>
    ))}
  </g>,
);

export function MapIcon({ size = 44 }: { size?: number }) {
  return svg(
    size,
    <g>
      <path
        d="M10 22 L36 12 L64 22 L90 12 L90 78 L64 88 L36 78 L10 88Z"
        fill="#f1e2bc"
        stroke={INK}
        strokeWidth={OUT}
        strokeLinejoin="round"
      />
      <path d="M36 12 L36 78 M64 22 L64 88" stroke="#c8ab74" strokeWidth={3} />
      <path
        d="M18 66 C30 50 44 60 56 44 C64 34 74 40 82 28"
        fill="none"
        stroke="#8a4a2a"
        strokeWidth={4}
        strokeDasharray="6 5"
      />
    </g>,
  );
}

/** The family's mood from their energy. */
export function EnergyFace({ energy, size = 44 }: { energy: number; size?: number }) {
  const mouth =
    energy >= 60 ? 'M34 62 Q50 76 66 62' : energy >= 30 ? 'M36 66 L64 66' : 'M34 70 Q50 58 66 70';
  return svg(
    size,
    <g>
      <circle
        cx={50}
        cy={50}
        r={40}
        fill={energy >= 30 ? '#f4c86a' : '#e8a080'}
        stroke={INK}
        strokeWidth={OUT}
      />
      <circle cx={36} cy={42} r={5} fill={INK} />
      <circle cx={64} cy={42} r={5} fill={INK} />
      <path d={mouth} fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
    </g>,
  );
}
