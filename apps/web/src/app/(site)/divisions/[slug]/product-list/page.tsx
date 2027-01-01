import { notFound } from 'next/navigation';
import Link from 'next/link';
import { api } from '@/lib/api';
import { buildMetadata } from '@/lib/seo';
import { buttonClass, EmptyState, PageHeader } from '@/components/ui';
import { ProductTable } from '@/components/ProductTable';
import { PrintButton } from '@/components/PrintButton';
import { SITE_NAME } from '@/lib/site';

export const revalidate = 300;
type P = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: P) {
  const d = await api.division((await params).slug);
  if (!d) return { title: 'Division not found', robots: { index: false } };
  // Same rows as the division page, so this print view stays out of the index.
  return buildMetadata({ title: `${d.name} Product List`, description: `Printable ${d.name} product list with composition, pack and MRP.`, path: `/divisions/${d.slug}/product-list`, noindex: true });
}

export default async function ProductList({ params }: P) {
  const d = await api.division((await params).slug);
  if (!d) notFound();
  const path = `/divisions/${d.slug}`;
  return (
    <>
      <PageHeader crumbs={[{ name: 'Home', path: '/' }, { name: 'Divisions', path: '/divisions' }, { name: d.name, path }, { name: 'Product list', path: `${path}/product-list` }]} title={`${d.name} *product list*`} lead={`${SITE_NAME}. ${d.productCount} products. Confirm current rates and availability before ordering.`} />
      <div className="container-x py-10">
        {d.products.length ? (
          <>
            <div className="no-print mb-6 flex flex-wrap gap-3">
              <PrintButton className={buttonClass('primary', 'md')} />
              <a href={`/divisions-csv/${d.slug}`} className={buttonClass('ghost', 'md')} download>Download CSV</a>
            </div>
            <ProductTable items={d.products} caption={`${d.name} product list`} />
          </>
        ) : (
          <EmptyState title="No products published yet"><Link href="/contact" className="link-u">Ask us for the current list</Link>.</EmptyState>
        )}
      </div>
    </>
  );
}
