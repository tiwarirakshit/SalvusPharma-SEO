'use client';
import { useEffect, useState } from 'react';

/** Sticky table of contents with scroll-spy (one IntersectionObserver over the heading ids). */
export function Toc({ items }: { items: { id: string; text: string; level: number }[] }) {
  const [active, setActive] = useState(items[0]?.id ?? '');
  useEffect(() => {
    const els = items.map((t) => document.getElementById(t.id)).filter(Boolean) as HTMLElement[];
    if (!els.length || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver((es) => {
      const vis = es.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
      if (vis) setActive(vis.target.id);
    }, { rootMargin: '-96px 0px -65% 0px' });
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [items]);
  return (
    <nav aria-label="Table of contents" className="toc rail hidden max-h-[calc(100dvh-9rem)] overflow-y-auto lg:block">
      <p className="eyebrow mb-4">On this page</p>
      <ol>{items.map((t) => <li key={t.id} style={{ paddingLeft: Math.max(0, t.level - 2) * 12 }}><a href={`#${t.id}`} aria-current={active === t.id ? 'true' : undefined}>{t.text}</a></li>)}</ol>
    </nav>
  );
}
