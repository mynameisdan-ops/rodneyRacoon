import { memo, type ReactNode } from 'react';
import type { StopId } from '../content/stops';

/*
 * Each stop's own landmark, painted over the region's backdrop on its stop screen (1280×800,
 * soft shapes, no outlines, like the backdrops). Rivers are drawn by the river screen itself.
 */

const shadowSide = (d: string, fill: string) => <path d={d} fill={fill} />;

const fort = (wall: string, roof: string, flag: boolean, camp: boolean) => (
  <g>
    <rect x={660} y={360} width={420} height={120} fill={wall} />
    <rect x={660} y={360} width={420} height={14} fill="#ffffff" opacity={0.25} />
    <rect x={630} y={320} width={90} height={160} fill={wall} />
    <path d="M622 322 L675 290 L728 322Z" fill={roof} />
    <rect x={1030} y={330} width={80} height={150} fill={wall} />
    <path d="M1022 332 L1070 300 L1118 332Z" fill={roof} />
    <rect x={840} y={410} width={70} height={70} fill="#4a3428" />
    {[680, 750, 960, 1000].map((x) => (
      <rect key={x} x={x} y={392} width={22} height={18} fill="#4a3428" opacity={0.7} />
    ))}
    {flag && (
      <g>
        <rect x={872} y={250} width={5} height={110} fill="#4a3a30" />
        <rect x={877} y={252} width={60} height={36} fill="#c8384a" />
        <rect x={877} y={252} width={26} height={18} fill="#2a4a8a" />
        <rect x={877} y={276} width={60} height={4} fill="#fff" />
      </g>
    )}
    {/* Lakota lodges: families camped by Fort Laramie to trade */}
    {camp &&
      [300, 400].map((x) => (
        <g key={x}>
          <path d={`M${x} 480 L${x + 40} 380 L${x + 80} 480Z`} fill="#e6d6b4" />
          <path d={`M${x + 40} 380 L${x + 80} 480 L${x + 56} 480Z`} fill="#c8b48e" />
          <path
            d={`M${x + 32} 392 L${x + 40} 372 L${x + 48} 392`}
            stroke="#6a4a30"
            strokeWidth={3}
            fill="none"
          />
        </g>
      ))}
  </g>
);

