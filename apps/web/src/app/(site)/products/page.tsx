import Link from 'next/link';
import { api } from '@/lib/api';
import { buildMetadata, breadcrumbLd, JsonLd } from '@/lib/seo';
import { EmptyState, PageHeader, Pagination, ProductGrid } from '@/components/ui';
import { CatalogShell } from '@/components/ProductFilters';
import { abs } from '@/lib/site';

type SP = Promise<{ division?: string; form?: string; q?: string; page?: string }>;

export async function generateMetadata({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const filtered = Boolean(sp.division || sp.form || sp.q || sp.page);
  return buildMetadata({
    title: 'Pharma Product Catalog: Tablets, Syrups, Injections',
    description: 'Browse WHO-GMP certified pharma formulations by division, dosage form and composition for PCD franchise and wholesale.',
    path: '/products',
    noindex: filtered,
  });
}

export default async function Products({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const [res, divisions, forms] = await Promise.all([
    api.products({ division: sp.division, form: sp.form, q: sp.q, page, limit: 24 }),
    api.divisions(), api.dosageForms(),
  ]);
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Products', path: '/products' }];
  return (
    <>
      <JsonLd data={[breadcrumbLd(crumbs), {
        '@type': 'ItemList', name: 'Salvus Pharma products',
        itemListElement: (res?.items ?? []).map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: abs(`/products/${p.slug}`), name: p.name })),
      }]} />
      <PageHeader crumbs={crumbs} badge="WHO-GMP formulations" title="Product *catalog*" lead="Filter by division and dosage form, or search by name and composition. Every formulation is made in a certified plant." art="catalog-hero" />
      <div className="container-x pb-20">
        <CatalogShell divisions={divisions} forms={forms} total={res?.total}>
          <div key={`${sp.division}|${sp.form}|${sp.q}|${page}`}>
            {res?.items.length ? <ProductGrid items={res.items} /> : <EmptyState title="No products match" action={<Link href="/products" className="btn btn-ghost">Reset filters</Link>}>Try a shorter search term or remove a filter.</EmptyState>}
          </div>
        </CatalogShell>
        {res && <Pagination base="/products" page={page} total={res.total} limit={res.limit} params={{ division: sp.division, form: sp.form, q: sp.q }} />}
      </div>
    </>
  );
}
