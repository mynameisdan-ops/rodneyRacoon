import { memo, type ReactNode } from 'react';
import { shade, tint } from '../../../art/style';
import type { StopId } from '../content/stops';

/*
 * Each stop's own landmark, painted over the region's backdrop on its stop screen (1280×800,
 * soft shapes, no outlines, like the backdrops), ground at y ≈ 476. Shapes follow photos of the
 * real places: Chimney Rock's spire on a cone, Courthouse and Jail Rocks side by side, Scotts
 * Bluff's gap, Independence Rock's low granite dome, Willamette Falls' horseshoe. Rivers are drawn
 * by the river screen itself. The travel backdrop also draws these small on the horizon.
 */

const side = (d: string, fill: string) => <path d={d} fill={fill} />;

/** Horizontal bands of rock, clipped by eye to a shape's width at each height. */
const bands = (rows: [number, number, number][], color: string, w = 5) => (
  <g>
    {rows.map(([x0, x1, y], i) => (
      <path
        key={i}
        d={`M${x0} ${y} L${x1} ${y}`}
        stroke={color}
        strokeWidth={w}
        strokeLinecap="round"
        opacity={0.7}
      />
    ))}
  </g>
);

/** Rain-cut grooves running down a slope. */
const gullies = (list: [number, number, number, number][], color: string) => (
  <g>
    {list.map(([x, y, dx, dy], i) => (
      <path
        key={i}
        d={`M${x} ${y} q${dx * 0.3} ${dy * 0.5} ${dx} ${dy}`}
        stroke={color}
        strokeWidth={3}
        fill="none"
        strokeLinecap="round"
      />
    ))}
  </g>
);

/** A small covered wagon seen from the side, for scenery (w ≈ 60 at s = 1). */
const miniWagon = (x: number, y: number, s = 1, key?: string | number) => (
  <g key={key} transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={30} cy={2} rx={44} ry={4} fill="#000" opacity={0.15} />
    <path d="M0 -14 C0 -40 10 -46 22 -46 L40 -46 C52 -46 60 -40 60 -14Z" fill="#f6efdc" />
    <path d="M44 -46 C54 -44 60 -38 60 -14 L50 -14 C52 -30 50 -40 44 -46Z" fill="#ddd2b8" />
    <rect x={2} y={-16} width={56} height={10} fill="#8a5a34" />
    <circle cx={12} cy={-4} r={7} fill="none" stroke="#4a3428" strokeWidth={3} />
    <circle cx={48} cy={-4} r={6} fill="none" stroke="#4a3428" strokeWidth={3} />
    <path d="M60 -10 L80 -14" stroke="#6a4a30" strokeWidth={2} />
    <path d="M74 -24 C80 -26 90 -24 92 -18 L92 -6 L76 -6Z" fill="#8a5a3a" />
    <path d="M90 -22 L98 -18 L94 -14Z" fill="#7a4a2e" />
  </g>
);

/** A lodge (tipi): hide cover, smoke flaps, poles above, a painted band. */
const lodge = (x: number, y: number, s: number, paint: string, key: string | number) => (
  <g key={key} transform={`translate(${x} ${y}) scale(${s})`}>
    <path
      d="M-6 -104 L-14 -126 M6 -104 L14 -128 M0 -104 L2 -130"
      stroke="#6a4a30"
      strokeWidth={3}
    />
    <path d="M-48 0 L-6 -104 L6 -104 L48 0Z" fill="#eadcc0" />
    <path d="M6 -104 L48 0 L20 0 C18 -40 10 -80 2 -104Z" fill="#cdbb98" />
    <path d="M-34 -36 L34 -36 L38 -26 L-38 -26Z" fill={paint} opacity={0.85} />
    <path d="M-40 -18 L40 -18" stroke={paint} strokeWidth={3} strokeDasharray="6 6" opacity={0.8} />
    <path d="M-10 0 C-10 -20 10 -20 10 0Z" fill="#5a4030" />
    <path d="M-6 -104 L-16 -80 L-4 -84Z M6 -104 L16 -80 L4 -84Z" fill="#d8c8a6" />
  </g>
);

