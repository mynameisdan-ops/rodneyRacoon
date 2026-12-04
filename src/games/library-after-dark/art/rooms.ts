/** The five rooms of the library, left to right, and the floor line (y) in every room. */
export const ROOMS = [
  { name: 'Front Desk', accent: '#e0a040', cases: [40, 1000], windows: [330] },
  { name: 'Story Corner', accent: '#e06a8a', cases: [60, 420, 940], windows: [] },
  { name: 'Map Room', accent: '#5ab0d8', cases: [40, 960], windows: [520] },
  { name: 'Science Stacks', accent: '#7ad07a', cases: [60, 640, 980], windows: [340] },
  { name: 'Poetry Nook', accent: '#b088e0', cases: [40, 460], windows: [880] },
] as const;

export const FLOOR = 640;
