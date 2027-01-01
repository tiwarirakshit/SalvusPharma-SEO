import { notFound } from 'next/navigation';
import Link from 'next/link';
import { api } from '@/lib/api';
import { breadcrumbLd, buildMetadata, faqLd, JsonLd } from '@/lib/seo';
import { Arrow, buttonClass, CtaBand, EmptyState, FaqList, PageHeader, Section } from '@/components/ui';
import { InquiryButton, LeadForm } from '@/components/Inquiry';
import { ProductTable } from '@/components/ProductTable';
import { LinkCloud } from '@/components/Links';
import { abs, waLink } from '@/lib/site';
import { graph, paths } from '@/lib/graph';
import type { Product } from '@/lib/types';

export const revalidate = 300;
type P = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await api.divisions()).map((d) => ({ slug: d.slug }));
}
export async function generateMetadata({ params }: P) {
  const d = await api.division((await params).slug);
  if (!d) return { title: 'Division not found', robots: { index: false } };
  return buildMetadata({ title: d.metaTitle || `${d.name} PCD Pharma Franchise`, description: d.metaDescription || d.description.slice(0, 155), path: `/divisions/${d.slug}` });
}

const byForm = (items: Product[]) => {
  const m = new Map<string, Product[]>();
  for (const p of items) m.set(p.dosageForm.name, [...(m.get(p.dosageForm.name) ?? []), p]);
  return [...m].sort((a, b) => a[0].localeCompare(b[0]));
};

export default async function DivisionPage({ params }: P) {
  const { slug } = await params;
  const d = await api.division(slug);
  if (!d) notFound();
  const [divisions, g] = await Promise.all([api.divisions(), graph.division(slug)]);
  const path = `/divisions/${slug}`;
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Divisions', path: '/divisions' }, { name: d.name, path }];
  const groups = byForm(d.products);
  const categories = [...new Map(d.molecules.flatMap((m) => (m.category ? [[m.category.slug, m.category] as const] : []))).values()];
  const color = d.color || 'var(--primary)';
  return (
    <>
      <JsonLd data={[breadcrumbLd(crumbs), {
        '@type': 'CollectionPage', name: `${d.name} division`, url: abs(path), description: d.description,
        ...(d.products.length ? { mainEntity: { '@type': 'ItemList', numberOfItems: d.products.length, itemListElement: d.products.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: abs(`/products/${p.slug}`), name: p.name })) } } : {}),
      }, ...(d.faq.length ? [faqLd(d.faq)] : [])]} />
      <PageHeader crumbs={crumbs} title={`${d.name} *PCD franchise*`} lead={d.description} badge={d.productCount ? `${d.productCount} products` : d.tagline} art={`division-${d.slug}`} />
      <div aria-hidden className="h-1.5" style={{ background: color }} />

      <div className="container-x pt-8">
        <nav aria-label="All divisions" className="chips-row">
          {divisions.map((x) => <Link key={x.id} href={`/divisions/${x.slug}`} className="chip" aria-current={x.slug === slug ? 'true' : undefined}>{x.name}</Link>)}
        </nav>
        <div className="mt-6 flex flex-wrap gap-3">
          <InquiryButton type="FRANCHISE" className={buttonClass('primary', 'md')}>Check territory availability</InquiryButton>
          <a href={waLink(`Hello, I want details of the ${d.name} division.`)} className={buttonClass('ghost', 'md')} rel="noopener">WhatsApp</a>
          <Link href={`${path}/product-list`} className={buttonClass('ghost', 'md')}>Product list (print / CSV)</Link>
        </div>
      </div>

      <Section eyebrow="Quick answer" title={`What is the *${d.name}* division?`}>
        <div className="grid gap-8 lg:grid-cols-[1.5fr_1fr]">
          <div className="prose-s max-w-3xl">{d.overview.split('\n\n').filter(Boolean).map((p) => <p key={p}>{p}</p>)}</div>
          {d.highlights.length ? (
            <ul className="card grid content-start gap-3 p-5 text-sm text-ink-2" style={{ borderTop: `4px solid ${color}` }}>
              {d.highlights.map((h) => <li key={h} className="flex gap-2"><span aria-hidden style={{ color }}>●</span>{h}</li>)}
            </ul>
          ) : null}
        </div>
      </Section>

      <Section id="products" tone="alt" eyebrow="Range" title={`${d.name} *product list*`}>
        {groups.length ? (
          <div className="grid gap-8">
            {groups.map(([form, items]) => (
              <div key={form}>
                <h3 className="mb-3 text-lg font-semibold text-ink">{form} <span className="num text-sm text-muted">({items.length})</span></h3>
                <ProductTable items={items} caption={`${d.name} ${form} products`} />
              </div>
            ))}
          </div>
        ) : (
          <EmptyState title="Ask for the current list">Products for this division are not published online yet. Send an enquiry to receive the current list in writing.</EmptyState>
        )}
      </Section>

      {d.molecules.length ? (
        <>
          <LinkCloud eyebrow="Reference" title={`Medicines prescribed in *${d.name.toLowerCase()}*`} items={d.molecules.slice(0, 120)} href={(m) => paths.molecule(m.slug)} all={{ href: '/molecules', label: 'Molecule A-Z' }} />
          <div className="container-x -mt-6 pb-6"><p className="text-sm text-muted">These links are medicine information pages for this therapy area. They do not mean that each medicine is in the Salvus range.</p></div>
        </>
      ) : null}
      {categories.length ? <LinkCloud tone="alt" eyebrow="By usage" title={`${d.name} by *therapeutic use*`} items={categories} href={(c) => paths.category(c.slug)} all={{ href: '/therapeutics', label: 'All therapeutic categories' }} /> : null}
      {g?.states?.length && d.products.length ? <LinkCloud eyebrow="PCD franchise" title={`${d.name} franchise by *state*`} items={g.states} href={(st) => paths.scope(paths.division(slug), st.slug)} suffix="franchise" all={{ href: '/pcd-pharma-franchise', label: 'All franchise states' }} /> : null}

      {d.faq.length ? <Section eyebrow="Answers" title="Frequently asked *questions*"><div className="max-w-3xl"><FaqList faq={d.faq} /></div></Section> : null}

      <Section id="enquire" tone="alt" eyebrow="Enquiry" title={`Ask about the *${d.name}* division`}>
        <div className="card max-w-2xl p-6"><LeadForm type="FRANCHISE" productName={`${d.name} division`} /></div>
      </Section>
      <CtaBand title={`Take the ${d.name} range to your *district*`} lede="Ask for the product list, rates and district terms in writing.">
        <Link href="/pcd-pharma-franchise" className={buttonClass('lime', 'lg')}>Find your district <Arrow /></Link>
        <Link href="/divisions" className={buttonClass('ghost', 'lg')}>All divisions</Link>
      </CtaBand>
    </>
  );
}
