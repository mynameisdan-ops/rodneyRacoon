import { useId } from 'react';
import { ink, shade, tint } from '../../style';
import { type Item, OUT, IN, STAR } from './kit';

/** His default cape: hanging from the shoulders behind everything. */
const CAPE_PATH = 'M42.5 52 Q54 47 58 53 Q52 95 50 125 Q38 129 24.5 122 Q30.5 82 42.5 52 Z';
/** Shop capes are longer and fuller, with a scalloped hem, so they show from the side. */
const GRAND_CAPE_PATH =
  'M42.5 51 Q54 46 58.5 53 Q53 96 52 135 Q46.5 131 41 137 Q35 132 29 137 Q23 131.5 17 134 Q13 133 9 128 Q24 84 42.5 51 Z';

export function Cape({ color, item }: { color: string; item?: Item<'cape'> }) {
  const clip = useId();
  if (!item) {
    return (
      <>
        <path d={CAPE_PATH} fill={color} {...ink(OUT)} />
        <path
          d="M34.5 78 Q32.5 107 24.5 122 Q34.5 123 40.5 126 Q38.5 92 34.5 78 Z"
          fill={shade(color, 0.35)}
        />
        <path
          d="M48 60 Q46 95 45 121"
          fill="none"
          stroke={tint(color, 0.3)}
          strokeWidth={1.6}
          strokeLinecap="round"
        />
      </>
    );
  }
  const { color: c, accent: a } = item;
  return (
    <>
      <path d={GRAND_CAPE_PATH} fill={c} />
      <g clipPath={`url(#${clip})`}>
        <defs>
          <clipPath id={clip}>
            <path d={GRAND_CAPE_PATH} />
          </clipPath>
        </defs>
        <path d="M33 72 Q25 104 9 128 Q14 134 18 134 Q30 104 37 74 Z" fill={shade(c, 0.35)} />
        <path
          d="M48 60 Q46 98 46.5 131"
          fill="none"
          stroke={tint(c, 0.3)}
          strokeWidth={1.8}
          strokeLinecap="round"
        />
        {item.art === 'plain' ? (
          // A royal cape: a gold hem with white spots (ermine).
          <>
            <path
              d="M6 126 Q13 133 17 134 Q23 131.5 29 137 Q35 132 41 137 Q46.5 131 52 135 L52 127 Q46 124 41 129 Q35 124 29 129 Q23 124 16 126 Q11 125 8 120 Z"
              fill={a}
            />
            <g fill="#fff8e8">
              <circle cx={18} cy={129} r={1.5} />
              <circle cx={30} cy={132} r={1.5} />
              <circle cx={42} cy={132} r={1.5} />
            </g>
          </>
        ) : (
          <CapePattern art={item.art} accent={a} />
        )}
      </g>
      <path d={GRAND_CAPE_PATH} fill="none" {...ink(OUT)} />
    </>
  );
}

