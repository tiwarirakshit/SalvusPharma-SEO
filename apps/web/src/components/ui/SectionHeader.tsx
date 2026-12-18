import type { ReactNode } from 'react';
import { Reveal } from '../motion/Reveal';
import { SplitText } from '../motion/SplitText';

/** Eyebrow + split-reveal H2 (use *word* for serif-italic accent) + lede. `as` lets a page keep a valid heading order. */
export function SectionHeader({ eyebrow, title, lede, align = 'left', as = 'h2', className = '', children }: {
  eyebrow?: string; title: string; lede?: string; align?: 'left' | 'center'; as?: 'h1' | 'h2' | 'h3'; className?: string; children?: ReactNode;
}) {
  return (
    <div className={`${align === 'center' ? 'mx-auto text-center' : ''} max-w-3xl ${className}`}>
      {eyebrow && <Reveal variant="fade"><p className="eyebrow mb-5">{eyebrow}</p></Reveal>}
      <SplitText as={as} text={title} className="t-h2 text-ink" />
      {lede && <Reveal delay={150}><p className="t-lede mt-5">{lede}</p></Reveal>}
      {children}
    </div>
  );
}
