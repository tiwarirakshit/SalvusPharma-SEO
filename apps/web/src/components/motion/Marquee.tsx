import type { CSSProperties, ReactNode } from 'react';

/** Infinite CSS marquee. Items are duplicated (second copy aria-hidden). Pauses on hover/focus; static + scrollable under reduced motion. */
export function Marquee({ children, duration = 40, reverse = false, className, label }: {
  children: ReactNode; duration?: number; reverse?: boolean; className?: string; label?: string;
}) {
  return (
    <div className={`marquee ${className ?? ''}`} style={{ '--marquee-d': `${duration}s` } as CSSProperties} data-reverse={reverse || undefined} role="group" aria-label={label}>
      <div className="marquee-track">
        <div className="flex items-center">{children}</div>
        <div className="flex items-center" aria-hidden>{children}</div>
      </div>
    </div>
  );
}