function CapePattern({
  art,
  accent,
}: {
  art: Exclude<Item<'cape'>['art'], 'plain'>;
  accent: string;
}) {
  switch (art) {
    case 'leaves':
      return (
        <g fill={accent} {...ink(IN)}>
          <path d="M14 134 Q13 122 21 118 Q23 128 14 134 Z" />
          <path d="M27 136 Q26 124 34 120 Q36 130 27 136 Z" />
          <path d="M40 134 Q39 122 47 118 Q49 128 40 134 Z" />
          <path d="M29 106 Q28 96 35 92 Q37 101 29 106 Z" />
          <path d="M42 98 Q41 89 47 85 Q49 93 42 98 Z" />
          <path d="M40 76 Q40 67 46 63 Q48 71 40 76 Z" />
        </g>
      );
    case 'stars':
      return (
        <g fill={accent}>
          <path d={STAR} transform="translate(45 70) scale(0.9)" />
          <path d={STAR} transform="translate(37 95) scale(1.2)" />
          <path d={STAR} transform="translate(24 120) scale(1)" />
          <path d={STAR} transform="translate(44 118) scale(0.75)" />
          <circle cx={37} cy={80} r={1} />
          <circle cx={47} cy={98} r={1} />
          <circle cx={30} cy={108} r={1} />
          <circle cx={36} cy={128} r={1} />
        </g>
      );
    case 'flames':
      return (
        <>
          <path
            d="M6 140 Q14 120 19 112 Q21 122 26 116 Q28 102 33 94 Q36 106 40 104 Q43 112 42 118 Q47 112 50 104 L56 140 Z"
            fill={accent}
          />
          <path
            d="M14 140 Q20 128 22 122 Q24 130 28 124 Q31 114 34 108 Q36 118 40 120 L48 140 Z"
            fill="#ffe36b"
          />
        </>
      );
    case 'waves':
      return (
        <g fill="none" stroke={accent} strokeWidth={2.8} strokeLinecap="round">
          <path d="M8 124 Q13 119 18 124 T28 124 T38 124 T48 124 T58 124" />
          <path d="M18 104 Q23 99 28 104 T38 104 T48 104 T58 104" />
          <path d="M28 84 Q33 79 38 84 T48 84 T58 84" />
          <path d="M36 66 Q41 61 46 66 T56 66" />
        </g>
      );
    case 'dots':
      return (
        <g fill={accent} {...ink(IN)}>
          {[
            [46, 64, 3],
            [38, 82, 4],
            [50, 92, 3],
            [30, 100, 3.6],
            [44, 110, 4.4],
            [22, 120, 3.4],
            [36, 126, 3],
            [50, 126, 2.6],
          ].map(([x, y, r]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r={r} />
          ))}
        </g>
      );
    case 'checks':
      return (
        <g fill={accent}>
          {Array.from({ length: 12 }, (_, row) =>
            Array.from({ length: 7 }, (_, col) =>
              (row + col) % 2 === 0 ? (
                <rect key={`${row}-${col}`} x={6 + col * 8} y={44 + row * 8} width={8} height={8} />
              ) : null,
            ),
          )}
        </g>
      );
    case 'zigzag':
      return (
        <g fill="none" stroke={accent} strokeWidth={3.4} strokeLinejoin="round">
          <path d="M4 128 L11 120 L18 128 L25 120 L32 128 L39 120 L46 128 L53 120 L60 128" />
          <path d="M14 104 L21 96 L28 104 L35 96 L42 104 L49 96 L56 104" />
          <path d="M24 80 L31 72 L38 80 L45 72 L52 80 L59 72" />
          <path d="M38 58 L44 52 L50 58 L56 52" />
        </g>
      );
    case 'hearts':
      return (
        <g fill={accent} {...ink(IN)}>
          {[
            [45, 68, 0.7],
            [36, 92, 0.95],
            [48, 106, 0.7],
            [24, 120, 0.85],
            [42, 126, 0.8],
          ].map(([x, y, k]) => (
            <path
              key={`${x}-${y}`}
              d="M0 5 C-7 0 -6 -5 -3 -5 C-1.4 -5 0 -4 0 -2.6 C0 -4 1.4 -5 3 -5 C6 -5 7 0 0 5 Z"
              transform={`translate(${x} ${y}) scale(${k})`}
            />
          ))}
        </g>
      );
    case 'bolts':
      return (
        <g fill={accent} {...ink(IN)}>
          {[
            [45, 62, 0.8],
            [34, 88, 1.1],
            [22, 116, 1],
            [44, 112, 0.8],
          ].map(([x, y, k]) => (
            <path
              key={`${x}-${y}`}
              d="M2 -10 L-5 1 L0 1 L-3 10 L6 -2 L1 -2 L4 -10 Z"
              transform={`translate(${x} ${y}) scale(${k})`}
            />
          ))}
        </g>
      );
    case 'rainbow':
      return (
        <>
          {['#e63946', '#ff8a3d', '#ffd84a', '#3fae6a', '#2f6fd6', '#7a5cff'].map((col, i) => (
            <path
              key={col}
              d={`M${62 - i * 8} 40 Q${50 - i * 8} 90 ${36 - i * 8} 145 L${28 - i * 8} 145 Q${42 - i * 8} 90 ${54 - i * 8} 40 Z`}
              fill={col}
            />
          ))}
          <g fill={accent}>
            <path d={STAR} transform="translate(40 76) scale(0.8)" />
            <path d={STAR} transform="translate(28 108) scale(0.7)" />
          </g>
        </>
      );
  }
}
