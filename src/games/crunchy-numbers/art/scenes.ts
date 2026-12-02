/** The five night-picnic settings, in board order, and each blanket's check color. */
export const SCENE_NAMES = [
  'Campsite',
  'Backyard Barbecue',
  "Farmers' Market",
  'Boardwalk',
  'Rooftop Pizza Party',
] as const;

const CHECKS = ['#c8473d', '#3d7fc8', '#4aa05a', '#e08a2a', '#8a4ac8'];

export function blanketColor(scene: number): string {
  return CHECKS[(scene - 1) % CHECKS.length]!;
}
