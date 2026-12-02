import { INK } from '../../../art/style';
import { Rodney } from '../../../art/rodney/Rodney';
import type { Why } from '../logic/why';

/*
 * The card after a wrong crunch: why that snack doesn't fit, drawn mostly with numbers and dots.
 * The game waits while it's up; a tap anywhere closes it.
 */

const GOOD = '#2a9d5c';
const OOPS = '#d9534f';
const FONT = "'Lilita One', sans-serif";

function Big({ children, color = INK }: { children: React.ReactNode; color?: string }) {
  return (
    <span className="cn-why__big" style={{ color }}>
      {children}
    </span>
  );
}

function Pairs({ n }: { n: number }) {
  const pairs = Math.floor(n / 2);
  const left = n % 2;
  const cols = Math.min(pairs + left, 13);
  const w = cols * 40 + 20;
  return (
    <div className="cn-why__col">
      <svg
        width={w}
        height={Math.ceil((pairs + left) / 13) * 70 + 10}
        viewBox={`0 0 ${w} ${Math.ceil((pairs + left) / 13) * 70 + 10}`}
      >
        {Array.from({ length: pairs + left }, (_, i) => {
          const x = 20 + (i % 13) * 40;
          const y = 20 + Math.floor(i / 13) * 70;
          const lone = i === pairs;
          return (
            <g key={i}>
              {!lone && (
                <rect
                  x={x - 13}
                  y={y - 13}
                  width={26}
                  height={56}
                  rx={13}
                  fill="none"
                  stroke="#9a8a70"
                  strokeWidth={2}
                />
              )}
              <circle
                cx={x}
                cy={y}
                r={10}
                fill={lone ? OOPS : '#e7a33c'}
                stroke={INK}
                strokeWidth={2}
              />
              {!lone && (
                <circle cx={x} cy={y + 30} r={10} fill="#e7a33c" stroke={INK} strokeWidth={2} />
              )}
            </g>
          );
        })}
      </svg>
      <p className="cn-why__note">
        {n} {left ? 'has one left over: odd' : 'makes pairs: even'}
      </p>
    </div>
  );
}

function Line({ n, value, bigger }: { n: number; value: number; bigger: boolean }) {
  const lo = Math.max(0, Math.min(n, value) - 3);
  const hi = Math.max(n, value) + 3;
  const span = hi - lo;
  const W = 620;
  const x = (v: number) => 20 + ((v - lo) / span) * (W - 40);
  return (
    <div className="cn-why__col">
      <svg width={W} height={130} viewBox={`0 0 ${W} 130`}>
        <rect
          x={bigger ? x(n) + 6 : 20}
          y={56}
          width={bigger ? W - 20 - x(n) - 6 : x(n) - 26}
          height={16}
          rx={8}
          fill={GOOD}
          opacity={0.35}
        />
        <line
          x1={20}
          x2={W - 20}
          y1={64}
          y2={64}
          stroke={INK}
          strokeWidth={4}
          strokeLinecap="round"
        />
        {Array.from({ length: span + 1 }, (_, i) => (
          <line
            key={i}
            x1={x(lo + i)}
            x2={x(lo + i)}
            y1={56}
            y2={72}
            stroke={INK}
            strokeWidth={2}
          />
        ))}
        <g fontFamily={FONT} textAnchor="middle">
          <text x={x(n)} y={42} fontSize={34} fill={GOOD}>
            {n}
          </text>
          <circle cx={x(value)} cy={64} r={13} fill={OOPS} stroke={INK} strokeWidth={2.5} />
          <text x={x(value)} y={116} fontSize={34} fill={OOPS}>
            {value}
          </text>
        </g>
      </svg>
      <Big>
        {value} {value === n ? '=' : value > n ? '>' : '<'} {n}
      </Big>
    </div>
  );
}

function Track({
  m,
  value,
  below,
  above,
}: {
  m: number;
  value: number;
  below: number;
  above: number;
}) {
  return (
    <div className="cn-why__col">
      <div className="cn-why__track">
        {below > 0 && <span className="cn-why__tile cn-why__tile--good">{below}</span>}
        <span className="cn-why__tile cn-why__tile--oops">{value}</span>
        <span className="cn-why__tile cn-why__tile--good">{above}</span>
      </div>
      <p className="cn-why__note">
        Counting by {m}s: {below > 0 ? `${below}, ` : ''}
        {above}, {above + m} …
      </p>
    </div>
  );
}

function Fraction({ num, den, want }: { num: number; den: number; want: number }) {
  const W = Math.min(600, den * 60);
  const cell = W / den;
  return (
    <div className="cn-why__col">
      <svg width={W + 8} height={120} viewBox={`-4 -4 ${W + 8} 120`}>
        {Array.from({ length: den }, (_, i) => (
          <rect
            key={i}
            x={i * cell}
            y={0}
            width={cell}
            height={64}
            fill={i < num ? '#e7a33c' : '#fff8e8'}
            stroke={INK}
            strokeWidth={2.5}
          />
        ))}
        <line
          x1={want * cell}
          x2={want * cell}
          y1={-4}
          y2={78}
          stroke={GOOD}
          strokeWidth={5}
          strokeLinecap="round"
        />
        <text
          x={want * cell}
          y={108}
          fontFamily={FONT}
          fontSize={28}
          textAnchor="middle"
          fill={GOOD}
        >
          {want}
        </text>
      </svg>
      <Big>
        <span style={{ color: OOPS }}>
          {num}/{den}
        </span>{' '}
        needs <span style={{ color: GOOD }}>{want}</span> of {den}
      </Big>
    </div>
  );
}

function Body({ why }: { why: Why }) {
  switch (why.kind) {
    case 'sum':
      return (
        <div className="cn-why__col">
          <Big>
            {why.expr.a} {why.expr.op} {why.expr.b} ={' '}
            <span style={{ color: OOPS }}>{why.value}</span>
          </Big>
          <Big>
            <span style={{ color: OOPS }}>{why.value}</span> ≠{' '}
            <span style={{ color: GOOD }}>{why.target}</span>
          </Big>
        </div>
      );
    case 'pairs':
      return <Pairs n={why.n} />;
    case 'line':
      return <Line n={why.n} value={why.value} bigger={why.bigger} />;
    case 'track':
      return <Track m={why.m} value={why.value} below={why.below} above={why.above} />;
    case 'share':
      return (
        <div className="cn-why__col">
          <Big>
            {why.n} ÷ {why.d} = {why.q} <span style={{ color: OOPS }}>r {why.r}</span>
          </Big>
          <p className="cn-why__note">
            {why.d} doesn't share {why.n} out evenly
          </p>
        </div>
      );
    case 'product':
      return (
        <div className="cn-why__col">
          <Big>
            <span style={{ color: OOPS }}>{why.n}</span> = {why.a} × {why.b}
          </Big>
          <p className="cn-why__note">A prime is only 1 × itself</p>
        </div>
      );
    case 'one':
      return (
        <div className="cn-why__col">
          <Big>
            <span style={{ color: OOPS }}>1</span> = 1 × 1
          </Big>
          <p className="cn-why__note">1 isn't a prime: primes start at 2</p>
        </div>
      );
    case 'fraction':
      return <Fraction num={why.num} den={why.den} want={why.want} />;
  }
}

export function WhyCard({ why, onClose }: { why: Why; onClose: () => void }) {
  return (
    <div className="cn-why" onPointerDown={onClose} role="dialog">
      <div className="cn-why__card">
        <div className="cn-why__rodney">
          <Rodney pose="yuck" size={130} />
        </div>
        <Body why={why} />
      </div>
    </div>
  );
}
