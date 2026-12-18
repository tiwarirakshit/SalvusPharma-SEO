'use client';
import { useEffect, useState } from 'react';

/** A-Z jump rail. Active letter follows scroll (IntersectionObserver on `#l-X` sections). */
export function AlphaRail({ letters, all }: { letters: string[]; all?: string[] }) {
  const [active, setActive] = useState(letters[0]);
  useEffect(() => {
    const els = letters.map((l) => document.getElementById(`l-${l}`)).filter(Boolean) as HTMLElement[];
    if (!('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver((es) => {
      const v = es.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
      if (v) setActive(v.target.id.slice(2));
    }, { rootMargin: '-120px 0px -70% 0px' });
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [letters]);
  const set = new Set(letters);
  const list = all ?? letters;
  return (
    <nav aria-label="Alphabet" className="alpha glass sticky top-24 z-20 flex gap-0.5 overflow-x-auto rounded-2xl p-1.5 lg:top-28 lg:w-12 lg:flex-col lg:self-start lg:overflow-visible">
      {list.map((l) => set.has(l)
        ? <a key={l} href={`#l-${l}`} aria-current={active === l ? 'true' : undefined} className="shrink-0">{l}</a>
        : <span key={l} aria-hidden className="grid h-9 w-9 shrink-0 place-items-center font-mono text-[0.8rem] text-muted opacity-30">{l}</span>)}
    </nav>
  );
}
