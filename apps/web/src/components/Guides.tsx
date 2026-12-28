import Link from 'next/link';
import type { PostSummary, Source } from '@/lib/types';
import { Arrow, Section, stagger } from '@/components/ui';

/** Grid of guide cards. Used by hubs and as the "read next" block on entity pages. */
export function GuideGrid({ items }: { items: PostSummary[] }) {
  return (
    <ul className="stagger grid gap-5 md:grid-cols-2 lg:grid-cols-3">
      {items.map((p, i) => (
        <li key={p.id} style={stagger(i)} lang={p.lang} className="card card-hover glow-border relative flex flex-col p-6">
          <h3 className="text-xl font-semibold tracking-[-0.025em] text-ink"><Link href={`/blog/${p.slug}`} className="after:absolute after:inset-0">{p.title}</Link></h3>
          <p className="mt-2 line-clamp-3 text-sm text-ink-2">{p.excerpt}</p>
          <p className="num mt-auto pt-5 text-xs text-muted">{p.readingMinutes} min read</p>
        </li>
      ))}
    </ul>
  );
}

export function GuideSection({ items, title = 'Related *guides*', eyebrow = 'Read next', tone, more }: { items: PostSummary[]; title?: string; eyebrow?: string; tone?: 'alt'; more?: { href: string; label: string } }) {
  if (!items.length) return null;
  return (
    <Section eyebrow={eyebrow} title={title} tone={tone}>
      <GuideGrid items={items} />
      {more && <p className="mt-6"><Link href={more.href} className="link-u font-semibold text-accent">{more.label} <Arrow /></Link></p>}
    </Section>
  );
}

export function SourceList({ sources, title = 'Sources' }: { sources?: Source[]; title?: string }) {
  if (!sources?.length) return null;
  return (
    <section className="mt-12 max-w-[68ch] border-t border-border pt-6">
      <h2 className="text-lg font-semibold text-ink">{title}</h2>
      <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-sm text-ink-2">
        {sources.map((s) => <li key={s.url}><a href={s.url} rel="nofollow noopener" className="link-u break-words">{s.title}</a></li>)}
      </ol>
    </section>
  );
}
