import { memo, type ReactNode } from 'react';
import { INK } from '../../../art/style';

/*
 * Country flags, drawn on a 30×20 field (every flag is shown at 3:2 so they line up; Nepal keeps
 * its own shape). Emblems are simplified to a few shapes, like a kid's sticker: the colors,
 * stripes and main symbol match the real flag. Descriptions are in `content/flags.ts`.
 */

const W = 30;
const H = 20;

function h(colors: string[], weights?: number[]): ReactNode {
  const ws = weights ?? colors.map(() => 1);
  const total = ws.reduce((a, b) => a + b, 0);
  let y = 0;
  return colors.map((c, i) => {
    const hh = (ws[i]! / total) * H;
    const r = <rect key={`h${i}`} x={0} y={y} width={W} height={hh + 0.05} fill={c} />;
    y += hh;
    return r;
  });
}

function v(colors: string[], weights?: number[]): ReactNode {
  const ws = weights ?? colors.map(() => 1);
  const total = ws.reduce((a, b) => a + b, 0);
  let x = 0;
  return colors.map((c, i) => {
    const ww = (ws[i]! / total) * W;
    const r = <rect key={`v${i}`} x={x} y={0} width={ww + 0.05} height={H} fill={c} />;
    x += ww;
    return r;
  });
}

function starPath(cx: number, cy: number, r: number, points = 5, inner = 0.4): string {
  let d = '';
  for (let i = 0; i < points * 2; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / points;
    const rr = i % 2 === 0 ? r : r * inner;
    d += `${i ? 'L' : 'M'}${(cx + rr * Math.cos(a)).toFixed(2)} ${(cy + rr * Math.sin(a)).toFixed(2)}`;
  }
  return d + 'Z';
}

const star = (cx: number, cy: number, r: number, fill: string, key?: string, points = 5) => (
  <path key={key} d={starPath(cx, cy, r, points)} fill={fill} />
);

/** The Union Jack in a w×h box at the origin. */
function unionJack(w: number, h: number): ReactNode {
  return (
    <g>
      <rect width={w} height={h} fill="#012169" />
      <path d={`M0 0L${w} ${h}M${w} 0L0 ${h}`} stroke="#fff" strokeWidth={h * 0.2} />
      <path d={`M0 0L${w} ${h}M${w} 0L0 ${h}`} stroke="#C8102E" strokeWidth={h * 0.07} />
      <path d={`M${w / 2} 0V${h}M0 ${h / 2}H${w}`} stroke="#fff" strokeWidth={h * 0.33} />
      <path d={`M${w / 2} 0V${h}M0 ${h / 2}H${w}`} stroke="#C8102E" strokeWidth={h * 0.2} />
    </g>
  );
}

function nordic(field: string, outer: string, inner: string | null): ReactNode {
  return (
    <g>
      <rect width={W} height={H} fill={field} />
      <path d={`M11 0V${H}M0 10H${W}`} stroke={outer} strokeWidth={inner ? 5 : 3.2} />
      {inner && <path d={`M11 0V${H}M0 10H${W}`} stroke={inner} strokeWidth={2.6} />}
    </g>
  );
}

