import { INK, ink, shade, tint } from '../../style';
import { type Item, LW } from './kit';

/** A pet trots (or flies) just ahead of the hero's front boot. */
export function Pet({ item }: { item: Item<'pet'> }) {
  const { color: c, accent: a } = item;
  const flies = item.art === 'owl' || item.art === 'dragon' || item.art === 'parrot';
  return (
    <g
      className={flies ? 'hero-pet hero-pet--fly' : 'hero-pet'}
      transform="translate(96 164) scale(1.15) translate(-96 -164)"
    >
      <ellipse cx={96} cy={164} rx={flies ? 9 : 14} ry={2.6} fill="rgba(0,0,0,0.18)" />
      <g className="hero-pet__body">
        <PetBody art={item.art} c={c} a={a} />
      </g>
    </g>
  );
}

/** A shiny cartoon eye: dark, with a big highlight and a small one. */
function Eye({ x, y, r = 2.4 }: { x: number; y: number; r?: number }) {
  return (
    <>
      <circle cx={x} cy={y} r={r} fill={INK} />
      <circle cx={x + r * 0.3} cy={y - r * 0.35} r={r * 0.42} fill="#fff" />
      <circle cx={x - r * 0.38} cy={y + r * 0.4} r={r * 0.18} fill="#fff" />
    </>
  );
}

/** Four short legs for a walking animal, front pair at x 101/105 and back pair at 86/90. */
function Legs({ c }: { c: string }) {
  return (
    <g {...ink(1.4)}>
      <rect
        className="pet-leg pet-leg--b"
        x={85}
        y={152}
        width={4.4}
        height={11}
        rx={2}
        fill={shade(c, 0.3)}
      />
      <rect
        className="pet-leg pet-leg--f"
        x={100}
        y={152}
        width={4.4}
        height={11}
        rx={2}
        fill={shade(c, 0.3)}
      />
      <rect className="pet-leg pet-leg--f" x={89} y={152} width={4.4} height={11} rx={2} fill={c} />
      <rect
        className="pet-leg pet-leg--b"
        x={104}
        y={152}
        width={4.4}
        height={11}
        rx={2}
        fill={c}
      />
    </g>
  );
}

