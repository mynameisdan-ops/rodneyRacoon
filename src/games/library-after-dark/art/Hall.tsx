import { memo, type ReactNode } from 'react';
import { createRng } from '../../../game/rng';
import { INK } from '../../../art/style';
import { FLOOR, ROOMS } from './rooms';

const SPINES = [
  '#7a3a4a',
  '#3a5a7a',
  '#5a7a4a',
  '#8a6a3a',
  '#5a4a7a',
  '#7a5a5a',
  '#2f6a6a',
  '#8a4a2a',
];

/**
 * The library at night, painted: one 1280×800 room per screen, side by side. Tall bookcases,
 * arched windows with the moon, hanging lamps with pools of light, and a prop or two for each
 * room. The floor line is y = 640.
 */

function Bookcase({ x, seed }: { x: number; seed: number }) {
  const rng = createRng(seed);
  const shelves: ReactNode[] = [];
  for (let s = 0; s < 5; s++) {
    const y = 200 + s * 86;
    let bx = x + 16;
    while (bx < x + 244) {
      const w = rng.int(12, 24);
      if (bx + w > x + 244) break;
      const h = rng.int(52, 74);
      const lean = rng.next() < 0.08;
      shelves.push(
        <rect
          key={`${s}-${bx}`}
          x={bx}
          y={y + 80 - h}
          width={w}
          height={h}
          rx={2}
          fill={rng.pick(SPINES)}
          transform={lean ? `rotate(-8 ${bx} ${y + 80})` : undefined}
        />,
      );
      if (rng.next() < 0.3)
        shelves.push(
          <rect
            key={`b${s}-${bx}`}
            x={bx + 2}
            y={y + 90 - h}
            width={w - 4}
            height={4}
            fill="#e8d8a8"
            opacity={0.35}
          />,
        );
      bx += w + (rng.next() < 0.12 ? rng.int(10, 30) : 1);
    }
  }
  return (
    <g>
      <rect x={x} y={150} width={260} height={FLOOR - 150} fill="#3e2a22" />
      <rect x={x + 10} y={170} width={240} height={FLOOR - 180} fill="#1e1420" />
      {shelves}
      {[0, 1, 2, 3, 4, 5].map((s) => (
        <rect key={s} x={x + 6} y={194 + s * 86 - 14} width={248} height={10} fill="#5a3e2e" />
      ))}
      <rect x={x - 8} y={140} width={276} height={22} fill="#4e3428" />
      <rect x={x} y={150} width={260} height={4} fill="#7a5a40" opacity={0.6} />
    </g>
  );
}

function Window({ x, moon, id }: { x: number; moon: boolean; id: string }) {
  const w = 220;
  const arch = `M${x} 520 L${x} 230 A${w / 2} ${w / 2} 0 0 1 ${x + w} 230 L${x + w} 520Z`;
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0c1030" />
          <stop offset="1" stopColor="#2a3470" />
        </linearGradient>
      </defs>
      <path
        d={`M${x - 14} 530 L${x - 14} 220 A${w / 2 + 14} ${w / 2 + 14} 0 0 1 ${x + w + 14} 220 L${x + w + 14} 530Z`}
        fill="#4e3428"
      />
      <path d={arch} fill={`url(#${id}-sky)`} />
      {moon && (
        <>
          <circle cx={x + 150} cy={220} r={70} fill="#fff4c0" opacity={0.12} />
          <circle cx={x + 150} cy={220} r={36} fill="#fff4c8" />
          <circle cx={x + 162} cy={210} r={8} fill="#e8dca0" />
          <circle cx={x + 140} cy={232} r={5} fill="#e8dca0" />
        </>
      )}
      {[
        [x + 40, 300],
        [x + 90, 400],
        [x + 180, 340],
        [x + 60, 200],
        [x + 120, 470],
      ].map(([sx, sy]) => (
        <circle key={`${sx}-${sy}`} cx={sx} cy={sy} r={2.5} fill="#fff" opacity={0.8} />
      ))}
      <path
        d={`M${x + w / 2} 120 L${x + w / 2} 520 M${x} 330 L${x + w} 330`}
        stroke="#4e3428"
        strokeWidth={10}
      />
      <rect x={x - 24} y={520} width={w + 48} height={16} fill="#5a3e2e" />
      {/* Moonlight on the floor. */}
      <path
        d={`M${x} 536 L${x + w} 536 L${x + w + 120} 800 L${x - 60} 800Z`}
        fill="#b8c8ff"
        opacity={0.07}
      />
    </g>
  );
}