/** An adobe trading fort: walls, corner blockhouses, a gate. */
const fort = (
  wall: string,
  roof: string,
  flag: boolean,
  opts: { lodges?: boolean; river?: boolean },
) => (
  <g>
    {opts.river && (
      <path d="M0 472 C300 466 700 478 1280 468 L1280 486 C700 494 300 484 0 490Z" fill="#5b9ab8" />
    )}
    {/* the back wall and the roofs of buildings inside */}
    <rect x={660} y={340} width={420} height={30} fill={shade(wall, 0.12)} />
    {[700, 800, 920].map((x) => (
      <path key={x} d={`M${x} 350 L${x + 40} 330 L${x + 80} 350Z`} fill={shade(roof, 0.1)} />
    ))}
    <rect x={660} y={360} width={420} height={120} fill={wall} />
    <rect x={660} y={360} width={420} height={10} fill={tint(wall, 0.35)} />
    {/* adobe blocks and cracks */}
    {[384, 408, 432, 456].map((y, i) => (
      <path
        key={y}
        d={`M${662 + (i % 2) * 18} ${y} L1078 ${y}`}
        stroke={shade(wall, 0.12)}
        strokeWidth={2}
        strokeDasharray="34 6"
      />
    ))}
    <path
      d="M760 380 l8 18 l-6 12 M1000 420 l-6 14 l8 10"
      stroke={shade(wall, 0.3)}
      strokeWidth={2}
      fill="none"
    />
    <path d="M660 470 L1080 470 L1080 480 L660 480Z" fill={shade(wall, 0.25)} />
    {/* blockhouses */}
    <rect x={630} y={320} width={90} height={160} fill={wall} />
    <rect x={690} y={320} width={30} height={160} fill={shade(wall, 0.15)} />
    <path d="M620 322 L675 288 L730 322Z" fill={roof} />
    <path d="M675 288 L730 322 L690 322Z" fill={shade(roof, 0.2)} />
    <rect x={656} y={350} width={14} height={12} fill="#3a2a22" />
    <rect x={656} y={400} width={14} height={12} fill="#3a2a22" />
    <rect x={1030} y={330} width={80} height={150} fill={wall} />
    <rect x={1084} y={330} width={26} height={150} fill={shade(wall, 0.15)} />
    <path d="M1020 332 L1070 300 L1120 332Z" fill={roof} />
    <path d="M1070 300 L1120 332 L1084 332Z" fill={shade(roof, 0.2)} />
    <rect x={1052} y={360} width={14} height={12} fill="#3a2a22" />
    {/* the gate */}
    <path d="M834 480 L834 420 C834 400 916 400 916 420 L916 480Z" fill={shade(wall, 0.2)} />
    <path d="M842 480 L842 424 C842 410 908 410 908 424 L908 480Z" fill="#4a3428" />
    <path d="M875 412 L875 480" stroke="#2e2018" strokeWidth={3} />
    {[852, 864, 886, 898].map((x) => (
      <path key={x} d={`M${x} 420 L${x} 478`} stroke="#5a4232" strokeWidth={2} />
    ))}
    {[690, 760, 960, 1000].map((x) => (
      <rect key={x} x={x} y={392} width={22} height={18} fill="#4a3428" opacity={0.7} />
    ))}
    {flag && (
      <g>
        <rect x={872} y={250} width={5} height={110} fill="#4a3a30" />
        <path d="M877 252 L937 252 L937 288 L877 288Z" fill="#c8384a" />
        {[258, 270, 282].map((y) => (
          <rect key={y} x={877} y={y} width={60} height={5} fill="#fff" />
        ))}
        <rect x={877} y={252} width={26} height={18} fill="#2a4a8a" />
        {[0, 1, 2].map((i) => (
          <circle key={i} cx={883 + i * 7} cy={258 + (i % 2) * 6} r={1.4} fill="#fff" />
        ))}
      </g>
    )}
    {/* wagons camped outside */}
    {miniWagon(1130, 486, 0.9)}
    {miniWagon(560, 492, 0.8)}
    {/* Lakota lodges: families camped by Fort Laramie to trade */}
    {opts.lodges && (
      <>
        {lodge(330, 486, 1, '#b8483a', 'a')}
        {lodge(440, 480, 0.85, '#3a6a9a', 'b')}
        {lodge(240, 476, 0.7, '#d8a43a', 'c')}
        <path
          d="M380 478 q6 -20 0 -34 q-6 -14 4 -28"
          stroke="#ffffff"
          strokeWidth={5}
          fill="none"
          opacity={0.35}
          strokeLinecap="round"
        />
      </>
    )}
  </g>
);