function PetBody({ art, c, a }: { art: Item<'pet'>['art']; c: string; a: string }) {
  switch (art) {
    case 'puppy':
      return (
        <>
          <path
            className="pet-tail"
            d="M84 148 Q76 140 79 132 Q83 140 88 144 Z"
            fill={c}
            {...ink(1.6)}
          />
          <Legs c={c} />
          <ellipse cx={95} cy={149} rx={13} ry={8} fill={c} {...ink(LW)} />
          <ellipse cx={97} cy={152} rx={8} ry={4} fill={a} />
          <circle cx={107} cy={138} r={8.5} fill={c} {...ink(LW)} />
          <ellipse cx={113} cy={141} rx={5} ry={3.8} fill={a} {...ink(1.4)} />
          <circle cx={117.5} cy={139.5} r={1.8} fill="#1d2433" />
          <Eye x={109} y={135} />
          <path
            d="M101 131 Q96 134 98 145 Q103 143 104 134 Z"
            fill={shade(c, 0.35)}
            {...ink(1.5)}
          />
          <path d="M90 144 H100" stroke="#e63946" strokeWidth={2.4} strokeLinecap="round" />
        </>
      );
    case 'kitten':
      return (
        <>
          <path
            className="pet-tail"
            d="M84 150 Q74 146 76 132 Q78 124 83 126 Q79 134 82 142 Q85 146 87 146 Z"
            fill={c}
            {...ink(1.6)}
          />
          <Legs c={c} />
          <ellipse cx={95} cy={149} rx={12} ry={7.5} fill={c} {...ink(LW)} />
          <path
            d="M92 143 Q93 147 91 152 M97 142 Q98 147 96 153"
            fill="none"
            stroke={shade(c, 0.35)}
            strokeWidth={1.8}
          />
          <path d="M101 132 L102 122 L107 129 Z" fill={c} {...ink(1.5)} />
          <path d="M110 129 L114 121 L115 132 Z" fill={c} {...ink(1.5)} />
          <circle cx={108} cy={137} r={8} fill={c} {...ink(LW)} />
          <ellipse cx={112} cy={141} rx={4.2} ry={3} fill={a} />
          <path d="M115 140 L117 139" stroke="#e98aa0" strokeWidth={2.2} strokeLinecap="round" />
          <Eye x={111} y={135} />
          <path d="M114 142 L121 141 M114 143.5 L120.5 145" stroke="#1d2433" strokeWidth={0.7} />
        </>
      );
    case 'fox':
      return (
        <>
          <path
            className="pet-tail"
            d="M85 147 Q70 150 68 138 Q70 130 78 133 Q82 140 88 142 Z"
            fill={c}
            {...ink(1.6)}
          />
          <path d="M70 140 Q68 134 72 131 Q72 137 76 139 Z" fill={a} />
          <Legs c="#3b2a20" />
          <ellipse cx={95} cy={149} rx={13} ry={7.5} fill={c} {...ink(LW)} />
          <path d="M99 146 Q104 150 103 155 Q97 155 96 150 Z" fill={a} />
          <path d="M101 131 L100 119 L108 127 Z" fill={c} {...ink(1.5)} />
          <path d="M109 128 L113 118 L115 131 Z" fill={c} {...ink(1.5)} />
          <path
            d="M100 138 Q101 128 108 128 Q114 129 116 136 L122 141 Q116 145 108 145 Q101 144 100 138 Z"
            fill={c}
            {...ink(LW)}
          />
          <path d="M107 142 Q114 141 121 141 Q116 145 108 145 Z" fill={a} />
          <circle cx={122} cy={140.5} r={1.8} fill="#1d2433" />
          <Eye x={111} y={134.5} />
        </>
      );
    case 'raccoon':
      return (
        <>
          <g className="pet-tail">
            <path
              d="M84 148 Q72 148 70 136 Q72 130 78 133 Q81 142 88 144 Z"
              fill={c}
              {...ink(1.6)}
            />
            <path d="M71 140 L77 137 M73 146 L80 141 M78 148 L84 144" stroke={a} strokeWidth={3} />
          </g>
          <Legs c={a} />
          <ellipse cx={95} cy={149} rx={13} ry={8} fill={c} {...ink(LW)} />
          <ellipse cx={97} cy={152} rx={8} ry={4} fill={tint(c, 0.4)} />
          <path d="M101 132 L101 123 L107 128 Z" fill={c} {...ink(1.5)} />
          <path d="M109 128 L112 120 L114 131 Z" fill={c} {...ink(1.5)} />
          <circle cx={108} cy={137} r={8.5} fill={c} {...ink(LW)} />
          <ellipse cx={114} cy={141} rx={5} ry={3.2} fill="#f4ead2" {...ink(1.3)} />
          <path d="M103 133 Q110 130 116 134 Q114 139 110 137 Q106 139 103 133 Z" fill={a} />
          <circle cx={110.5} cy={134.6} r={1.5} fill="#fff" />
          <circle cx={118.5} cy={140} r={1.7} fill="#1d2433" />
        </>
      );
    case 'owl':
      return (
        <>
          <path
            className="pet-wing pet-wing--back"
            d="M92 116 Q80 106 76 114 Q80 122 92 124 Z"
            fill={shade(c, 0.3)}
            {...ink(1.5)}
          />
          <path d="M89 106 L88 97 L94 102 Z M101 102 L106 96 L106 106 Z" fill={c} {...ink(1.4)} />
          <ellipse cx={97} cy={116} rx={11} ry={13} fill={c} {...ink(LW)} />
          <ellipse cx={98} cy={121} rx={6.5} ry={7} fill={a} />
          <path
            d="M95 118 L97 120 L99 118 M95 123 L97 125 L99 123"
            fill="none"
            stroke={shade(a, 0.35)}
            strokeWidth={1}
          />
          <circle cx={94} cy={109} r={4.2} fill="#fff8e8" {...ink(1.3)} />
          <circle cx={103} cy={109} r={4.2} fill="#fff8e8" {...ink(1.3)} />
          <Eye x={95} y={109} r={2.6} />
          <Eye x={104} y={109} r={2.6} />
          <path d="M98.5 112 L101 115 L98.5 116 Z" fill="#f2a93b" {...ink(1)} />
          <path
            className="pet-wing"
            d="M97 114 Q108 104 114 110 Q110 120 98 124 Z"
            fill={shade(c, 0.1)}
            {...ink(1.5)}
          />
          <path
            d="M93 128 L92 132 M101 128 L102 132"
            stroke="#f2a93b"
            strokeWidth={2}
            strokeLinecap="round"
          />
        </>
      );
    case 'dragon':
      return (
        <>
          <path
            className="pet-wing pet-wing--back"
            d="M94 112 Q86 96 76 102 Q82 106 80 112 Q86 110 94 118 Z"
            fill={shade(c, 0.35)}
            {...ink(1.5)}
          />
          <path
            className="pet-tail"
            d="M88 124 Q78 130 72 124 Q70 120 66 122 L70 116 L74 120 Q80 124 88 118 Z"
            fill={c}
            {...ink(1.5)}
          />
          <ellipse cx={95} cy={120} rx={11} ry={9} fill={c} {...ink(LW)} />
          <ellipse cx={97} cy={123} rx={6.5} ry={5} fill={a} />
          <path
            d="M93 128 L92 133 M100 128 L101 133"
            stroke={shade(c, 0.3)}
            strokeWidth={2.6}
            strokeLinecap="round"
          />
          <path d="M104 106 L103 99 L108 104 Z" fill={a} {...ink(1.2)} />
          <path
            d="M101 112 Q101 102 110 102 Q118 103 120 110 Q119 116 111 116 Q104 117 101 112 Z"
            fill={c}
            {...ink(LW)}
          />
          <circle cx={117} cy={108.5} r={0.9} fill="#1d2433" />
          <Eye x={109} y={107.5} />
          <path
            className="pet-wing"
            d="M96 114 Q100 98 112 96 Q108 102 110 106 Q104 106 100 118 Z"
            fill={tint(c, 0.15)}
            {...ink(1.5)}
          />
        </>
      );
    case 'bunny':
      return (
        <>
          <circle className="pet-tail" cx={82} cy={146} r={4.4} fill="#fff" {...ink(1.4)} />
          <Legs c={c} />
          <ellipse cx={94} cy={149} rx={12} ry={8.4} fill={c} {...ink(LW)} />
          <ellipse cx={90} cy={153} rx={6} ry={3.4} fill={shade(c, 0.12)} />
          <g className="pet-ears">
            <path d="M101 133 Q96 116 100 113 Q105 116 105 132 Z" fill={c} {...ink(1.5)} />
            <path d="M101.5 130 Q99 119 100.5 116 Q103 119 103.5 130 Z" fill={a} />
            <path d="M107 131 Q108 114 113 113 Q115 118 110 133 Z" fill={c} {...ink(1.5)} />
            <path d="M108.6 129 Q109.6 118 112 116 Q112.6 120 110 130 Z" fill={a} />
          </g>
          <circle cx={108} cy={138} r={8} fill={c} {...ink(LW)} />
          <ellipse cx={113} cy={141.6} rx={3.6} ry={2.8} fill="#fff" />
          <circle cx={115.6} cy={140} r={1.5} fill={a} {...ink(0.8)} />
          <Eye x={110} y={136} />
          <ellipse cx={106} cy={141} rx={2} ry={1.3} fill={a} opacity={0.7} />
        </>
      );
    case 'frog':
      return (
        <>
          <path
            d="M84 160 Q80 150 88 146 L94 158 Z M100 160 L104 150 Q110 154 108 162 Z"
            fill={shade(c, 0.25)}
            {...ink(1.4)}
          />
          <ellipse cx={96} cy={150} rx={14} ry={10} fill={c} {...ink(LW)} />
          <ellipse cx={99} cy={154} rx={9} ry={5} fill={a} />
          <g fill={shade(c, 0.3)}>
            <circle cx={88} cy={146} r={1.8} />
            <circle cx={93} cy={143} r={1.4} />
          </g>
          <circle cx={102} cy={139} r={5.6} fill={c} {...ink(1.6)} />
          <circle cx={111} cy={140} r={5} fill={c} {...ink(1.6)} />
          <circle cx={102.4} cy={139} r={3.6} fill="#fff" />
          <circle cx={111.2} cy={140} r={3.2} fill="#fff" />
          <Eye x={103} y={139.2} r={2} />
          <Eye x={111.8} y={140.2} r={1.8} />
          <path d="M102 151 Q110 155 116 148" fill="none" {...ink(1.4)} />
          <path
            d="M84 161 H92 M102 162 H110"
            stroke={shade(c, 0.25)}
            strokeWidth={2.4}
            strokeLinecap="round"
          />
        </>
      );
    case 'turtle':
      return (
        <>
          <path className="pet-tail" d="M80 155 L74 157 L80 159 Z" fill={c} {...ink(1.3)} />
          <Legs c={c} />
          <path d="M108 148 Q116 140 122 144 Q124 152 112 154 Z" fill={c} {...ink(LW)} />
          <Eye x={117} y={145.6} r={2} />
          <path d="M119 150 Q121 151 122.6 149.6" fill="none" {...ink(1)} />
          <path d="M80 156 Q80 136 96 134 Q112 136 112 156 Z" fill={a} {...ink(LW)} />
          <path d="M80 156 Q80 136 96 134 Q88 140 88 156 Z" fill={shade(a, 0.25)} />
          <g fill={c} {...ink(1.2)}>
            <path d="M91 140 L97 138 L102 141 L101 147 L95 149 L90 146 Z" />
            <path d="M103 146 L108 146 L110 152 L103 153 Z" />
            <path d="M83 150 L88 147 L90 153 L84 154 Z" />
          </g>
          <path d="M78 156 H114" stroke={shade(a, 0.4)} strokeWidth={2.6} strokeLinecap="round" />
        </>
      );
    case 'penguin':
      return (
        <>
          <path
            d="M90 161 L84 163 L92 163 Z M100 161 L98 163 L106 163 Z"
            fill="#f2a93b"
            {...ink(1.2)}
          />
          <ellipse cx={96} cy={147} rx={11} ry={15} fill={c} {...ink(LW)} />
          <ellipse cx={99} cy={150} rx={7} ry={11} fill={a} />
          <circle cx={100} cy={132} r={8} fill={c} {...ink(LW)} />
          <path d="M98 134 Q102 126 107 132 Q106 137 100 137 Z" fill={a} />
          <Eye x={103} y={131} r={2} />
          <path d="M107 133 L113 135 L107 137 Z" fill="#f2a93b" {...ink(1)} />
          <path
            className="pet-flipper"
            d="M90 140 Q82 148 84 156 Q90 150 92 146 Z"
            fill={shade(c, 0.15)}
            {...ink(1.4)}
          />
        </>
      );
    case 'parrot':
      return (
        <>
          <path
            className="pet-tail"
            d="M90 124 Q82 138 76 142 Q84 140 88 136 Q86 142 82 148 Q92 140 94 126 Z"
            fill="#2f6fd6"
            {...ink(1.4)}
          />
          <path
            className="pet-wing pet-wing--back"
            d="M92 116 Q80 108 76 116 Q82 122 92 124 Z"
            fill={shade(c, 0.3)}
            {...ink(1.4)}
          />
          <ellipse cx={97} cy={118} rx={9} ry={12} fill={c} {...ink(LW)} />
          <circle cx={102} cy={106} r={7.4} fill={c} {...ink(LW)} />
          <ellipse cx={105} cy={106} rx={3.4} ry={3} fill="#fff" />
          <Eye x={105} y={105.6} r={1.8} />
          <path d="M107 107 Q113 104 113 111 Q110 109 107 111 Z" fill="#2b2b33" {...ink(1)} />
          <path
            className="pet-wing"
            d="M96 114 Q108 108 112 116 Q106 124 98 124 Z"
            fill={a}
            {...ink(1.4)}
          />
          <path d="M102 120 Q106 122 110 118" fill="none" stroke="#2f6fd6" strokeWidth={2} />
          <path
            d="M94 130 L93 134 M100 130 L101 134"
            stroke="#8a8d96"
            strokeWidth={2}
            strokeLinecap="round"
          />
        </>
      );
    case 'robot':
      return (
        <>
          <path
            className="pet-tail"
            d="M84 146 L78 136"
            stroke="#5a6170"
            strokeWidth={2.4}
            strokeLinecap="round"
          />
          <circle className="pet-tail" cx={78} cy={135} r={2.4} fill={a} {...ink(1)} />
          <Legs c={shade(c, 0.15)} />
          <rect x={82} y={141} width={26} height={14} rx={4} fill={c} {...ink(LW)} />
          <rect x={83} y={142} width={6} height={12} rx={3} fill={shade(c, 0.25)} />
          <circle cx={95} cy={148} r={3} fill={a} {...ink(1)} />
          <path d="M108 130 L109 122" stroke="#5a6170" strokeWidth={1.6} />
          <circle className="gear-lights" cx={109} cy={121} r={2} fill={a} {...ink(0.9)} />
          <rect x={100} y={129} width={18} height={14} rx={4} fill={c} {...ink(LW)} />
          <rect x={104} y={132} width={11} height={6} rx={2} fill="#1d2433" />
          <circle cx={107.6} cy={135} r={1.6} fill={a} />
          <circle cx={112.4} cy={135} r={1.6} fill={a} />
          <path d="M100 133 L97 128 L101 129 Z" fill={shade(c, 0.2)} {...ink(1.1)} />
          <path d="M106 141 H113" stroke={shade(c, 0.4)} strokeWidth={1.2} />
        </>
      );
    case 'dino':
      return (
        <>
          <path
            className="pet-tail"
            d="M86 148 Q72 150 66 142 Q74 144 86 140 Z"
            fill={c}
            {...ink(1.6)}
          />
          <Legs c={c} />
          <ellipse cx={95} cy={147} rx={13} ry={9} fill={c} {...ink(LW)} />
          <ellipse cx={97} cy={151} rx={8} ry={4} fill={a} />
          <g fill={a} {...ink(1.1)}>
            <path d="M84 140 L86 134 L90 139 Z" />
            <path d="M90 138 L93 131 L96 137 Z" />
            <path d="M97 138 L100 132 L102 139 Z" />
          </g>
          <path
            d="M100 140 Q102 128 112 128 Q122 130 121 138 Q118 144 108 144 Q102 144 100 140 Z"
            fill={c}
            {...ink(LW)}
          />
          <path d="M114 128 L118 120 L118 130 Z" fill={a} {...ink(1)} />
          <Eye x={111} y={134} />
          <path d="M113 140 Q117 141 120 138.6" fill="none" {...ink(1.1)} />
          <circle cx={119} cy={134} r={0.9} fill="#1d2433" />
        </>
      );
  }
}
