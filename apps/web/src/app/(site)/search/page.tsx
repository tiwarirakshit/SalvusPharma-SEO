import Link from 'next/link';
import { api } from '@/lib/api';
import { buildMetadata } from '@/lib/seo';
import { buttonClass, EmptyState, PageHeader, Section } from '@/components/ui';

export const metadata = buildMetadata({ title: 'Search', description: 'Search products, medicines, guides and divisions.', path: '/search', noindex: true });

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const raw = (await searchParams).q;
  const q = (Array.isArray(raw) ? raw[0] : raw)?.trim() ?? '';
  const r = q.length >= 2 ? await api.search(q) : null;
  const groups = r ? [
    { h: 'Divisions', items: r.divisions.map((x) => ({ href: `/divisions/${x.slug}`, t: x.name, d: '' })) },
    { h: 'Products', items: r.products.map((x) => ({ href: `/products/${x.slug}`, t: x.name, d: x.composition })) },
    { h: 'Medicines', items: r.molecules.map((x) => ({ href: `/molecules/${x.slug}`, t: x.name, d: '' })) },
    { h: 'Guides', items: r.posts.map((x) => ({ href: `/blog/${x.slug}`, t: x.title, d: x.excerpt })) },
  ].filter((g) => g.items.length) : [];
  return (
    <>
      <PageHeader crumbs={[{ name: 'Home', path: '/' }, { name: 'Search', path: '/search' }]} title="*Search*" lead="Products, medicines, guides and divisions." />
      <Section>
        <form action="/search" role="search" className="mb-8 flex max-w-xl gap-2">
          <label htmlFor="site-q" className="sr-only">Search term</label>
          <input id="site-q" name="q" type="search" defaultValue={q} minLength={2} required className="input flex-1" placeholder="For example: pantoprazole" />
          <button type="submit" className={buttonClass('primary', 'md')}>Search</button>
        </form>
        {groups.length ? (
          <div className="grid gap-10">
            {groups.map((g) => (
              <div key={g.h}>
                <h2 className="mb-3 text-xl font-semibold text-ink">{g.h}</h2>
                <ul className="grid gap-3 sm:grid-cols-2">
                  {g.items.map((i) => (
                    <li key={i.href}><Link href={i.href} className="card card-hover block p-4"><span className="block font-semibold text-ink">{i.t}</span>{i.d ? <span className="line-clamp-2 text-sm text-ink-2">{i.d}</span> : null}</Link></li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        ) : q ? <EmptyState title="No results">{`Nothing matched "${q}". Try a medicine name or a shorter word.`}</EmptyState> : null}
      </Section>
    </>
  );
}
