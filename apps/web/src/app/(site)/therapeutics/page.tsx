import Link from 'next/link';
import { buildMetadata, breadcrumbLd, JsonLd } from '@/lib/seo';
import { graph, paths } from '@/lib/graph';
import { PageHeader, Section, Arrow } from '@/components/ui';
import { abs } from '@/lib/site';

export const revalidate = 300;
export const metadata = buildMetadata({ title: 'Pharma Products by Therapeutic Category / Usage', description: 'Browse PCD pharma products by therapeutic use: analgesics, antibiotics, gastro, cardiac, diabetic, derma and more.', path: '/therapeutics' });

export default async function Therapeutics() {
  const cats = await graph.categories();
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Therapeutic categories', path: '/therapeutics' }];
  return (
    <>
      <JsonLd data={[breadcrumbLd(crumbs), { '@type': 'CollectionPage', name: 'Therapeutic categories', url: abs('/therapeutics'), mainEntity: { '@type': 'ItemList', itemListElement: cats.map((c, i) => ({ '@type': 'ListItem', position: i + 1, url: abs(paths.category(c.slug)), name: c.name })) } }]} />
      <PageHeader crumbs={crumbs} title="Products by *therapeutic use*" lead="Find formulations by what they treat. Every category links to its molecules, dosage forms, divisions and franchise states." />
      <Section>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cats.map((c) => (
            <li key={c.id}><Link href={paths.category(c.slug)} className="mrow card flex items-center justify-between gap-4 p-5">
              <span><span className="block text-lg font-semibold tracking-[-0.02em] text-ink">{c.name}</span><span className="num text-sm text-muted">{c.productCount ? `${c.productCount} products · ` : ''}{c.moleculeCount} molecules</span></span><Arrow />
            </Link></li>
          ))}
        </ul>
      </Section>
    </>
  );
}
