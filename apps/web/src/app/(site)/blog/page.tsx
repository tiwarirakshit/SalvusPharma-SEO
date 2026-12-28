import Link from 'next/link';
import { api } from '@/lib/api';
import { breadcrumbLd, buildMetadata, JsonLd } from '@/lib/seo';
import { TOPICS } from '@/lib/topics';
import { ArtTile, Badge, EmptyState, PageHeader, Pagination, stagger } from '@/components/ui';

type SP = Promise<{ page?: string; type?: string }>;
export async function generateMetadata({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  return buildMetadata({ title: 'Pharma Guides: PCD Franchise, Molecules & Regulatory Answers', description: 'Expert guides on PCD pharma franchise, molecules, formulations and regulatory compliance in India.', path: Number(sp.page) > 1 ? `/blog?page=${Number(sp.page)}` : '/blog', noindex: Boolean(sp.type) });
}
const TYPES = [['', 'All'], ['ARTICLE', 'Articles'], ['MOLECULE_GUIDE', 'Molecule guides'], ['REGULATORY_FAQ', 'Regulatory']];
const HUE: Record<string, number> = { ARTICLE: 165, MOLECULE_GUIDE: 150, REGULATORY_FAQ: 285 };
const label = (t: string) => t.replace('_', ' ').toLowerCase().replace(/^\w/, (c) => c.toUpperCase());
const fmt = (d: string) => new Date(d).toLocaleDateString('en-IN', { dateStyle: 'medium' });

export default async function Blog({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const r = await api.posts({ type: sp.type, page, limit: 12 });
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Guides', path: '/blog' }];
  const items = r?.items ?? [];
  const feat = page === 1 && !sp.type ? items[0] : undefined;
  const rest = feat ? items.slice(1) : items;
  return (
    <>
      <JsonLd data={breadcrumbLd(crumbs)} />
      <PageHeader crumbs={crumbs} title="Guides and *answers*" lead="Clear, answer-first articles for pharma entrepreneurs and professionals." art="guides-hero" />
      <div className="container-x py-12 sm:py-16">
        <nav aria-label="Guide topics" className="chips-row mb-4">{TOPICS.map((t) => <Link key={t.slug} href={`/blog/topic/${t.slug}`} className="chip">{t.name}</Link>)}<Link href="/hi" className="chip" lang="hi">हिंदी गाइड</Link></nav>
        <nav aria-label="Post type" className="chips-row mb-10">{TYPES.map(([v, l]) => <Link key={l} href={v ? `/blog?type=${v}` : '/blog'} className="chip" aria-current={(sp.type ?? '') === v ? 'true' : undefined}>{l}</Link>)}</nav>
        {feat && (
          <article className="card card-hover glow-border group relative mb-8 grid overflow-hidden lg:grid-cols-[1.1fr_1fr]">
            <ArtTile seed={feat.slug} hue={HUE[feat.type]} label={feat.title} className="rounded-none" aspect="16 / 10" animate="float" />
            <div className="flex flex-col justify-center p-7 sm:p-10">
              <div className="flex items-center gap-3"><Badge tone="lime">Featured</Badge><span className="eyebrow !text-[0.68rem] before:hidden">{label(feat.type)}</span></div>
              <h2 className="mt-5 text-3xl font-semibold tracking-[-0.035em] text-ink sm:text-4xl"><Link href={`/blog/${feat.slug}`} className="after:absolute after:inset-0">{feat.title}</Link></h2>
              <p className="mt-4 line-clamp-3 text-ink-2">{feat.excerpt}</p>
              <p className="num mt-6 text-xs text-muted">{fmt(feat.publishedAt)} · {feat.readingMinutes} min read</p>
            </div>
          </article>
        )}
        {rest.length > 0 && (
          <div className="stagger grid gap-5 md:grid-cols-2 lg:grid-cols-3">{rest.map((p, i) => (
            <article key={p.id} style={stagger(i)} className="card card-hover glow-border relative flex flex-col overflow-hidden">
              <ArtTile seed={p.slug} hue={HUE[p.type]} label={p.title} className="rounded-none border-b border-border" aspect="16 / 8" />
              <div className="flex flex-1 flex-col p-6">
                <span className="eyebrow !text-[0.68rem] before:hidden">{label(p.type)}</span>
                <h2 className="mt-3 text-xl font-semibold tracking-[-0.025em] text-ink"><Link href={`/blog/${p.slug}`} className="after:absolute after:inset-0">{p.title}</Link></h2>
                <p className="mt-2 line-clamp-3 text-sm text-ink-2">{p.excerpt}</p>
                <p className="num mt-auto pt-5 text-xs text-muted">{fmt(p.publishedAt)} · {p.readingMinutes} min read</p>
              </div>
            </article>))}</div>
        )}
        {!r?.items.length && <EmptyState title="No posts yet">New guides are published regularly.</EmptyState>}
        {r && <Pagination base="/blog" page={page} total={r.total} limit={r.limit} params={{ type: sp.type }} />}
      </div>
    </>
  );
}
