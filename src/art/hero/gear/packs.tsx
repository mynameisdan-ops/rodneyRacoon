import { ink, shade, tint } from '../../style';
import { type Item, OUT, IN, BRASS } from './kit';

/** A pack on his back: in his three-quarter view it shows past the left edge of his tunic. */
export function Pack({ item }: { item: Item<'pack'> }) {
  const { color: c, accent: a } = item;
  switch (item.art) {
    case 'backpack':
      return (
        <g className="gear-pack">
          <rect x={24} y={57} width={20} height={33} rx={7} fill={c} {...ink(OUT)} />
          <path d="M26.5 62 Q24.5 74 26 86 L30.5 88.5 Q28 75 30 62 Z" fill={shade(c, 0.3)} />
          <path
            d="M24 68 Q24 56 34 56 Q44 56 44 68 Q34 65.5 24 68 Z"
            fill={shade(c, 0.15)}
            {...ink(IN)}
          />
          <rect x={26.5} y={74} width={13} height={11} rx={3.5} fill={a} {...ink(IN)} />
          <path d="M27.5 77.5 H38.5" stroke={shade(a, 0.3)} strokeWidth={1.2} />
          <rect x={32} y={64.5} width={4} height={5} rx={1} fill={BRASS} {...ink(1)} />
        </g>
      );
    case 'map-tube':
      return (
        <g className="gear-pack" transform="translate(36 78) rotate(-26)">
          <path d="M-3.5 -36 Q-6 -46 0 -47 Q6 -46 3.5 -36 Z" fill={a} {...ink(IN)} />
          <rect x={-5.5} y={-37} width={11} height={62} rx={4.5} fill={c} {...ink(OUT)} />
          <rect x={-5.5} y={-35} width={4} height={58} rx={2} fill={shade(c, 0.3)} />
          <path d="M3 -30 V18" stroke={tint(c, 0.4)} strokeWidth={1.6} strokeLinecap="round" />
          <rect x={-6.5} y={-38} width={13} height={6.5} rx={2} fill={shade(c, 0.4)} {...ink(IN)} />
          <rect x={-6.5} y={18} width={13} height={6.5} rx={2} fill={shade(c, 0.4)} {...ink(IN)} />
        </g>
      );
    case 'bedroll':
      return (
        <g className="gear-pack">
          <rect x={23} y={59} width={20} height={31} rx={7} fill={c} {...ink(OUT)} />
          <path d="M25.5 64 Q23.5 75 25 86 L29.5 88.5 Q27 76 29 64 Z" fill={shade(c, 0.3)} />
          <rect x={26} y={74} width={13} height={11} rx={3.5} fill={shade(c, 0.15)} {...ink(IN)} />
          {/* The rolled blanket on top, seen end on. */}
          <rect x={18} y={47} width={30} height={12.5} rx={6} fill={a} {...ink(OUT)} />
          <path d="M21 51.5 H46" stroke={shade(a, 0.3)} strokeWidth={2} />
          <path d="M23 56 H45" stroke={tint(a, 0.35)} strokeWidth={1.4} strokeLinecap="round" />
          <ellipse cx={19.5} cy={53.2} rx={3.8} ry={6} fill={tint(a, 0.3)} {...ink(IN)} />
          <path
            d="M19.5 50 Q17.8 53.2 19.5 56.5"
            fill="none"
            stroke={shade(a, 0.3)}
            strokeWidth={1}
          />
          <path d="M27 46.5 V60 M39 46.5 V60" stroke="#6b4226" strokeWidth={2.4} />
        </g>
      );
    case 'rocket':
      return (
        <g className="gear-pack">
          <g className="gear-flame">
            <path d="M22 92 Q26 106 28 113 Q30 106 34 92 Z" fill="#ffb02e" />
            <path d="M25 92 Q27 101 28 106 Q29 101 31 92 Z" fill="#ffe36b" />
            <path d="M33 92 Q37 104 39 110 Q41 104 44 92 Z" fill="#ffb02e" />
            <path d="M36 92 Q38 99 39 103 Q40 99 41.5 92 Z" fill="#ffe36b" />
          </g>
          <rect x={21} y={61} width={12} height={31} rx={5.5} fill={c} {...ink(OUT)} />
          <rect x={32} y={63} width={12} height={29} rx={5.5} fill={c} {...ink(OUT)} />
          <rect x={21.5} y={63} width={4} height={27} rx={2} fill={shade(c, 0.3)} />
          <path
            d="M29.5 66 V86 M40.5 68 V86"
            stroke={tint(c, 0.45)}
            strokeWidth={1.5}
            strokeLinecap="round"
          />
          <path d="M21 66 Q27 50 33 66 Z" fill={a} {...ink(IN + 0.3)} />
          <path d="M32 68 Q38 53 44 68 Z" fill={a} {...ink(IN + 0.3)} />
          <rect x={20} y={88} width={14} height={5.5} rx={2} fill={shade(c, 0.4)} {...ink(IN)} />
          <rect x={31} y={88} width={14} height={5.5} rx={2} fill={shade(c, 0.4)} {...ink(IN)} />
        </g>
      );
    case 'skateboard':
      return (
        <g className="gear-pack" transform="translate(30 76) rotate(-14)">
          {/* Seen from the side, wheels out. */}
          <g fill="#3a3f5c" {...ink(IN)}>
            <rect x={-10} y={-22} width={6} height={4} rx={1} />
            <rect x={-10} y={16} width={6} height={4} rx={1} />
          </g>
          <g fill={a} {...ink(IN)}>
            <circle cx={-12} cy={-24} r={3.6} />
            <circle cx={-12} cy={-16} r={3.6} />
            <circle cx={-12} cy={14} r={3.6} />
            <circle cx={-12} cy={22} r={3.6} />
          </g>
          <rect x={-5} y={-32} width={8} height={62} rx={4} fill={c} {...ink(OUT)} />
          <path d="M-3.4 -26 V24" stroke={shade(c, 0.3)} strokeWidth={2} />
          <path d="M1 -26 V24" stroke={tint(c, 0.4)} strokeWidth={1.4} strokeLinecap="round" />
          <path d="M-5 -6 H3 M-5 0 H3" stroke="#3b2a20" strokeWidth={2} />
        </g>
      );
    case 'shell':
      return (
        <g className="gear-pack">
          <path d="M42 50 Q12 52 12 76 Q12 100 42 100 Z" fill={c} {...ink(OUT)} />
          <path
            d="M42 50 Q18 52 16 76 Q16 98 42 100 Q26 92 25 76 Q26 58 42 50 Z"
            fill={shade(c, 0.25)}
          />
          <g fill={a} {...ink(IN)}>
            <path d="M30 66 L36 62 L41 66 L41 74 L36 78 L30 74 Z" />
            <path d="M30 80 L36 78 L41 82 L41 90 L36 94 L30 90 Z" />
            <path d="M19 70 L25 66 L28 70 L28 80 L25 84 L19 80 Z" />
          </g>
          <path d="M41 50 Q42 75 41 100" fill="none" stroke={shade(c, 0.4)} strokeWidth={2.4} />
          <path
            d="M24 56 Q31 52 38 52"
            fill="none"
            stroke={tint(c, 0.5)}
            strokeWidth={1.6}
            strokeLinecap="round"
          />
        </g>
      );
    case 'boombox':
      return (
        <g className="gear-pack">
          <path d="M18 62 Q18 52 26 52 H36 Q44 52 44 62" fill="none" {...ink(OUT + 1.6)} />
          <path
            d="M18 62 Q18 52 26 52 H36 Q44 52 44 62"
            fill="none"
            stroke="#9aa7b4"
            strokeWidth={2}
          />
          <rect x={10} y={60} width={36} height={24} rx={4} fill={c} {...ink(OUT)} />
          <rect x={11} y={61} width={6} height={22} rx={3} fill={shade(c, 0.3)} />
          <circle cx={19} cy={73} r={6.4} fill={shade(c, 0.4)} {...ink(IN)} />
          <circle cx={37} cy={73} r={6.4} fill={shade(c, 0.4)} {...ink(IN)} />
          <circle cx={19} cy={73} r={2.6} fill={a} />
          <circle cx={37} cy={73} r={2.6} fill={a} />
          <rect x={25} y={64} width={6} height={4} rx={1} fill={a} {...ink(1)} />
          <rect x={25} y={76} width={6} height={5} rx={1} fill={tint(c, 0.5)} {...ink(1)} />
          <path d="M14 63 H42" stroke={tint(c, 0.4)} strokeWidth={1.2} strokeLinecap="round" />
        </g>
      );
    case 'guitar':
      return (
        <g className="gear-pack" transform="translate(32 76) rotate(24)">
          <rect
            x={-2.6}
            y={-44}
            width={5.2}
            height={36}
            rx={1.4}
            fill="#6b4226"
            {...ink(IN + 0.4)}
          />
          <path d="M-4 -52 L4 -52 L3.4 -43 L-3.4 -43 Z" fill="#3b2a20" {...ink(IN)} />
          <path
            d="M0 -12 C-9 -14 -11 -4 -7 1 C-13 6 -12 20 0 20 C12 20 13 6 7 1 C11 -4 9 -14 0 -12 Z"
            fill={c}
            {...ink(OUT)}
          />
          <path
            d="M0 -12 C-9 -14 -11 -4 -7 1 C-13 6 -12 20 0 20 C-6 16 -7 6 -3 1 C-6 -4 -5 -10 0 -12 Z"
            fill={shade(c, 0.3)}
          />
          <circle cx={0} cy={0} r={3.4} fill="#2b1e18" />
          <rect x={-4} y={10} width={8} height={2.6} rx={1} fill={a} {...ink(1)} />
          <path d="M-1 -42 V10 M1 -42 V10" stroke={a} strokeWidth={0.6} />
        </g>
      );
    case 'butterfly':
      return (
        <g className="gear-pack gear-wings">
          <path d="M38 62 Q20 30 6 38 Q0 52 16 64 Q24 66 38 64 Z" fill={c} {...ink(OUT)} />
          <path d="M38 66 Q18 70 12 86 Q18 96 30 88 Q36 80 38 68 Z" fill={c} {...ink(OUT)} />
          <g fill={a}>
            <ellipse cx={16} cy={50} rx={5.6} ry={7} transform="rotate(-30 16 50)" />
            <ellipse cx={22} cy={80} rx={4} ry={5.4} />
          </g>
          <g fill="#fff" opacity={0.8}>
            <circle cx={10} cy={44} r={1.8} />
            <circle cx={28} cy={56} r={1.4} />
            <circle cx={18} cy={88} r={1.4} />
          </g>
        </g>
      );
    case 'wings':
      return (
        <g className="gear-pack gear-wings">
          <path
            d="M40 60 Q26 34 0 28 Q4 36 2 40 Q8 44 4 50 Q12 54 8 60 Q16 64 12 70 Q22 72 20 78 Q30 76 40 68 Z"
            fill={c}
            {...ink(OUT)}
          />
          <path
            d="M0 28 Q4 36 2 40 Q8 44 4 50 Q12 54 8 60 Q16 64 12 70 Q22 72 20 78 Q14 70 16 64 Q8 58 10 52 Q4 46 6 40 Q2 34 0 28 Z"
            fill={a}
          />
          <path
            d="M36 60 Q24 44 10 38 M36 64 Q24 56 12 52 M36 66 Q26 64 16 64"
            fill="none"
            stroke={shade(c, 0.3)}
            strokeWidth={IN}
            strokeLinecap="round"
          />
          <path
            d="M38 58 Q28 42 14 34"
            fill="none"
            stroke="#fff"
            strokeWidth={1.6}
            strokeLinecap="round"
          />
        </g>
      );
  }
}
