import Link from 'next/link';
import { api } from '@/lib/api';
import { breadcrumbLd, buildMetadata, JsonLd } from '@/lib/seo';
import { EmptyState, PageHeader, Section } from '@/components/ui';
import { ProductTable } from '@/components/ProductTable';

export const revalidate = 300;
export const metadata = buildMetadata({ title: 'Pharma Product Price List with MRP', description: 'Salvus Pharma product list with composition, dosage form, pack size and MRP, grouped by division. Ask for net rates in writing.', path: '/price-list' });

export default async function PriceList() {
  const [products, divisions] = await Promise.all([api.allProducts(), api.divisions()]);
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Price list', path: '/price-list' }];
  const groups = divisions.map((d) => ({ d, items: products.filter((p) => p.division.slug === d.slug) })).filter((g) => g.items.length);
  return (
    <>
      <JsonLd data={breadcrumbLd(crumbs)} />
      <PageHeader crumbs={crumbs} title="Product *price list*" lead="MRP by division. Net rates for franchise partners are shared on enquiry. MRP can change, so check the printed pack." />
      <Section>
        {groups.length ? (
          <div className="grid gap-10">
            {groups.map(({ d, items }) => (
              <div key={d.slug}>
                <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="text-xl font-semibold text-ink"><Link href={`/divisions/${d.slug}`} className="link-u">{d.name}</Link></h2>
                  <Link href={`/divisions/${d.slug}/product-list`} className="link-u text-sm">Print or download</Link>
                </div>
                <ProductTable items={items} caption={`${d.name} price list`} />
              </div>
            ))}
          </div>
        ) : <EmptyState title="Price list on request">Send an enquiry to receive the current list.</EmptyState>}
      </Section>
    </>
  );
}
