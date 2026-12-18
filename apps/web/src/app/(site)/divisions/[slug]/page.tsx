import { notFound } from 'next/navigation';
import { api } from '@/lib/api';
import { breadcrumbLd, buildMetadata, JsonLd } from '@/lib/seo';
import Link from 'next/link';
import { CtaBand, EmptyState, PageHeader, ProductGrid, buttonClass, Arrow } from '@/components/ui';
import { InquiryButton } from '@/components/Inquiry';
import { abs } from '@/lib/site';

export const revalidate = 300;
type P = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await api.divisions()).map((d) => ({ slug: d.slug }));
}
export async function generateMetadata({ params }: P) {
  const { slug } = await params;
  const d = (await api.divisions()).find((x) => x.slug === slug);
  if (!d) return { title: 'Division not found', robots: { index: false } };
  return buildMetadata({ title: `${d.name} Division: Pharma Products for PCD Franchise`, description: d.description.slice(0, 155), path: `/divisions/${d.slug}` });
}

export default async function DivisionPage({ params }: P) {
  const { slug } = await params;
  const divisions = await api.divisions();
  const d = divisions.find((x) => x.slug === slug);
  if (!d) notFound();
  const res = await api.products({ division: slug, limit: 48 });
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Divisions', path: '/products' }, { name: d.name, path: `/divisions/${slug}` }];
  return (
    <>
      <JsonLd data={[breadcrumbLd(crumbs), {
        '@type': 'CollectionPage', name: `${d.name} division`, url: abs(`/divisions/${slug}`), description: d.description,
        mainEntity: { '@type': 'ItemList', itemListElement: (res?.items ?? []).map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: abs(`/products/${p.slug}`), name: p.name })) },
      }]} />
      <PageHeader crumbs={crumbs} title={`${d.name} *division*`} lead={d.description} badge={`${d.productCount} products`} art={`division-${d.slug}`} />
      <div className="container-x py-12 sm:py-16">
        <nav aria-label="Divisions" className="chips-row mb-10">
          {divisions.map((x) => <Link key={x.id} href={`/divisions/${x.slug}`} className="chip" aria-current={x.slug === slug ? 'true' : undefined}>{x.name}<span className="n">{x.productCount}</span></Link>)}
        </nav>
        {res?.items.length ? <ProductGrid items={res.items} /> : <EmptyState title="Products coming soon">This division catalog is being prepared.</EmptyState>}
      </div>
      <CtaBand title={`Own the ${d.name} range in your *territory*`} lede="Exclusive district rights, marketing kit and low minimum orders.">
        <InquiryButton type="FRANCHISE" className={buttonClass('lime', 'lg')}>Get {d.name} franchise details <Arrow /></InquiryButton>
        <Link href="/products" className={buttonClass('ghost', 'lg')}>Full catalog</Link>
      </CtaBand>
    </>
  );
}
