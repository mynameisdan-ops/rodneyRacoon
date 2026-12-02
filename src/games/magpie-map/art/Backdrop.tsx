import { memo, type ReactNode } from 'react';
import { mix } from '../../../art/style';
import type { RegionId } from '../content/places';

/*
 * A city's painted backdrop, 1280×800: one sky and skyline per region (gradients and soft
 * shapes, no outlines). The city screen stands the city's landmark in front of it.
 */

interface Paint {
  sky: [string, string];
  sun: string;
  far: string;
  near: string;
  ground: [string, string];
}

const PAINT: Record<RegionId | 'hq', Paint> = {
  africa: {
    sky: ['#f6c27a', '#fbe6b8'],
    sun: '#fff2c0',
    far: '#d79a5c',
    near: '#b9753e',
    ground: ['#e2b46c', '#c88d48'],
  },
  asia: {
    sky: ['#f2a2a0', '#fde4d2'],
    sun: '#fff4e0',
    far: '#c7848e',
    near: '#9b5e6e',
    ground: ['#b9c78a', '#8fa266'],
  },
  europe: {
    sky: ['#8fb8e8', '#dcebfa'],
    sun: '#fffbe8',
    far: '#8aa0c2',
    near: '#5d7398',
    ground: ['#a7c98a', '#7ea566'],
  },
  northAmerica: {
    sky: ['#7fc0e8', '#d8f0fa'],
    sun: '#fffbe0',
    far: '#7ea8a0',
    near: '#4f7d72',
    ground: ['#9ccf7c', '#6fa858'],
  },
  southAmerica: {
    sky: ['#b39ae0', '#f0e2fa'],
    sun: '#fff0d8',
    far: '#7aa07a',
    near: '#4e7f56',
    ground: ['#86c26a', '#5d9a4c'],
  },
  oceania: {
    sky: ['#6fd0d8', '#e0f8f6'],
    sun: '#fffbe0',
    far: '#79b0b8',
    near: '#4b8c92',
    ground: ['#f0dca0', '#d8bf78'],
  },
  hq: {
    sky: ['#e9c99a', '#f7e7c8'],
    sun: '#fff6dc',
    far: '#c9a878',
    near: '#a8875c',
    ground: ['#9a6a42', '#7d5232'],
  },
};

function skyline(color: string, seed: number, base: number, h: number): ReactNode {
  const out: ReactNode[] = [];
  let x = -20;
  let i = 0;
  while (x < 1300) {
    const w = 60 + ((i * 37 + seed * 11) % 70);
    const hh = h * (0.45 + ((i * 53 + seed * 7) % 55) / 100);
    out.push(<rect key={i} x={x} y={base - hh} width={w} height={hh + 4} rx={6} fill={color} />);
    if (i % 3 === seed % 3)
      out.push(
        <path
          key={`r${i}`}
          d={`M${x} ${base - hh}L${x + w / 2} ${base - hh - 30}L${x + w} ${base - hh}Z`}
          fill={color}
        />,
      );
    x += w + 6;
    i++;
  }
  return out;
}

export const Backdrop = memo(function Backdrop({
  region,
  seed = 1,
}: {
  region: RegionId | 'hq';
  seed?: number;
}) {
  const p = PAINT[region];
  const id = `mm-sky-${region}`;
  return (
    <svg className="mm-backdrop" width={1280} height={800} viewBox="0 0 1280 800" aria-hidden>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.sky[0]} />
          <stop offset="1" stopColor={p.sky[1]} />
        </linearGradient>
        <linearGradient id={`${id}-g`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.ground[0]} />
          <stop offset="1" stopColor={p.ground[1]} />
        </linearGradient>
      </defs>
      <rect width={1280} height={800} fill={`url(#${id})`} />
      <circle cx={200 + (seed % 5) * 120} cy={150} r={110} fill={p.sun} opacity={0.35} />
      <circle cx={200 + (seed % 5) * 120} cy={150} r={62} fill={p.sun} />
      {[0, 1, 2].map((i) => (
        <g
          key={i}
          opacity={0.8}
          transform={`translate(${((seed * 173 + i * 410) % 1100) - 40} ${70 + i * 46})`}
        >
          <ellipse cx={0} cy={0} rx={70} ry={22} fill="#fff" />
          <ellipse cx={40} cy={-12} rx={46} ry={24} fill="#fff" />
        </g>
      ))}
      {region !== 'hq' && skyline(mix(p.far, p.sky[1], 0.35), seed, 560, 220)}
      {region !== 'hq' && skyline(p.near, seed + 3, 600, 150)}
      <path d="M0 590Q320 560 640 586Q960 610 1280 580V800H0Z" fill={`url(#${id}-g)`} />
    </svg>
  );
});
