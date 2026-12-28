import Link from 'next/link';
import type { ReactNode } from 'react';
import type { Product } from '@/lib/types';
import { ProductCard, Section, SectionHeader } from '@/components/ui';

type Item = { slug: string; name: string; count?: number };

/** A titled cloud of crawlable text links. Every entity page is stitched together with these. */
export function LinkCloud({ title, items, href, suffix, eyebrow = 'Explore', tone, all }: {
  title: string; items: Item[]; href: (i: Item) => string; suffix?: string; eyebrow?: string; tone?: 'alt'; all?: { href: string; label: string };
}) {
  if (!items.length) return null;
  return (
    <Section tone={tone} eyebrow={eyebrow} title={title}>
      <ul className="flex flex-wrap gap-2.5">
        {items.map((i) => (
          <li key={i.slug}>
            <Link href={href(i)} className="chip" title={`${i.name}${suffix ? ` ${suffix}` : ''}`}>
              {i.name}{suffix ? <span className="sr-only"> {suffix}</span> : null}
              {typeof i.count === 'number' && <span className="num ml-1.5 text-xs text-muted">{i.count}</span>}
            </Link>
          </li>
        ))}
      </ul>
      {all && <p className="mt-6"><Link href={all.href} className="link-u font-semibold text-accent">{all.label} &rarr;</Link></p>}
    </Section>
  );
}

/** Horizontal rail of product cards under a titled header. */
export function ProductRail({ title, items, eyebrow = 'Keep exploring', tone, more }: { title: string; items: Product[]; eyebrow?: string; tone?: 'alt'; more?: { href: string; label: string } }) {
  if (!items.length) return null;
  return (
    <section className={tone === 'alt' ? 'border-y border-border bg-surface-2/60' : ''}>
      <div className="container-x py-12 sm:py-16">
        <SectionHeader eyebrow={eyebrow} title={title} as="h2" className="mb-8" />
        <div className="snap-row -mx-4 px-4 sm:-mx-6 sm:px-6">{items.map((p) => <div key={p.id} className="h-auto"><ProductCard p={p} /></div>)}</div>
        {more && <p className="mt-6"><Link href={more.href} className="link-u font-semibold text-accent">{more.label} &rarr;</Link></p>}
      </div>
    </section>
  );
}

export function PlainSection({ children }: { children: ReactNode }) { return <>{children}</>; }