const DRAW: Record<string, () => ReactNode> = {
  EG: () => (
    <>
      {h(['#CE1126', '#FFFFFF', '#000000'])}
      <path d="M15 8.2l-1.6 1.2.6 2.5h2l.6-2.5z" fill="#C09300" />
      <circle cx={15} cy={7.9} r={0.8} fill="#C09300" />
    </>
  ),
  KE: () => (
    <>
      {h(['#000000', '#FFFFFF', '#BB0000', '#FFFFFF', '#006600'], [6, 1, 6, 1, 6])}
      <path d="M10 3L20 17M20 3L10 17" stroke="#FFFFFF" strokeWidth={0.7} />
      <ellipse cx={15} cy={10} rx={3} ry={6} fill="#BB0000" stroke="#000" strokeWidth={0.6} />
      <path d="M15 4.5V15.5" stroke="#FFFFFF" strokeWidth={0.5} />
      <ellipse cx={15} cy={10} rx={0.8} ry={1.6} fill="#FFFFFF" />
    </>
  ),
  ZA: () => (
    <>
      {h(['#E03C31', '#001489'])}
      <path d="M0 0L12 10L0 20Z" fill="#FFB81C" />
      <path d="M0 2.5L9 10L0 17.5Z" fill="#000" />
      <path d="M0 0L12 10H30M0 20L12 10" stroke="#FFFFFF" strokeWidth={6.6} fill="none" />
      <path d="M0 0L12 10H30M0 20L12 10" stroke="#007749" strokeWidth={4} fill="none" />
      <path d="M0 3.4L7.8 10L0 16.6Z" fill="#000" />
    </>
  ),
  MA: () => (
    <>
      <rect width={W} height={H} fill="#C1272D" />
      <path d={starPath(15, 10.4, 5, 5, 0.38)} fill="none" stroke="#006233" strokeWidth={0.9} />
    </>
  ),
  ET: () => (
    <>
      {h(['#078930', '#FCDD09', '#DA121A'])}
      <circle cx={15} cy={10} r={4.6} fill="#0F47AF" />
      {star(15, 10.3, 3.4, '#FCDD09')}
    </>
  ),
  ZM: () => (
    <>
      <rect width={W} height={H} fill="#198A00" />
      <rect x={19.5} y={7} width={3.5} height={13} fill="#DE2010" />
      <rect x={23} y={7} width={3.5} height={13} fill="#000" />
      <rect x={26.5} y={7} width={3.5} height={13} fill="#EF7D00" />
      <path d="M21.5 4.2q3-2.4 3.5 0q.5-2.4 3.5 0q-2 .4-3.5 2.2q-1.5-1.8-3.5-2.2z" fill="#EF7D00" />
    </>
  ),
  MG: () => (
    <>
      <rect width={W} height={10} fill="#FC3D32" />
      <rect y={10} width={W} height={10} fill="#007E3A" />
      <rect width={10} height={H} fill="#FFFFFF" />
    </>
  ),
  GH: () => (
    <>
      {h(['#CE1126', '#FCD116', '#006B3F'])}
      {star(15, 10.3, 3.3, '#000')}
    </>
  ),
  TZ: () => (
    <>
      <path d="M0 0H30L0 20Z" fill="#1EB53A" />
      <path d="M30 0V20H0Z" fill="#00A3DD" />
      <path d="M0 20L30 0" stroke="#FCD116" strokeWidth={7} />
      <path d="M0 20L30 0" stroke="#000" strokeWidth={4.6} />
    </>
  ),
  ML: () => v(['#14B53A', '#FCD116', '#CE1126']),
  JP: () => (
    <>
      <rect width={W} height={H} fill="#FFFFFF" />
      <circle cx={15} cy={10} r={6} fill="#BC002D" />
    </>
  ),
  CN: () => (
    <>
      <rect width={W} height={H} fill="#EE1C25" />
      {star(5, 5, 3, '#FFFF00')}
      {star(10, 2, 1, '#FFFF00', 'a')}
      {star(12, 4, 1, '#FFFF00', 'b')}
      {star(12, 7, 1, '#FFFF00', 'c')}
      {star(10, 9, 1, '#FFFF00', 'd')}
    </>
  ),
  IN: () => (
    <>
      {h(['#FF9933', '#FFFFFF', '#138808'])}
      <circle cx={15} cy={10} r={2.6} fill="none" stroke="#000080" strokeWidth={0.5} />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i * Math.PI) / 12;
        return (
          <path
            key={i}
            d={`M${15 - 2.6 * Math.cos(a)} ${10 - 2.6 * Math.sin(a)}L${15 + 2.6 * Math.cos(a)} ${10 + 2.6 * Math.sin(a)}`}
            stroke="#000080"
            strokeWidth={0.22}
          />
        );
      })}
    </>
  ),
  TH: () => h(['#A51931', '#F4F5F8', '#2D2A4A', '#F4F5F8', '#A51931'], [1, 1, 2, 1, 1]),
  KR: () => (
    <>
      <rect width={W} height={H} fill="#FFFFFF" />
      <circle cx={15} cy={10} r={5} fill="#0047A0" />
      <path d="M10 10a5 5 0 0 1 10 0a2.5 2.5 0 0 1-5 0a2.5 2.5 0 0 0-5 0z" fill="#CD2E3A" />
      {[
        [5.5, 4.5, 34],
        [24.5, 4.5, -34],
        [5.5, 15.5, -34],
        [24.5, 15.5, 34],
      ].map(([x, y, r], i) => (
        <g key={i} transform={`rotate(${r} ${x} ${y})`}>
          <rect x={x! - 2.2} y={y! - 2} width={4.4} height={0.9} fill="#000" />
          <rect x={x! - 2.2} y={y! - 0.45} width={4.4} height={0.9} fill="#000" />
          <rect x={x! - 2.2} y={y! + 1.1} width={4.4} height={0.9} fill="#000" />
        </g>
      ))}
    </>
  ),
  NP: () => (
    <>
      <path d="M9 1L23 10.5H12.5L23 19.5H9Z" fill="#DC143C" stroke="#003893" strokeWidth={1.2} />
      <path d="M11 6.5a2.6 2.6 0 0 0 5 0a2.5 1.6 0 0 1-5 0z" fill="#fff" />
      {star(13.5, 15, 2, '#fff', undefined, 12)}
    </>
  ),
  VN: () => (
    <>
      <rect width={W} height={H} fill="#DA251D" />
      {star(15, 10.5, 6, '#FFFF00')}
    </>
  ),
  JO: () => (
    <>
      {h(['#000000', '#FFFFFF', '#007A3D'])}
      <path d="M0 0L14 10L0 20Z" fill="#CE1126" />
      {star(4.6, 10, 1.6, '#FFFFFF', undefined, 7)}
    </>
  ),
  SG: () => (
    <>
      {h(['#EF3340', '#FFFFFF'])}
      <circle cx={6} cy={5} r={3.2} fill="#fff" />
      <circle cx={7.3} cy={5} r={3.1} fill="#EF3340" />
      {[
        [10, 2.5],
        [12, 4],
        [11.3, 6.5],
        [8.7, 6.5],
        [8, 4],
      ].map(([x, y], i) => star(x!, y!, 0.75, '#fff', String(i)))}
    </>
  ),
  ID: () => h(['#CE1126', '#FFFFFF']),
  MN: () => (
    <>
      {v(['#C4272F', '#015197', '#C4272F'])}
      <circle cx={5} cy={4} r={1} fill="#F9CF02" />
      <path d="M3.4 5.8h3.2M3.4 15h3.2" stroke="#F9CF02" strokeWidth={0.8} />
      <rect x={3.4} y={7} width={0.9} height={7} fill="#F9CF02" />
      <rect x={5.7} y={7} width={0.9} height={7} fill="#F9CF02" />
      <circle cx={5} cy={10.5} r={0.9} fill="#F9CF02" />
    </>
  ),
  KH: () => (
    <>
      {h(['#032EA1', '#E00025', '#032EA1'], [1, 2, 1])}
      <path
        d="M8.5 14h13v-1h-1v-3h-1.5v-2h-1v-2.5h-.8v2.5h-1.5v-3.5h-.9l-.3-1.5-.3 1.5h-.9v3.5h-1.5v-2.5h-.8v2.5h-1v2h-1.5v3h-1z"
        fill="#fff"
      />
    </>
  ),
  FR: () => v(['#0055A4', '#FFFFFF', '#EF4135']),
  GB: () => unionJack(W, H),
  IT: () => v(['#009246', '#FFFFFF', '#CE2B37']),
  GR: () => (
    <>
      {h(Array.from({ length: 9 }, (_, i) => (i % 2 ? '#FFFFFF' : '#0D5EAF')))}
      <rect width={11.1} height={11.1} fill="#0D5EAF" />
      <path d="M5.55 0V11.1M0 5.55H11.1" stroke="#fff" strokeWidth={2.2} />
    </>
  ),
  NL: () => h(['#AE1C28', '#FFFFFF', '#21468B']),
  TR: () => (
    <>
      <rect width={W} height={H} fill="#E30A17" />
      <circle cx={11} cy={10} r={5} fill="#fff" />
      <circle cx={12.3} cy={10} r={4} fill="#E30A17" />
      <g transform="rotate(-18 17.6 10)">{star(17.6, 10, 2.2, '#fff')}</g>
    </>
  ),
  ES: () => (
    <>
      {h(['#AA151B', '#F1BF00', '#AA151B'], [1, 2, 1])}
      <rect
        x={7}
        y={7.2}
        width={3.4}
        height={4.4}
        rx={1.2}
        fill="#AA151B"
        stroke="#C8A800"
        strokeWidth={0.4}
      />
      <rect x={6.6} y={6.2} width={4.2} height={1} fill="#C8A800" />
    </>
  ),
  DE: () => h(['#000000', '#DD0000', '#FFCE00']),
  CZ: () => (
    <>
      {h(['#FFFFFF', '#D7141A'])}
      <path d="M0 0L15 10L0 20Z" fill="#11457E" />
    </>
  ),
  NO: () => nordic('#BA0C2F', '#FFFFFF', '#00205B'),
  IS: () => nordic('#02529C', '#FFFFFF', '#DC1E35'),
  US: () => (
    <>
      {h(Array.from({ length: 13 }, (_, i) => (i % 2 ? '#FFFFFF' : '#B22234')))}
      <rect width={12} height={10.77} fill="#3C3B6E" />
      {Array.from({ length: 5 }, (_, r) =>
        Array.from({ length: 6 }, (_, c) => (
          <circle key={`${r}-${c}`} cx={1.1 + c * 1.95} cy={1.1 + r * 2.15} r={0.42} fill="#fff" />
        )),
      )}
      {Array.from({ length: 4 }, (_, r) =>
        Array.from({ length: 5 }, (_, c) => (
          <circle
            key={`b${r}-${c}`}
            cx={2.07 + c * 1.95}
            cy={2.17 + r * 2.15}
            r={0.42}
            fill="#fff"
          />
        )),
      )}
    </>
  ),
  CA: () => (
    <>
      {v(['#D52B1E', '#FFFFFF', '#D52B1E'], [1, 2, 1])}
      <path
        d="M15 3.4l1 2 1.3-.6-.5 3.1 1.8-1.9.4 1 2-.4-.7 2.2.8.4-3 2.4.3 1.1-2.9-.4.1 3h-1.2l.1-3-2.9.4.3-1.1-3-2.4.8-.4-.7-2.2 2 .4.4-1 1.8 1.9-.5-3.1 1.3.6z"
        fill="#D52B1E"
      />
    </>
  ),
  MX: () => (
    <>
      {v(['#006847', '#FFFFFF', '#CE1126'])}
      <path d="M13 13.2h4" stroke="#2f7d32" strokeWidth={0.8} />
      <path d="M14.2 12.8v-2.6h1.6v2.6" fill="#3f8f3a" />
      <path d="M13.6 10.2q.4-3 2.4-3.4q1.4.4.9 1.6l-.9.2q.4 1.6-1 1.6z" fill="#7a4a1e" />
    </>
  ),
  PA: () => (
    <>
      <rect width={W} height={H} fill="#fff" />
      <rect x={15} width={15} height={10} fill="#DA121A" />
      <rect y={10} width={15} height={10} fill="#072357" />
      {star(7.5, 5, 2.4, '#072357')}
      {star(22.5, 15, 2.4, '#DA121A')}
    </>
  ),
  CU: () => (
    <>
      {h(['#002A8F', '#FFFFFF', '#002A8F', '#FFFFFF', '#002A8F'])}
      <path d="M0 0L13 10L0 20Z" fill="#CB1515" />
      {star(4.6, 10.2, 2.4, '#fff')}
    </>
  ),
  JM: () => (
    <>
      <path d="M0 0H30L15 10Z M0 20H30L15 10Z" fill="#009B3A" />
      <path d="M0 0V20L15 10Z M30 0V20L15 10Z" fill="#000" />
      <path d="M0 0L30 20M30 0L0 20" stroke="#FED100" strokeWidth={3} />
    </>
  ),
  CR: () => h(['#002B7F', '#FFFFFF', '#CE1126', '#FFFFFF', '#002B7F'], [1, 1, 2, 1, 1]),
  BR: () => (
    <>
      <rect width={W} height={H} fill="#009C3B" />
      <path d="M15 2L28 10L15 18L2 10Z" fill="#FFDF00" />
      <circle cx={15} cy={10} r={4.4} fill="#002776" />
      <path d="M10.8 9.2q4.2-1.4 8.4.8" stroke="#fff" strokeWidth={0.8} fill="none" />
    </>
  ),
  PE: () => v(['#D91023', '#FFFFFF', '#D91023']),
  AR: () => (
    <>
      {h(['#74ACDF', '#FFFFFF', '#74ACDF'])}
      {star(15, 10, 2.6, '#F6B40E', undefined, 16)}
      <circle cx={15} cy={10} r={1.3} fill="#F6B40E" stroke="#85340A" strokeWidth={0.2} />
    </>
  ),
  EC: () => (
    <>
      {h(['#FFD100', '#0072CE', '#EF3340'], [2, 1, 1])}
      <ellipse
        cx={15}
        cy={10}
        rx={2.2}
        ry={2.8}
        fill="#6CACE4"
        stroke="#C8A800"
        strokeWidth={0.4}
      />
      <path d="M12 7q3-2 6 0" stroke="#5a3a1a" strokeWidth={0.7} fill="none" />
    </>
  ),
  CL: () => (
    <>
      {h(['#FFFFFF', '#D52B1E'])}
      <rect width={10} height={10} fill="#0039A6" />
      {star(5, 5.3, 2.6, '#fff')}
    </>
  ),
  BO: () => h(['#D52B1E', '#F9E300', '#007934']),
  CO: () => h(['#FCD116', '#003893', '#CE1126'], [2, 1, 1]),
  AU: () => (
    <>
      <rect width={W} height={H} fill="#012169" />
      {unionJack(15, 10)}
      {star(7.5, 15, 2.2, '#fff', 'f', 7)}
      {star(22.5, 16.5, 1.1, '#fff', 'a', 7)}
      {star(19, 9, 1.1, '#fff', 'b', 7)}
      {star(22.5, 4, 1.1, '#fff', 'c', 7)}
      {star(26, 8, 1.1, '#fff', 'd', 7)}
      {star(24.3, 11, 0.6, '#fff', 'e', 5)}
    </>
  ),
  NZ: () => (
    <>
      <rect width={W} height={H} fill="#012169" />
      {unionJack(15, 10)}
      {[
        [22.5, 16.5, 1.4],
        [19, 9, 1.2],
        [22.5, 4, 1.2],
        [26, 8, 1.1],
      ].map(([x, y, r], i) => (
        <g key={i}>
          {star(x!, y!, r! + 0.4, '#fff')}
          {star(x!, y!, r!, '#C8102E')}
        </g>
      ))}
    </>
  ),
  FJ: () => (
    <>
      <rect width={W} height={H} fill="#68BFE5" />
      {unionJack(15, 10)}
      <path d="M19 6h6v6q0 4-3 5.5q-3-1.5-3-5.5z" fill="#fff" stroke="#CE1126" strokeWidth={0.5} />
      <path d="M19 6h6v2.2h-6z" fill="#CE1126" />
      <path d="M22 8.2V17M19 12h6" stroke="#CE1126" strokeWidth={0.6} />
    </>
  ),
  PG: () => (
    <>
      <path d="M0 0H30V20Z" fill="#CE1126" />
      <path d="M0 0V20H30Z" fill="#000" />
      {[
        [7, 9],
        [5, 13],
        [7, 17],
        [9.5, 14],
        [8, 13.5],
      ].map(([x, y], i) => star(x!, y!, i === 4 ? 0.5 : 0.9, '#fff', String(i)))}
      <path
        d="M18 4q4-1 6 1.5q2 .5 3-1q-.2 2.4-3 2.6q-1 2-3 3.5q.6-2-1-3.5q-1.6-.2-2-3.1z"
        fill="#FCD116"
      />
    </>
  ),
};

export const FLAG_CODES = Object.keys(DRAW);

/** A flag at `width` design units wide (3:2). Unknown codes draw a plain white flag. */
export const Flag = memo(function Flag({ code, width }: { code: string; width: number }) {
  const draw = DRAW[code];
  const nepal = code === 'NP';
  return (
    <svg width={width} height={(width * 2) / 3} viewBox="0 0 30 20" aria-hidden className="mm-flag">
      {draw ? draw() : <rect width={W} height={H} fill="#fff" />}
      {!nepal && <rect width={W} height={H} fill="none" stroke={INK} strokeWidth={0.6} />}
    </svg>
  );
});
