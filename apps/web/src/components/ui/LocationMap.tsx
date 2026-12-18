import type { CSSProperties } from 'react';
import { IndiaDots } from '../home/IndiaDots';
import { CENTROIDS, MAP_H, MAP_W, project } from '../home/india';

/** Dotted India with a pulsing pin at the state's centroid (server component, single path + 3 circles). */
export function LocationMap({ slug, label, className = '' }: { slug?: string; label: string; className?: string }) {
  const c = slug ? CENTROIDS[slug] : undefined;
  const [x, y] = c ? project(c) : [0, 0];
  return (
    <svg viewBox={`0 0 ${MAP_W} ${MAP_H}`} className={`h-auto w-full ${className}`} role="img" aria-label={`Map of India highlighting ${label}`}>
      <g className="text-muted" opacity=".5"><IndiaDots size={6} step={1.05} /></g>
      {c && (
        <g transform={`translate(${x} ${y})`}>
          <circle r="14" className="pulse-ring" fill="var(--lime)" />
          <circle r="14" className="pulse-ring" fill="var(--lime)" style={{ '--pd': '1.2s' } as CSSProperties} />
          <circle r="8" fill="var(--lime)" stroke="var(--bg)" strokeWidth="3" />
        </g>
      )}
    </svg>
  );
}
