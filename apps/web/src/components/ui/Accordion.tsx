import type { ReactNode } from 'react';

export interface AccordionItem { q: string; a: ReactNode }

/** Native <details> accordion: no JS, keyboard + screen-reader friendly, animated open. `single` groups items by name (exclusive). */
export function Accordion({ items, name, className = '' }: { items: AccordionItem[]; name?: string; className?: string }) {
  if (!items.length) return null;
  return (
    <div className={`acc ${className}`}>
      {items.map((it) => (
        <details key={it.q} name={name}>
          <summary>
            {it.q}
            <svg className="chev h-4 w-4 text-muted" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="M5.5 7.5 10 12l4.5-4.5" /></svg>
          </summary>
          <div className="acc-body pb-5 pr-8 text-ink-2">{it.a}</div>
        </details>
      ))}
    </div>
  );
}
