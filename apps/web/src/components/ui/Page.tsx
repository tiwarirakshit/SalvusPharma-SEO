import Link from 'next/link';
import type { CSSProperties, ReactNode } from 'react';
import type { Faq, Product } from '@/lib/types';
import { formatMrp } from '@/lib/api';
import { ArtTile, MoleculeArt } from './MoleculeArt';
import { AuroraBackground } from './AuroraBackground';
import { Badge } from './Badge';
import { SectionHeader } from './SectionHeader';
import { SplitText } from '../motion/SplitText';
import { Accordion } from './Accordion';
import { Marquee } from '../motion/Marquee';

export type Crumb = { name: string; path: string };

export function Breadcrumbs({ items, bare = false, className = '' }: { items: Crumb[]; bare?: boolean; className?: string }) {
  return (
    <nav aria-label="Breadcrumb" className={`crumbs ${bare ? '' : 'container-x pt-6'} text-sm text-muted ${className}`}>
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((it, i) => (
          <li key={it.path} className="flex items-center gap-1.5">
            {i > 0 && <span aria-hidden className="opacity-50">/</span>}
            {i === items.length - 1 ? <span aria-current="page" className="text-ink-2">{it.name}</span> : <Link href={it.path}>{it.name}</Link>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/**
 * Dark aurora page hero (sits under the floating header like the home hero). `*word*` in the title gets the serif accent.
 * `art` seeds a floating MoleculeArt on the right; `aside` replaces it with custom content; children render below the lede (CTAs, chips).
 */
export function PageHeader({ title, lead, badge, crumbs, art, aside, children, live }: {
  title: string; lead?: string; badge?: string; crumbs?: Crumb[]; art?: string; aside?: ReactNode; children?: ReactNode; live?: boolean;
}) {
  const hasSide = Boolean(art || aside);
  return (
    <header className="page-hero theme-dark">
      <AuroraBackground />
      <div className={`container-x pb-14 pt-32 sm:pb-20 sm:pt-40 ${hasSide ? 'grid items-center gap-10 lg:grid-cols-[1.35fr_1fr]' : ''}`}>
        <div className="min-w-0">
          {crumbs && <Breadcrumbs items={crumbs} bare className="hero-in mb-7" />}
          {badge && <div className="hero-in mb-5" style={{ '--d': '60ms' } as CSSProperties}><Badge tone="outline" live={live} className="!border-[var(--hair)] !bg-[rgb(255_255_255/0.04)] !px-3.5 !py-1.5 backdrop-blur">{badge}</Badge></div>}
          <SplitText as="h1" play baseDelay={120} className="t-page max-w-4xl text-ink" text={title} />
          {lead && <p className="t-lede hero-in mt-6 max-w-2xl" style={{ '--d': '420ms' } as CSSProperties}>{lead}</p>}
          {children && <div className="hero-in mt-8" style={{ '--d': '540ms' } as CSSProperties}>{children}</div>}
        </div>
        {art && !aside && (
          <div className="hero-in relative mx-auto hidden aspect-square w-full max-w-[26rem] lg:block" style={{ '--d': '300ms', '--mol-a': 'var(--accent)' } as CSSProperties} aria-hidden>
            <svg viewBox="0 0 200 200" className="absolute inset-0 h-full w-full text-lime opacity-25" fill="none" stroke="currentColor" strokeWidth=".3"><circle cx="100" cy="100" r="96" strokeDasharray="1 3" /><circle cx="100" cy="100" r="70" /></svg>
            <div className="parallax-a absolute inset-0"><MoleculeArt seed={art} animate="spin" className="absolute inset-[8%] h-[84%] w-[84%] text-ink drop-shadow-[0_0_36px_rgb(187_253_106/0.22)]" /></div>
          </div>
        )}
        {aside && <div className="hero-in min-w-0" style={{ '--d': '300ms' } as CSSProperties}>{aside}</div>}
      </div>
    </header>
  );
}

export function Section({ title, children, id, lead, eyebrow, className = '', tone }: { title?: string; children: ReactNode; id?: string; lead?: string; eyebrow?: string; className?: string; tone?: 'alt' }) {
  const body = (
    <div className="container-x py-12 sm:py-16">
      {title && <SectionHeader eyebrow={eyebrow} title={title} lede={lead} className="mb-10" />}
      {children}
    </div>
  );
  return <section id={id} className={`${tone === 'alt' ? 'border-y border-border bg-surface-2/60' : ''} ${className}`}>{body}</section>;
}

export function ProductCard({ p }: { p: Product }) {
  const mrp = formatMrp(p.mrp);
  return (
    <article className="pcard card card-hover glow-border group relative flex h-full w-full flex-col overflow-hidden">
      <div className="relative overflow-hidden border-b border-border">
        <ArtTile seed={p.slug} label={p.name} className="art rounded-none" aspect="16 / 10" />
        <span className="badge badge-outline absolute right-3 top-3 !bg-[color-mix(in_oklab,var(--surface)_80%,transparent)] backdrop-blur">{p.dosageForm.name}</span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="eyebrow !text-[0.68rem]">{p.division.name}</p>
        <h3 className="mt-2.5 text-xl font-semibold tracking-[-0.025em] text-ink">
          <Link href={`/products/${p.slug}`} className="relative after:absolute after:inset-0">{p.name}</Link>
        </h3>
        <p className="mt-1.5 line-clamp-2 text-sm text-ink-2">{p.composition}</p>
        <div className="mt-auto flex items-center justify-between gap-3 border-t border-border pt-4 text-sm">
          <span className="min-w-0">
            <span className="num block truncate text-xs text-muted">{p.packing ?? ''}</span>
            {mrp && <span className="num font-semibold text-ink">MRP {mrp}</span>}
          </span>
          <span className="go grid h-9 w-9 shrink-0 place-items-center rounded-full border border-border text-ink" aria-hidden>
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
          </span>
        </div>
      </div>
    </article>
  );
}

/** Product grid with staggered entrance (first 12). */
export function ProductGrid({ items, className = '' }: { items: Product[]; className?: string }) {
  return (
    <div className={`stagger grid gap-5 sm:grid-cols-2 lg:grid-cols-3 ${className}`}>
      {items.map((p, i) => <div key={p.id} style={{ '--i': i } as CSSProperties} className="h-full"><ProductCard p={p} /></div>)}
    </div>
  );
}

export function FaqList({ faq }: { faq: Faq[] }) {
  if (!faq.length) return null;
  return <Accordion items={faq.map((f) => ({ q: f.q, a: <p>{f.a}</p> }))} />;
}

export const CERTS = ['WHO-GMP Certified', 'ISO 9001:2015', 'FSSAI Licensed', 'Drug Licence Approved', 'Pan-India Distribution', 'GST Registered', 'Schedule M Compliant'];

export function TrustBar() {
  return (
    <div className="border-y border-border bg-surface">
      <Marquee className="py-5" label="Certifications" duration={36}>
        {CERTS.map((t) => (
          <span key={t} className="mx-6 flex items-center gap-2.5 text-sm font-semibold text-ink-2">
            <svg className="h-5 w-5 text-accent" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M12 2 4 5v6c0 5 3.4 9.3 8 11 4.6-1.7 8-6 8-11V5l-8-3Zm-1 14-3-3 1.4-1.4L11 13.2l4.6-4.6L17 10l-6 6Z" /></svg>
            {t}
          </span>
        ))}
      </Marquee>
    </div>
  );
}

export function EmptyState({ children, title = 'Nothing here yet', action }: { children: ReactNode; title?: string; action?: ReactNode }) {
  return (
    <div className="card relative overflow-hidden border-dashed px-6 py-14 text-center">
      <MoleculeArt seed="empty-state" className="mx-auto h-24 w-24 text-muted opacity-60" />
      <p className="mt-4 text-lg font-semibold tracking-[-0.02em] text-ink">{title}</p>
      <p className="mx-auto mt-1 max-w-md text-sm text-muted">{children}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Pagination({ base, page, total, limit, params = {} }: { base: string; page: number; total: number; limit: number; params?: Record<string, string | undefined> }) {
  const pages = Math.max(1, Math.ceil(total / limit));
  if (pages <= 1) return null;
  const href = (p: number) => {
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) if (v) sp.set(k, v);
    if (p > 1) sp.set('page', String(p));
    const s = sp.toString();
    return s ? `${base}?${s}` : base;
  };
  return (
    <nav aria-label="Pagination" className="mt-10 flex items-center justify-center gap-3 text-sm">
      {page > 1 && <Link className="btn btn-ghost" href={href(page - 1)} rel="prev">Previous</Link>}
      <span className="num text-muted">Page {page} of {pages}</span>
      {page < pages && <Link className="btn btn-ghost" href={href(page + 1)} rel="next">Next</Link>}
    </nav>
  );
}
