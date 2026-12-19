import { ink, shade, tint } from '../../style';
import { type Item, OUT, IN, STAR } from './kit';

/*
 * Shoes and boots replace his own boots, drawn in a shin's frame (the knee at y 0, the sole at
 * `shin`, the toe pointing right), so they swing with each leg. The far leg's pair is darker.
 */

export function Boot({ item, shin, far }: { item: Item<'boots'>; shin: number; far: boolean }) {
  const k = far ? 0.28 : 0;
  const c = shade(item.color, k);
  const a = shade(item.accent, k);
  const y = shin;
  const top = shin - 20;
  switch (item.art) {
    case 'sneakers':
    case 'light-up':
      return (
        <g className="gear-boot">
          <path
            d={`M-6 ${top + 3} H6 V${y - 8} Q14 ${y - 8.4} 16.4 ${y - 3} V${y} H-6 Z`}
            fill={c}
            {...ink(OUT)}
          />
          <path d={`M-6 ${top + 6} V${y - 3} H-1.4 V${top + 6} Z`} fill={shade(c, 0.22)} />
          <path
            d={`M-6.6 ${y - 4} H16.8 V${y + 0.8} H-6.6 Z`}
            fill={item.art === 'light-up' ? '#fffaf0' : a}
            {...ink(IN + 0.3)}
          />
          {item.art === 'light-up' ? (
            <g className="gear-lights" fill={a}>
              <circle cx={-2} cy={y - 1.6} r={1.6} />
              <circle cx={5} cy={y - 1.6} r={1.6} />
              <circle cx={12} cy={y - 1.6} r={1.6} />
            </g>
          ) : (
            <path d={STAR} transform={`translate(1 ${y - 10}) scale(0.7)`} fill={a} />
          )}
          <path
            d={`M3 ${top + 6} L8 ${top + 8} M3 ${top + 10} L9 ${top + 12}`}
            stroke={item.art === 'light-up' ? a : '#fffaf0'}
            strokeWidth={1.3}
            strokeLinecap="round"
          />
          <path
            d={`M-6.8 ${top + 1.4} H6.8 V${top + 5} H-6.8 Z`}
            fill={tint(c, 0.2)}
            {...ink(IN)}
          />
        </g>
      );
    case 'rain':
      return (
        <g className="gear-boot">
          <path
            d={`M-6.4 ${top - 3} H6.4 V${y - 8} Q14 ${y - 8.6} 15.6 ${y - 3.4} V${y} H-6.4 Z`}
            fill={c}
            {...ink(OUT)}
          />
          <path d={`M-6.4 ${top} V${y - 2} H-2 V${top} Z`} fill={shade(c, 0.25)} />
          <path
            d={`M3 ${top} V${y - 10}`}
            stroke={tint(c, 0.6)}
            strokeWidth={1.8}
            strokeLinecap="round"
          />
          <path d={`M-7.2 ${top - 4} H7.2 V${top + 0.6} H-7.2 Z`} fill={a} {...ink(IN + 0.2)} />
          <path d={`M-6.4 ${y - 1.6} H15.4`} stroke={shade(c, 0.45)} strokeWidth={2.2} />
        </g>
      );
    case 'cowboy-boots':
      return (
        <g className="gear-boot">
          <path
            d={`M-6.2 ${top - 3} Q0 ${top - 1} 6.2 ${top - 3} V${y - 8} Q14 ${y - 8} 19 ${y - 2.6} L18 ${y} H-1 V${y + 1.6} H-6.2 Z`}
            fill={c}
            {...ink(OUT)}
          />
          <path d={`M-6.2 ${top} V${y} H-2 V${top} Z`} fill={shade(c, 0.3)} />
          <path
            d={`M-4 ${top + 2} Q0 ${top + 8} -1 ${top + 14} M3 ${top + 2} Q6 ${top + 8} 4 ${top + 14}`}
            fill="none"
            stroke={tint(c, 0.35)}
            strokeWidth={1.2}
          />
          <path d={STAR} transform={`translate(1 ${y - 9}) scale(0.6)`} fill={a} />
          <path d={`M-6.2 ${y - 1.4} H18.2`} stroke={shade(c, 0.5)} strokeWidth={1.8} />
        </g>
      );
    case 'snow':
      return (
        <g className="gear-boot">
          <path
            d={`M-7 ${top} H7 V${y - 9} Q15 ${y - 10} 17 ${y - 4} V${y} H-7 Z`}
            fill={c}
            {...ink(OUT)}
          />
          <path d={`M-7 ${top + 2} V${y - 3} H-2.4 V${top + 2} Z`} fill={shade(c, 0.25)} />
          <path
            d={`M-7.6 ${y - 3.4} H17.6 V${y + 1} H-7.6 Z`}
            fill={shade(c, 0.55)}
            {...ink(IN + 0.3)}
          />
          <path
            d={`M3 ${y - 7.6} L6 ${y - 9.6} M7 ${y - 6.6} L10 ${y - 8.6}`}
            stroke={a}
            strokeWidth={1.2}
            strokeLinecap="round"
          />
          {/* The fluffy cuff. */}
          <path
            d={`M-8.4 ${top + 3} Q-9.6 ${top - 2} -5 ${top - 2.6} Q-2 ${top - 5.4} 1.4 ${top - 3} Q5 ${top - 5.4} 8 ${top - 2} Q10.4 ${top + 1} 8 ${top + 4} Q2 ${top + 6} -8.4 ${top + 3} Z`}
            fill={a}
            {...ink(IN + 0.4)}
          />
        </g>
      );
    case 'flippers':
      return (
        <g className="gear-boot">
          <path
            d={`M2 ${y - 7} L27 ${y - 2.4} Q28.6 ${y - 0.4} 27 ${y + 1} L-2 ${y + 0.6} Z`}
            fill={c}
            {...ink(OUT)}
          />
          <path
            d={`M10 ${y - 4.6} L25 ${y - 0.6} M8 ${y - 2} L26 ${y}`}
            stroke={a}
            strokeWidth={1.2}
            strokeLinecap="round"
          />
          <path
            d={`M-6 ${top + 4} H6 V${y - 6} Q11 ${y - 7} 12 ${y - 3} V${y} H-6 Z`}
            fill={shade(c, 0.2)}
            {...ink(OUT)}
          />
          <path d={`M-6 ${top + 7} V${y - 2} H-2 V${top + 7} Z`} fill={shade(c, 0.4)} />
          <path d={`M-6.6 ${top + 2} H6.6 V${top + 6} H-6.6 Z`} fill={a} {...ink(IN)} />
        </g>
      );
    case 'skates':
      return (
        <g className="gear-boot">
          <rect x={-7} y={y - 1} width={23} height={3} rx={1} fill="#9aa7b4" {...ink(IN + 0.3)} />
          <g fill={a} {...ink(IN + 0.3)}>
            <circle cx={-3} cy={y + 3.6} r={3.2} />
            <circle cx={5} cy={y + 3.6} r={3.2} />
            <circle cx={13} cy={y + 3.6} r={3.2} />
          </g>
          <path
            d={`M-6.4 ${top - 2} H6.4 V${y - 8} Q14 ${y - 8.6} 16 ${y - 3} V${y} H-6.4 Z`}
            fill={c}
            {...ink(OUT)}
          />
          <path d={`M-6.4 ${top + 1} V${y - 1} H-2 V${top + 1} Z`} fill={shade(c, 0.28)} />
          <path
            d={`M3 ${top + 1} L8 ${top + 3} M3 ${top + 5} L8 ${top + 7} M3 ${top + 9} L9 ${top + 11}`}
            stroke="#fffaf0"
            strokeWidth={1.3}
            strokeLinecap="round"
          />
          <path
            d={`M14 ${y - 2} L18 ${y - 1}`}
            stroke="#e63946"
            strokeWidth={2.6}
            strokeLinecap="round"
          />
        </g>
      );
    case 'rocket-boots':
      return (
        <g className="gear-boot">
          <g className="gear-boot-flame">
            <path
              d={`M-4 ${y + 1} Q-1 ${y + 10} 1 ${y + 13} Q3 ${y + 10} 6 ${y + 1} Z`}
              fill="#ffb02e"
            />
            <path
              d={`M-1.4 ${y + 1} Q0.5 ${y + 6} 1 ${y + 8} Q1.6 ${y + 6} 3.4 ${y + 1} Z`}
              fill="#ffe36b"
            />
          </g>
          <path
            d={`M-6.6 ${top - 1} H6.6 V${y - 8} Q14.6 ${y - 8.6} 16.4 ${y - 3} V${y} H-6.6 Z`}
            fill={c}
            {...ink(OUT)}
          />
          <path d={`M-6.6 ${top + 2} V${y - 1} H-2 V${top + 2} Z`} fill={shade(c, 0.3)} />
          <path
            d={`M3.4 ${top + 1} V${y - 9}`}
            stroke={tint(c, 0.6)}
            strokeWidth={1.6}
            strokeLinecap="round"
          />
          <path d={`M-7.2 ${top - 2} H7.2 V${top + 2.6} H-7.2 Z`} fill={a} {...ink(IN)} />
          <path d={`M-5 ${y - 1} H7 V${y + 2} H-5 Z`} fill={shade(c, 0.45)} {...ink(IN)} />
          <path d={`M9 ${y - 5} L12 ${y - 5}`} stroke={a} strokeWidth={2.4} strokeLinecap="round" />
        </g>
      );
  }
}