function Lamp({ x, id }: { x: number; id: string }) {
  return (
    <g>
      <defs>
        <radialGradient id={`${id}-pool`}>
          <stop offset="0" stopColor="#ffd890" stopOpacity={0.45} />
          <stop offset="1" stopColor="#ffd890" stopOpacity={0} />
        </radialGradient>
        <linearGradient id={`${id}-beam`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe0a0" stopOpacity={0.28} />
          <stop offset="1" stopColor="#ffe0a0" stopOpacity={0} />
        </linearGradient>
      </defs>
      <path d={`M${x} 0 L${x} 90`} stroke="#1a1220" strokeWidth={3} />
      <path
        d={`M${x - 40} 120 L${x - 300} ${FLOOR + 40} L${x + 300} ${FLOOR + 40} L${x + 40} 120Z`}
        fill={`url(#${id}-beam)`}
      />
      <ellipse cx={x} cy={FLOOR + 50} rx={300} ry={70} fill={`url(#${id}-pool)`} />
      <path
        d={`M${x - 44} 124 L${x - 26} 88 L${x + 26} 88 L${x + 44} 124Z`}
        fill="#2e6a4a"
        stroke={INK}
        strokeWidth={3}
      />
      <ellipse cx={x} cy={124} rx={44} ry={7} fill="#ffe8a8" />
    </g>
  );
}

/** Each room's own props, standing on the floor. */
function RoomProps({ r, accent }: { r: number; accent: string }) {
  switch (r) {
    case 0:
      return (
        <g>
          {/* The front desk, with a bell and a green lamp. */}
          <rect
            x={620}
            y={500}
            width={330}
            height={140}
            rx={8}
            fill="#6a4630"
            stroke={INK}
            strokeWidth={4}
          />
          <rect
            x={606}
            y={488}
            width={358}
            height={20}
            rx={6}
            fill="#8a5e40"
            stroke={INK}
            strokeWidth={4}
          />
          <path d="M640 530 L930 530 M640 600 L930 600" stroke="#4e3220" strokeWidth={4} />
          <path
            d="M700 488 L700 440 M680 440 L720 440 L712 420 L688 420Z"
            stroke={INK}
            strokeWidth={3}
            fill="#2e8a5a"
          />
          <path
            d="M860 488 C860 466 896 466 896 488Z"
            fill="#e6b84a"
            stroke={INK}
            strokeWidth={3}
          />
          <rect
            x={760}
            y={472}
            width={60}
            height={16}
            fill="#c84a3a"
            stroke={INK}
            strokeWidth={2}
          />
          <rect
            x={766}
            y={460}
            width={50}
            height={12}
            fill="#3a6aa8"
            stroke={INK}
            strokeWidth={2}
          />
          {/* Book return cart. */}
          <rect
            x={40 + 280}
            y={560}
            width={120}
            height={60}
            fill="#5a3e2e"
            stroke={INK}
            strokeWidth={3}
          />
          <circle cx={340} cy={628} r={10} fill="#2a2a32" />
          <circle cx={420} cy={628} r={10} fill="#2a2a32" />
        </g>
      );
    case 1:
      return (
        <g>
          <ellipse cx={720} cy={700} rx={280} ry={50} fill={accent} opacity={0.35} />
          <ellipse cx={720} cy={700} rx={200} ry={34} fill="#f4d890" opacity={0.25} />
          <path
            d="M760 640 C740 580 820 560 850 600 C880 640 860 660 800 660Z"
            fill="#d86a4a"
            stroke={INK}
            strokeWidth={3}
          />
          <path
            d="M600 650 C590 600 650 590 670 620 C690 650 670 664 630 664Z"
            fill="#4a8ad0"
            stroke={INK}
            strokeWidth={3}
          />
          {/* A big reading chair. */}
          <path
            d="M330 640 L330 540 C330 500 400 500 400 540 L400 640Z"
            fill="#8a3a5a"
            stroke={INK}
            strokeWidth={3}
          />
        </g>
      );
    case 2:
      return (
        <g>
          {/* A globe on a stand and a map on the wall. */}
          <rect
            x={360}
            y={230}
            width={130}
            height={170}
            fill="#e8d8a8"
            stroke={INK}
            strokeWidth={3}
          />
          <path
            d="M380 260 C400 250 420 280 440 270 C460 262 470 290 470 300 L430 330 C410 320 390 340 380 300Z"
            fill="#7ab070"
          />
          <path d="M400 350 C420 340 450 360 460 380 L400 385Z" fill="#7ab070" />
          <path d="M860 640 L860 590 M830 640 L890 640" stroke={INK} strokeWidth={6} />
          <circle cx={860} cy={540} r={50} fill="#4a8ad0" stroke={INK} strokeWidth={4} />
          <path
            d="M830 520 C850 510 870 530 880 520 C890 540 870 560 850 556 C840 550 830 540 830 520Z"
            fill="#7ab070"
          />
          <path d="M806 540 A54 54 0 0 0 914 540" fill="none" stroke="#c89a5a" strokeWidth={5} />
        </g>
      );
    case 3:
      return (
        <g>
          {/* A telescope at the window and a dinosaur skull model. */}
          <path d="M470 640 L500 540 L530 640 M500 540 L500 640" stroke={INK} strokeWidth={5} />
          <rect
            x={470}
            y={490}
            width={110}
            height={30}
            rx={8}
            fill="#c8a050"
            stroke={INK}
            strokeWidth={3}
            transform="rotate(-24 500 520)"
          />
          <rect
            x={250}
            y={580}
            width={150}
            height={60}
            fill="#5a3e2e"
            stroke={INK}
            strokeWidth={3}
          />
          <path
            d="M270 580 C270 540 320 530 350 548 C370 556 384 570 380 580Z"
            fill="#efe4cc"
            stroke={INK}
            strokeWidth={3}
          />
          <circle cx={316} cy={556} r={6} fill={INK} />
        </g>
      );
    default:
      return (
        <g>
          {/* An armchair, a little table with a candle-shaped lamp, a framed poem. */}
          <path
            d="M700 640 L700 520 C700 480 800 480 800 520 L800 640Z"
            fill="#5a6ab0"
            stroke={INK}
            strokeWidth={3}
          />
          <rect
            x={680}
            y={570}
            width={140}
            height={40}
            rx={10}
            fill="#6a7ac0"
            stroke={INK}
            strokeWidth={3}
          />
          <rect
            x={360}
            y={610}
            width={70}
            height={30}
            fill="#5a3e2e"
            stroke={INK}
            strokeWidth={3}
          />
          <rect
            x={380}
            y={570}
            width={30}
            height={40}
            fill="#f4ecd8"
            stroke={INK}
            strokeWidth={2}
          />
          <circle cx={395} cy={560} r={12} fill="#ffe08a" opacity={0.7} />
          <rect
            x={1080}
            y={250}
            width={130}
            height={170}
            fill="#f4ecd8"
            stroke="#8a6a3a"
            strokeWidth={10}
          />
          {[290, 320, 350, 380].map((y) => (
            <path
              key={y}
              d={`M1105 ${y} L1185 ${y}`}
              stroke="#8a7a6a"
              strokeWidth={4}
              strokeLinecap="round"
            />
          ))}
        </g>
      );
  }
}

function RoomArt({ r, sign = true }: { r: number; sign?: boolean }) {
  const room = ROOMS[r]!;
  const id = `lad-r${r}`;
  return (
    <svg
      className="lad-room"
      viewBox="0 0 1280 800"
      width={1280}
      height={800}
      style={{ left: r * 1280 }}
      aria-hidden
    >
      <defs>
        <linearGradient id={`${id}-wall`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#141030" />
          <stop offset="0.75" stopColor="#2a2450" />
          <stop offset="1" stopColor="#332a58" />
        </linearGradient>
        <linearGradient id={`${id}-floor`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5e3c2a" />
          <stop offset="1" stopColor="#2e1c14" />
        </linearGradient>
      </defs>
      <rect width={1280} height={FLOOR} fill={`url(#${id}-wall)`} />
      {/* Wallpaper stripes. */}
      {Array.from({ length: 16 }, (_, i) => (
        <rect key={i} x={i * 80 + 30} y={0} width={20} height={FLOOR} fill="#fff" opacity={0.025} />
      ))}
      {room.windows.map((x, i) => (
        <Window key={x} x={x} moon={i === 0 && r % 2 === 0} id={`${id}-w${i}`} />
      ))}
      {room.cases.map((x, i) => (
        <Bookcase key={x} x={x} seed={r * 10 + i + 3} />
      ))}
      <rect y={560} width={1280} height={80} fill="#2e1e26" opacity={0.85} />
      <rect y={556} width={1280} height={8} fill="#4e3428" />
      <rect y={FLOOR} width={1280} height={800 - FLOOR} fill={`url(#${id}-floor)`} />
      {Array.from({ length: 6 }, (_, i) => (
        <path
          key={i}
          d={`M0 ${FLOOR + 12 + i * i * 6} L1280 ${FLOOR + 12 + i * i * 6}`}
          stroke="#241410"
          strokeWidth={2}
          opacity={0.6}
        />
      ))}
      <RoomProps r={r} accent={room.accent} />
      <Lamp x={r % 2 ? 300 : 860} id={`${id}-l`} />
      {/* The room's sign. */}
      {sign && (
        <g transform="translate(640 128)">
          <rect
            x={-150}
            y={-30}
            width={300}
            height={60}
            rx={14}
            fill="#3a2a22"
            stroke={room.accent}
            strokeWidth={4}
          />
          <text
            x={0}
            y={12}
            textAnchor="middle"
            fontSize={32}
            fill="#f4e4c0"
            fontFamily="var(--font-display)"
          >
            {room.name}
          </text>
        </g>
      )}
      {/* The doorway to the next room. */}
      {r < ROOMS.length - 1 && (
        <rect x={1264} y={300} width={16} height={FLOOR - 300} fill="#0c0a1a" opacity={0.6} />
      )}
    </svg>
  );
}

export const Room = memo(RoomArt);

/** A glowing book on its reading stand, at (0, FLOOR). */
export function BookStand({ read, near }: { read: boolean; near: boolean }) {
  return (
    <svg
      viewBox="-90 -200 180 210"
      width={180}
      height={210}
      className="lad-book"
      aria-hidden
      style={{ overflow: 'visible' }}
    >
      {!read && (
        <circle
          cx={0}
          cy={-128}
          r={near ? 86 : 70}
          fill="#ffe27a"
          opacity={near ? 0.3 : 0.18}
          className="lad-book__glow"
        />
      )}
      <path
        d="M-30 0 L-14 -96 L14 -96 L30 0Z"
        fill="#6a4630"
        stroke={INK}
        strokeWidth={4}
        strokeLinejoin="round"
      />
      <path
        d="M-50 -100 L50 -100 L44 -118 L-44 -118Z"
        fill="#8a5e40"
        stroke={INK}
        strokeWidth={4}
        strokeLinejoin="round"
      />
      <g transform="translate(0 -120)">
        <g className={read ? undefined : 'lad-book__float'}>
          <path
            d="M0 -6 C-20 -18 -44 -16 -56 -10 L-56 10 C-44 4 -20 2 0 14Z"
            fill={read ? '#a89a88' : '#fff6d8'}
            stroke={INK}
            strokeWidth={3}
            strokeLinejoin="round"
          />
          <path
            d="M0 -6 C20 -18 44 -16 56 -10 L56 10 C44 4 20 2 0 14Z"
            fill={read ? '#a89a88' : '#fff6d8'}
            stroke={INK}
            strokeWidth={3}
            strokeLinejoin="round"
          />
          {!read && (
            <>
              <path
                d="M-46 -6 L-12 -2 M-46 2 L-12 6 M12 -2 L46 -6 M12 6 L46 2"
                stroke="#c8a860"
                strokeWidth={2}
              />
              <path
                d="M-6 -40 L0 -54 L6 -40 L20 -36 L6 -32 L0 -18 L-6 -32 L-20 -36Z"
                fill="#fff4b0"
                className="lad-book__spark"
              />
            </>
          )}
          {read && (
            <path
              d="M-10 -2 L-2 6 L14 -12"
              stroke="#3a8a4a"
              strokeWidth={5}
              fill="none"
              strokeLinecap="round"
            />
          )}
        </g>
      </g>
    </svg>
  );
}

/** A yarn ball a toy rolled, centered at (0, 0), radius 22. */
export function YarnBall({ color = '#e06a8a' }: { color?: string }) {
  return (
    <svg viewBox="-26 -26 52 52" width={52} height={52} className="lad-yarn" aria-hidden>
      <circle r={22} fill={color} stroke={INK} strokeWidth={3} />
      <path
        d="M-18 -8 C-4 -16 10 -14 18 -4 M-20 6 C-6 -2 10 0 20 10 M-8 -20 C-14 -4 -12 10 -2 20"
        stroke="#fff"
        strokeWidth={2}
        fill="none"
        opacity={0.6}
      />
    </svg>
  );
}
