import type { ReactNode } from 'react';

/** Pill badge. tone: soft (default) | outline | lime | violet. `live` adds a pulsing dot. */
export function Badge({ tone = 'soft', live, className = '', children }: { tone?: 'soft' | 'outline' | 'lime' | 'violet'; live?: boolean; className?: string; children: ReactNode }) {
  const t = tone === 'soft' ? '' : ` badge-${tone}`;
  return <span className={`badge${t} ${className}`}>{live && <span className="dot-live" aria-hidden />}{children}</span>;
}
