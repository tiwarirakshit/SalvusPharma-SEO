import Link from 'next/link';
import { api } from '@/lib/api';
import { buildMetadata, breadcrumbLd, JsonLd } from '@/lib/seo';
import { PageHeader, Section, Arrow } from '@/components/ui';
import { abs } from '@/lib/site';

export const revalidate = 300;
export const metadata = buildMetadata({ title: 'Pharma Divisions: PCD Franchise Product Ranges', description: 'Explore every product division: general, antibiotics, cardio-diabetic, gastro, pain, derma, nutraceutical and pediatric ranges.', path: '/divisions' });

export default async function Divisions() {
  const divs = await api.divisions();
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Divisions', path: '/divisions' }];
  return (
    <>
      <JsonLd data={[breadcrumbLd(crumbs), { '@type': 'CollectionPage', name: 'Divisions', url: abs('/divisions'), mainEntity: { '@type': 'ItemList', itemListElement: divs.map((d, i) => ({ '@type': 'ListItem', position: i + 1, url: abs(`/divisions/${d.slug}`), name: d.name })) } }]} />
      <PageHeader crumbs={crumbs} title="Product *divisions*" lead="Each division links to its molecules, dosage forms, therapeutic uses and franchise states." />
      <Section>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {divs.map((d) => (
            <li key={d.id}><Link href={`/divisions/${d.slug}`} className="mrow card flex items-center justify-between gap-4 p-5">
              <span><span className="block text-lg font-semibold tracking-[-0.02em] text-ink">{d.name}</span><span className="text-sm text-ink-2">{d.description}</span><span className="num mt-1 block text-sm text-muted">{d.productCount} products</span></span><Arrow />
            </Link></li>
          ))}
        </ul>
      </Section>
    </>
  );
}
