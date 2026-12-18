import { indiaDots } from './india';

/** Static dotted India silhouette as ONE path (round-capped zero-length segments), ~7KB. `size` = dot diameter in px (viewBox units). */
export function IndiaDots({ size = 4, step = 0.72 }: { size?: number; step?: number }) {
  const d = indiaDots(step).map(([x, y]) => `M${x} ${y}h.01`).join('');
  return <path d={d} fill="none" stroke="currentColor" strokeWidth={size} strokeLinecap="round" />;
}