const ART: Partial<Record<StopId, ReactNode>> = {
  independence: (
    <g>
      {/* the brick courthouse on the square */}
      <g>
        <rect x={110} y={300} width={300} height={180} fill="#b85a42" />
        <rect x={110} y={300} width={300} height={10} fill={tint('#b85a42', 0.3)} />
        <path d="M100 302 L260 250 L420 302Z" fill="#6a5a52" />
        <rect x={238} y={190} width={44} height={66} fill="#e6dcc6" />
        <path d="M232 192 L260 160 L288 192Z" fill="#6a5a52" />
        <circle cx={260} cy={220} r={12} fill="#fffaf0" />
        <path d="M260 220 L260 212 M260 220 L266 222" stroke="#3a2a22" strokeWidth={2} />
        {[140, 190, 300, 350].map((x) => (
          <g key={x}>
            <rect x={x} y={330} width={30} height={46} fill="#f4e6b4" />
            <path
              d={`M${x + 15} 330 L${x + 15} 376 M${x} 353 L${x + 30} 353`}
              stroke="#8a4a3a"
              strokeWidth={3}
            />
          </g>
        ))}
        <rect x={238} y={400} width={44} height={80} fill="#4a3428" />
        {[124, 166, 208, 312, 354, 396].map((x) => (
          <rect key={x} x={x} y={390} width={8} height={90} fill="#e6dcc6" />
        ))}
      </g>
      {/* outfitters' stores with false fronts and awnings */}
      {(
        [
          [560, 280, '#b86a4a', 'OUTFITTERS'],
          [780, 310, '#8a7a5a', 'FLOUR'],
          [960, 290, '#a85a5a', 'OXEN'],
          [1120, 320, '#7a8a9a', ''],
        ] as const
      ).map(([x, y, c, sign], i) => (
        <g key={i}>
          <rect x={x} y={y} width={190} height={480 - y} fill={c} />
          <rect x={x} y={y} width={190} height={12} fill="#ffffff" opacity={0.2} />
          <rect x={x + 150} y={y} width={40} height={480 - y} fill={shade(c, 0.12)} />
          {[0, 1, 2, 3, 4].map((k) => (
            <path
              key={k}
              d={`M${x} ${y + 30 + k * 30} L${x + 190} ${y + 30 + k * 30}`}
              stroke={shade(c, 0.15)}
              strokeWidth={2}
            />
          ))}
          <path
            d={`M${x - 8} 400 L${x + 198} 400 L${x + 190} 386 L${x} 386Z`}
            fill={i % 2 ? '#e8d8a8' : '#c8d8e8'}
          />
          {[0, 1, 2, 3, 4, 5].map((k) => (
            <path
              key={k}
              d={`M${x + k * 34} 386 L${x + k * 34 - 4} 400`}
              stroke={shade('#e8d8a8', 0.3)}
              strokeWidth={6}
            />
          ))}
          <path
            d={`M${x + 4} 400 L${x + 4} 480 M${x + 186} 400 L${x + 186} 480`}
            stroke="#5a4232"
            strokeWidth={5}
          />
          <rect x={x + 70} y={410} width={50} height={70} fill="#3a2a22" />
          <rect x={x + 20} y={y + 50} width={40} height={36} fill="#f4e6b4" opacity={0.85} />
          <rect x={x + 130} y={y + 50} width={40} height={36} fill="#f4e6b4" opacity={0.85} />
          {sign && (
            <>
              <rect x={x + 14} y={y + 10} width={162} height={30} rx={4} fill={shade(c, 0.35)} />
              <text
                x={x + 95}
                y={y + 33}
                textAnchor="middle"
                fontSize={20}
                fill="#fff6dc"
                fontFamily="var(--font-display)"
              >
                {sign}
              </text>
            </>
          )}
        </g>
      ))}
      {/* barrels and sacks on the boardwalk */}
      {[580, 610, 800, 1150].map((x, i) => (
        <g key={x}>
          <rect x={x} y={452} width={24} height={28} rx={4} fill={i % 2 ? '#a4723e' : '#e6d6b4'} />
          <path
            d={`M${x} 460 L${x + 24} 460 M${x} 472 L${x + 24} 472`}
            stroke="#4a3a30"
            strokeWidth={2}
          />
        </g>
      ))}
      {miniWagon(440, 492, 1.1)}
      <path d="M0 470 C200 462 400 470 520 466 L520 480 L0 480Z" fill="#6a8ab0" opacity={0.6} />
    </g>
  ),
  platte: (
    <g>
      {/* cottonwoods by the buildings */}
      {[560, 1100].map((x) => (
        <g key={x}>
          <rect x={x - 4} y={410} width={8} height={66} fill="#5a4630" />
          <ellipse cx={x} cy={400} rx={36} ry={30} fill="#6a9a4a" />
          <ellipse cx={x - 10} cy={388} rx={16} ry={10} fill="#8aba62" />
        </g>
      ))}
      {/* sod and adobe buildings */}
      {[620, 780, 940].map((x) => (
        <g key={x}>
          <rect x={x} y={400} width={130} height={76} fill="#9a8a62" />
          {[412, 426, 440, 454, 468].map((y, i) => (
            <path
              key={y}
              d={`M${x + (i % 2) * 10} ${y} L${x + 130} ${y}`}
              stroke="#7a6a48"
              strokeWidth={2}
              strokeDasharray="22 4"
            />
          ))}
          <path d={`M${x - 10} 402 L${x + 65} 368 L${x + 140} 402Z`} fill="#6a6a52" />
          <path d={`M${x - 10} 402 L${x + 65} 368 L${x + 70} 372 L${x} 402Z`} fill="#8a8a6a" />
          {[0, 1, 2].map((k) => (
            <path
              key={k}
              d={`M${x + 20 + k * 30} 386 l4 -6 l4 6`}
              stroke="#5a8a3a"
              strokeWidth={3}
              fill="none"
            />
          ))}
          <rect x={x + 50} y={430} width={26} height={46} fill="#3a2a22" />
          <rect x={x + 92} y={420} width={20} height={16} fill="#f4e6b4" opacity={0.8} />
        </g>
      ))}
      <rect x={862} y={290} width={4} height={110} fill="#4a3a30" />
      <path d="M866 292 L914 292 L914 320 L866 320Z" fill="#c8384a" />
      {[298, 308].map((y) => (
        <rect key={y} x={866} y={y} width={48} height={4} fill="#fff" />
      ))}
      <rect x={866} y={292} width={20} height={14} fill="#2a4a8a" />
      {miniWagon(400, 488, 0.9)}
      {miniWagon(480, 494, 0.9)}
    </g>
  ),
  courthouse: (
    <g>
      {/* Courthouse Rock */}
      <path
        d="M520 476 L570 380 L600 330 L660 320 L680 250 L860 246 L880 318 L950 330 L990 400 L1020 476Z"
        fill="#dccaa2"
      />
      {side('M860 246 L880 318 L950 330 L990 400 L1020 476 L900 476 L870 320Z', '#b8a47c')}
      {bands(
        [
          [690, 852, 262],
          [604, 944, 338],
          [580, 960, 370],
          [556, 990, 420],
        ],
        '#c0ae86',
        6,
      )}
      {bands([[690, 852, 250]], '#f0e4c4', 4)}
      {gullies(
        [
          [610, 340, -40, 130],
          [700, 330, -20, 140],
          [800, 330, 10, 140],
          [930, 340, 40, 130],
        ],
        '#b49e74',
      )}
      {/* Jail Rock, smaller, beside it */}
      <path d="M1050 476 L1066 390 L1084 360 L1130 356 L1150 396 L1170 476Z" fill="#d2c098" />
      {side('M1130 356 L1150 396 L1170 476 L1130 476 L1124 380Z', '#b4a07a')}
      {bands([[1070, 1154, 400]], '#c0ae86', 4)}
      {miniWagon(360, 496, 0.9)}
    </g>
  ),
  chimney: (
    <g>
      {/* the cone of clay and the sandstone spire on top */}
      <path
        d="M600 476 C680 430 750 396 796 364 L808 170 C810 158 840 158 842 170 L854 364 C900 396 970 430 1050 476Z"
        fill="#dcc9a0"
      />
      {side(
        'M842 170 L854 364 C900 396 970 430 1050 476 L900 476 C880 420 856 384 838 364 L834 172Z',
        '#b49e74',
      )}
      {bands(
        [
          [810, 840, 200],
          [808, 846, 240],
          [806, 848, 290],
          [804, 850, 330],
        ],
        '#c4ae84',
        4,
      )}
      <path d="M808 170 C810 158 840 158 842 170 L840 182 L810 182Z" fill="#c9b386" />
      {bands(
        [
          [770, 880, 384],
          [720, 940, 420],
          [660, 1000, 456],
        ],
        '#e8dcbc',
        5,
      )}
      {gullies(
        [
          [780, 380, -60, 92],
          [810, 372, -40, 104],
          [860, 376, 30, 100],
          [890, 390, 70, 86],
        ],
        '#bfa77c',
      )}
      {miniWagon(420, 496, 1)}
      {miniWagon(1110, 492, 0.8)}
    </g>
  ),
  scotts: (
    <g>
      {/* the bluff, with Mitchell Pass cut through it */}
      <path
        d="M380 476 L430 360 L470 320 L520 300 L700 290 L760 230 L960 226 L990 260 L1000 340 L1030 476Z"
        fill="#cbb58a"
      />
      {side('M960 226 L990 260 L1000 340 L1030 476 L960 476 L970 320Z', '#a8946c')}
      <path d="M1060 476 L1080 330 L1120 300 L1230 296 L1280 320 L1280 476Z" fill="#c0aa80" />
      {side('M1230 296 L1280 320 L1280 476 L1236 476Z', '#a08a64')}
      {bands(
        [
          [470, 990, 330],
          [440, 1000, 380],
          [416, 1012, 430],
          [1086, 1270, 350],
          [1076, 1276, 410],
        ],
        '#e6dab8',
        6,
      )}
      <path d="M760 230 L960 226 L956 246 L766 250Z" fill="#8a7a5a" />
      <path d="M1120 300 L1230 296 L1228 312 L1122 316Z" fill="#8a7a5a" />
      {gullies(
        [
          [520, 310, -30, 160],
          [620, 300, -10, 170],
          [780, 250, 0, 220],
          [880, 240, 20, 230],
        ],
        '#b09a70',
      )}
      {/* juniper on the slopes */}
      {[560, 640, 900, 1140].map((x, i) => (
        <ellipse key={x} cx={x} cy={360 + (i % 2) * 30} rx={10} ry={8} fill="#5a7a4a" />
      ))}
      {miniWagon(1036, 492, 0.8)}
    </g>
  ),
  laramie: fort('#e6dcc6', '#9a8a72', true, { lodges: true, river: true }),
  fortHall: fort('#efe6d4', '#7a6a52', false, { river: true }),
  fortBoise: fort('#d2bc98', '#7a6248', false, { river: true }),
  indRock: (
    <g>
      {/* the Sweetwater River in front */}
      <path d="M0 470 C300 460 700 476 1280 466 L1280 486 C700 494 300 482 0 490Z" fill="#5fa2c2" />
      <path d="M440 480 C460 380 590 324 780 320 C970 316 1130 356 1200 480Z" fill="#aaa4aa" />
      {side('M900 324 C1040 334 1150 376 1200 480 L990 480 C990 420 970 360 900 324Z', '#86808a')}
      {/* rounded granite cracks and light on the top */}
      <path
        d="M540 400 C620 370 700 360 780 362"
        stroke="#ccc6cc"
        strokeWidth={10}
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M620 350 C660 380 660 420 640 470 M880 340 C900 380 910 430 900 474 M760 330 C740 360 740 400 760 440"
        stroke="#7a747e"
        strokeWidth={3}
        fill="none"
      />
      {/* names painted on the rock */}
      {[
        [600, 430],
        [690, 410],
        [790, 440],
        [860, 400],
        [930, 432],
        [720, 452],
        [540, 450],
      ].map(([x, y], i) => (
        <path
          key={i}
          d={`M${x} ${y} q8 -10 16 0 q8 10 16 0 q8 -8 14 0`}
          stroke={['#ffffff', '#f4d86a', '#e88a7a'][i % 3]}
          strokeWidth={3}
          fill="none"
          opacity={0.8}
        />
      ))}
      {miniWagon(300, 500, 1)}
      {miniWagon(1150, 500, 0.9)}
    </g>
  ),
  southPass: (
    <g>
      {/* the Wind River peaks to the north, then the wide, gentle saddle */}
      <path
        d="M760 360 L860 250 L920 300 L990 230 L1080 320 L1160 270 L1280 340 L1280 476 L760 476Z"
        fill="#8a90b6"
      />
      <path
        d="M860 250 L880 276 L866 272 L852 284Z M990 230 L1010 256 L994 252 L980 262Z"
        fill="#f6f6fa"
      />
      <path
        d="M300 476 C500 400 600 410 720 430 C840 410 980 380 1280 360 L1280 476Z"
        fill="#9aa07a"
      />
      <path d="M0 476 L0 300 C160 340 300 420 420 476Z" fill="#8a9070" />
      {/* the wagon road winding over the top */}
      <path
        d="M200 476 C400 440 600 430 720 432 C860 428 1000 410 1280 400"
        stroke="#c8bc96"
        strokeWidth={10}
        fill="none"
      />
      <path
        d="M200 476 C400 440 600 430 720 432 C860 428 1000 410 1280 400"
        stroke="#a89c78"
        strokeWidth={2}
        fill="none"
        strokeDasharray="10 8"
      />
      {miniWagon(640, 440, 0.6)}
      {miniWagon(900, 428, 0.5)}
      {/* a pile of stones */}
      <path d="M560 460 L572 440 L586 438 L598 460Z" fill="#9a948e" />
      <path d="M572 440 L586 438 L592 448 L576 450Z" fill="#bab4ae" />
    </g>
  ),
  blue: (
    <g>
      {Array.from({ length: 16 }, (_, i) => {
        const x = 440 + i * 56;
        const h = 170 + ((i * 47) % 90);
        const c = i % 2 ? '#2a5a40' : '#346a4a';
        return (
          <g key={i}>
            <rect x={x - 4} y={470} width={8} height={10} fill="#4a3428" />
            {[0, 0.3, 0.55].map((t, k) => (
              <g key={k}>
                <path
                  d={`M${x - h * 0.3 * (1 - t)} ${476 - h * t} L${x} ${476 - h * (t + 0.45)} L${x + h * 0.3 * (1 - t)} ${476 - h * t}Z`}
                  fill={c}
                />
                <path
                  d={`M${x} ${476 - h * (t + 0.45)} L${x + h * 0.3 * (1 - t)} ${476 - h * t} L${x + 4} ${476 - h * t - 4}Z`}
                  fill={shade(c, 0.25)}
                />
              </g>
            ))}
          </g>
        );
      })}
      {/* the steep road down through the trees */}
      <path d="M380 476 C460 440 520 430 600 450" stroke="#a08a64" strokeWidth={8} fill="none" />
      {miniWagon(420, 470, 0.7)}
    </g>
  ),
  dalles: (
    <g>
      <path d="M0 476 L0 340 L140 330 L180 380 L320 372 L360 476Z" fill="#5a5060" />
      <path d="M940 476 L980 330 L1120 320 L1160 360 L1280 350 L1280 476Z" fill="#5a5060" />
      {/* basalt columns */}
      {[20, 60, 100, 200, 260, 1000, 1040, 1080, 1180, 1230].map((x) => (
        <path key={x} d={`M${x} 360 L${x} 470`} stroke="#463e4e" strokeWidth={4} />
      ))}
      <path
        d="M0 340 L140 330 L180 380 L320 372 L320 380 L180 388 L140 340 L0 350Z"
        fill="#7a7084"
      />
      <path d="M0 480 C400 470 900 486 1280 476 L1280 520 C900 530 400 516 0 524Z" fill="#4a8ab0" />
      <path
        d="M420 492 q20 -10 40 0 q20 10 40 0 M520 504 q16 -8 32 0 M760 500 q20 -10 40 0 q20 10 40 0 M640 488 q14 -6 28 0"
        stroke="#fff"
        strokeWidth={4}
        fill="none"
        opacity={0.8}
      />
      {/* dugout canoes pulled up on the shore */}
      {[380, 860].map((x) => (
        <g key={x}>
          <path
            d={`M${x} 474 C${x + 20} 486 ${x + 100} 486 ${x + 120} 474 L${x + 110} 470 L${x + 10} 470Z`}
            fill="#7a4a2e"
          />
          <path d={`M${x + 10} 470 L${x + 110} 470`} stroke="#a46a40" strokeWidth={3} />
        </g>
      ))}
      {/* Mount Hood far to the south-west */}
      <path d="M520 360 L600 250 L680 360Z" fill="#a4aecb" />
      <path d="M580 278 L600 250 L622 282 L608 276 L598 288Z" fill="#fafafe" />
    </g>
  ),
  oregonCity: (
    <g>
      {/* Willamette Falls: a horseshoe of white water over dark rock */}
      <path d="M460 476 L470 360 L740 356 L750 476Z" fill="#5a5a68" />
      <path d="M484 372 C540 360 660 360 726 372 L736 470 L476 470Z" fill="#cfe8f4" />
      {[500, 540, 580, 620, 660, 700].map((x) => (
        <path
          key={x}
          d={`M${x} 372 L${x + 2} 466`}
          stroke="#ffffff"
          strokeWidth={8}
          opacity={0.7}
        />
      ))}
      <path d="M470 470 C540 456 680 456 750 470 L750 486 L470 486Z" fill="#ffffff" opacity={0.8} />
      <path d="M484 372 C540 360 660 360 726 372" stroke="#3a6a8a" strokeWidth={6} fill="none" />
      {/* the town: houses, a mill, a church steeple */}
      {[780, 900, 1030].map((x, i) => (
        <g key={x}>
          <rect
            x={x}
            y={390 - i * 6}
            width={100}
            height={86 + i * 6}
            fill={['#b86a4a', '#9a8a6a', '#8a6a5a'][i]}
          />
          <rect
            x={x + 70}
            y={390 - i * 6}
            width={30}
            height={86 + i * 6}
            fill={shade(['#b86a4a', '#9a8a6a', '#8a6a5a'][i]!, 0.15)}
          />
          <path
            d={`M${x - 10} ${392 - i * 6} L${x + 50} ${350 - i * 6} L${x + 110} ${392 - i * 6}Z`}
            fill="#5a4a42"
          />
          <rect x={x + 38} y={436} width={24} height={40} fill="#3a2a22" />
          <rect x={x + 12} y={410} width={18} height={16} fill="#f4e6b4" />
          <rect x={x + 70} y={340 - i * 6} width={10} height={24} fill="#6a5a52" />
        </g>
      ))}
      <g>
        <rect x={1160} y={330} width={70} height={146} fill="#f2ece0" />
        <path d="M1150 332 L1195 296 L1240 332Z" fill="#5a4a42" />
        <rect x={1184} y={250} width={22} height={50} fill="#f2ece0" />
        <path d="M1180 252 L1195 214 L1210 252Z" fill="#5a4a42" />
        <rect x={1184} y={420} width={22} height={56} fill="#3a2a22" />
      </g>
      {miniWagon(300, 496, 1)}
    </g>
  ),
};

/** A stop's landmark drawing (1280×800 units, ground at y ≈ 476), or null for a river. */
export const landmarkArt = (id: StopId): ReactNode => ART[id] ?? null;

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
