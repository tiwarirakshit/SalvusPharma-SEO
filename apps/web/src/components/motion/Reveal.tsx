import type { CSSProperties, ElementType, ReactNode } from 'react';

type Variant = 'up' | 'fade' | 'scale' | 'left' | 'right';

/**
 * Scroll reveal (server component). Gated by `.js` on <html>, so content is fully visible without JS.
 * The shared <RevealObserver/> (mounted once in the site layout) adds `.is-in` when the element enters the viewport.
 */
export function Reveal({ as, variant = 'up', delay = 0, className, children, style, ...rest }: {
  as?: ElementType; variant?: Variant; delay?: number; className?: string; children?: ReactNode; style?: CSSProperties; id?: string;
}) {
  const Tag = (as ?? 'div') as ElementType;
  return <Tag data-reveal={variant} className={className} style={{ ...style, '--d': `${delay}ms` } as CSSProperties} {...rest}>{children}</Tag>;
}
