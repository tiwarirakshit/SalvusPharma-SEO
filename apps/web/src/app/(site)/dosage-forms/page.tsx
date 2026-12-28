import Link from 'next/link';
import { api } from '@/lib/api';
import { buildMetadata, breadcrumbLd, JsonLd } from '@/lib/seo';
import { paths } from '@/lib/graph';
import { PageHeader, Section, Arrow } from '@/components/ui';
import { abs } from '@/lib/site';

export const revalidate = 300;
export const metadata = buildMetadata({ title: 'Pharma Products by Dosage Form', description: 'Tablets, capsules, syrups, injections, creams, drops and more: browse PCD pharma products by dosage form.', path: '/dosage-forms' });

export default async function Forms() {
  const forms = await api.dosageForms();
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Dosage forms', path: '/dosage-forms' }];
  return (
    <>
      <JsonLd data={[breadcrumbLd(crumbs), { '@type': 'CollectionPage', name: 'Dosage forms', url: abs('/dosage-forms'), mainEntity: { '@type': 'ItemList', itemListElement: forms.map((f, i) => ({ '@type': 'ListItem', position: i + 1, url: abs(paths.form(f.slug)), name: f.name })) } }]} />
      <PageHeader crumbs={crumbs} title="Products by *dosage form*" lead="Tablets, capsules, syrups, injections and topicals, each linked to its molecules, divisions and franchise states." />
      <Section>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {forms.map((f) => <li key={f.id}><Link href={paths.form(f.slug)} className="mrow card flex items-center justify-between gap-4 p-5"><span className="text-lg font-semibold tracking-[-0.02em] text-ink">{f.name}</span><Arrow /></Link></li>)}
        </ul>
      </Section>
    </>
  );
}
