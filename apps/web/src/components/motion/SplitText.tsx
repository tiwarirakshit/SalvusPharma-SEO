import type { CSSProperties, ElementType } from 'react';

/**
 * Heading word-reveal (server component, CSS only). Wrap words in *asterisks* for the Instrument Serif italic accent.
 * play = animate on load (hero, transform-only so the LCP text is never transparent); otherwise reveals on scroll.
 */
export function SplitText({ text, as, className, play = false, baseDelay = 0 }: {
  text: string; as?: ElementType; className?: string; play?: boolean; baseDelay?: number;
}) {
  const Tag = (as ?? 'span') as ElementType;
  const parts = text.split(/(\*[^*]+\*)/).filter(Boolean);
  let i = 0;
  const words: { w: string; accent: boolean; i: number }[] = [];
  for (const p of parts) {
    const accent = p.startsWith('*') && p.endsWith('*') && p.length > 2;
    for (const w of (accent ? p.slice(1, -1) : p).split(/\s+/).filter(Boolean)) words.push({ w, accent, i: i++ });
  }
  const attrs = play ? { 'data-play': '' } : { 'data-reveal': 'fade' };
  const hindi = /[\u0900-\u097F]/.test(text);
  return (
    <Tag lang={hindi ? 'hi' : undefined} className={`split ${hindi ? 'split-hi' : ''} ${className ?? ''}`} style={{ '--base': `${baseDelay}ms` } as CSSProperties} {...attrs}>
      {words.map((x) => (
        <span key={x.i}>
          <span className="w"><span className={x.accent ? 'serif pr-[0.06em]' : undefined} style={{ '--i': x.i } as CSSProperties}>{x.w}</span></span>{' '}
        </span>
      ))}
    </Tag>
  );
}