const ART: Partial<Record<StopId, ReactNode>> = {
  independence: (
    <g>
      {[
        [560, 280, '#b86a4a', 'GENERAL STORE'],
        [780, 310, '#8a7a5a', ''],
        [960, 290, '#a85a5a', ''],
        [1120, 320, '#7a8a9a', ''],
      ].map(([x, y, c, sign], i) => (
        <g key={i}>
          <rect
            x={x as number}
            y={y as number}
            width={190}
            height={480 - (y as number)}
            fill={c as string}
          />
          <rect
            x={x as number}
            y={y as number}
            width={190}
            height={12}
            fill="#ffffff"
            opacity={0.2}
          />
          <rect x={(x as number) + 70} y={410} width={50} height={70} fill="#3a2a22" />
          <rect
            x={(x as number) + 20}
            y={(y as number) + 50}
            width={40}
            height={36}
            fill="#f4e6b4"
            opacity={0.85}
          />
          <rect
            x={(x as number) + 130}
            y={(y as number) + 50}
            width={40}
            height={36}
            fill="#f4e6b4"
            opacity={0.85}
          />
          {sign && (
            <text
              x={(x as number) + 95}
              y={(y as number) + 32}
              textAnchor="middle"
              fontSize={20}
              fill="#fff6dc"
              fontFamily="var(--font-display)"
            >
              {sign}
            </text>
          )}
        </g>
      ))}
      <path d="M0 470 C200 462 400 470 520 466 L520 480 L0 480Z" fill="#6a8ab0" />
    </g>
  ),
  platte: (
    <g>
      {[620, 780, 940].map((x) => (
        <g key={x}>
          <rect x={x} y={400} width={130} height={70} fill="#9a8a62" />
          <path d={`M${x - 10} 402 L${x + 65} 370 L${x + 140} 402Z`} fill="#6a6a52" />
          <rect x={x + 50} y={430} width={26} height={40} fill="#3a2a22" />
        </g>
      ))}
      <rect x={862} y={300} width={4} height={100} fill="#4a3a30" />
      <rect x={866} y={302} width={44} height={26} fill="#c8384a" />
      <rect x={866} y={302} width={20} height={14} fill="#2a4a8a" />
    </g>
  ),
  courthouse: (
    <g>
      <path
        d="M560 470 L600 330 L660 320 L680 250 L860 246 L880 318 L950 330 L1000 470Z"
        fill="#d8c8a2"
      />
      {shadowSide('M860 246 L880 318 L950 330 L1000 470 L900 470 L870 320Z', '#b8a47c')}
      <path d="M1040 470 L1060 360 L1100 356 L1120 470Z" fill="#cdbb94" />
      <path d="M600 330 L960 330" stroke="#c0ae86" strokeWidth={6} />
    </g>
  ),
  chimney: (
    <g>
      <path
        d="M640 470 C700 420 760 390 800 360 L812 160 L838 160 L850 360 C890 390 950 420 1010 470Z"
        fill="#d6c49a"
      />
      {shadowSide(
        'M838 160 L850 360 C890 390 950 420 1010 470 L880 470 C860 420 846 380 836 360Z',
        '#b49e74',
      )}
      <path d="M812 160 L838 160 L836 172 L814 172Z" fill="#c9b386" />
    </g>
  ),
  scotts: (
    <g>
      <path
        d="M420 470 L470 330 L520 300 L700 290 L760 230 L980 226 L1040 300 L1140 320 L1220 470Z"
        fill="#cbb58a"
      />
      {shadowSide('M980 226 L1040 300 L1140 320 L1220 470 L1060 470 L1000 300Z', '#a8946c')}
      <path d="M470 330 L1140 330" stroke="#e6dab8" strokeWidth={8} opacity={0.6} />
      <path d="M760 230 L980 226 L976 244 L766 248Z" fill="#8a7a5a" />
    </g>
  ),
  laramie: fort('#e6dcc6', '#9a8a72', true, true),
  fortHall: fort('#d8c4a0', '#7a6a52', false, false),
  fortBoise: fort('#d2bc98', '#7a6248', false, false),
  indRock: (
    <g>
      <path d="M460 480 C480 380 600 330 780 326 C960 322 1120 360 1180 480Z" fill="#a8a2a8" />
      {shadowSide(
        'M900 330 C1040 340 1140 380 1180 480 L980 480 C980 420 960 360 900 330Z',
        '#86808a',
      )}
      <path
        d="M560 400 C620 380 700 372 760 374"
        stroke="#c6c0c6"
        strokeWidth={8}
        strokeLinecap="round"
        fill="none"
      />
      {/* names painted on the rock */}
      {[
        [620, 430],
        [700, 410],
        [790, 440],
        [860, 400],
        [930, 432],
      ].map(([x, y], i) => (
        <path
          key={i}
          d={`M${x} ${y} q8 -10 16 0 q8 10 16 0 q8 -8 14 0`}
          stroke="#ffffff"
          strokeWidth={3}
          fill="none"
          opacity={0.7}
        />
      ))}
    </g>
  ),
  southPass: (
    <g>
      <path
        d="M300 470 C500 400 600 410 720 430 C840 410 980 380 1280 330 L1280 470Z"
        fill="#9aa07a"
      />
      <path d="M0 470 L0 300 C160 340 300 420 420 470Z" fill="#8a9070" />
      <rect x={760} y={378} width={10} height={60} fill="#7a6a5a" />
      <path d="M770 380 L840 392 L770 404Z" fill="#e8d8a8" />
    </g>
  ),
  blue: (
    <g>
      {Array.from({ length: 12 }, (_, i) => {
        const x = 520 + i * 64;
        const h = 170 + ((i * 47) % 70);
        return (
          <path
            key={i}
            d={`M${x - h * 0.3} 480 L${x} ${480 - h} L${x + h * 0.3} 480Z`}
            fill={i % 2 ? '#2a5a40' : '#346a4a'}
          />
        );
      })}
    </g>
  ),
  dalles: (
    <g>
      <path d="M0 470 L0 340 L140 330 L180 380 L320 372 L360 470Z" fill="#5a5060" />
      <path d="M940 470 L980 330 L1120 320 L1160 360 L1280 350 L1280 470Z" fill="#5a5060" />
      <path d="M0 480 C400 470 900 486 1280 476 L1280 520 C900 530 400 516 0 524Z" fill="#4a8ab0" />
      <path
        d="M520 492 q20 -10 40 0 q20 10 40 0 M760 500 q20 -10 40 0"
        stroke="#fff"
        strokeWidth={4}
        fill="none"
        opacity={0.7}
      />
    </g>
  ),
  oregonCity: (
    <g>
      <path d="M520 360 L700 360 L700 470 L520 470Z" fill="#6a6a78" />
      <path d="M540 370 L680 370 L690 470 L530 470Z" fill="#cfe8f4" />
      {[560, 600, 640].map((x) => (
        <path key={x} d={`M${x} 372 L${x} 466`} stroke="#ffffff" strokeWidth={6} opacity={0.6} />
      ))}
      {[780, 900, 1030].map((x, i) => (
        <g key={x}>
          <rect
            x={x}
            y={390 - i * 6}
            width={100}
            height={80 + i * 6}
            fill={['#b86a4a', '#9a8a6a', '#8a6a5a'][i]}
          />
          <path
            d={`M${x - 10} ${392 - i * 6} L${x + 50} ${350 - i * 6} L${x + 110} ${392 - i * 6}Z`}
            fill="#5a4a42"
          />
          <rect x={x + 38} y={430} width={24} height={40} fill="#3a2a22" />
        </g>
      ))}
    </g>
  ),
};

function LandmarkArt({ id }: { id: StopId }) {
  const art = ART[id];
  if (!art) return null;
  return (
    <svg className="ww-layer ww-landmark" viewBox="0 0 1280 800" aria-hidden>
      {art}
    </svg>
  );
}

export const Landmark = memo(LandmarkArt);
