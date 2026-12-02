/** Number and date formats for the parent's Settings and Progress views. */

export const percent = (v: number) => `${Math.round(v * 100)}%`;
export const seconds = (v: number) => `${v.toFixed(1)} s`;

/** "Nov 13, 4:05 PM" in the device's language. */
export function when(at: number): string {
  const d = new Date(at);
  const day = d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  const time = d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
  return `${day}, ${time}`;
}
