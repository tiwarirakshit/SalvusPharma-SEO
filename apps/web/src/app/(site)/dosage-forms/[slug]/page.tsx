import { notFound } from 'next/navigation';
import { api } from '@/lib/api';
import { buildMetadata } from '@/lib/seo';
import { graph, paths } from '@/lib/graph';
import { EntityHub } from '@/components/EntityHub';
import { LinkCloud } from '@/components/Links';

export const revalidate = 300;
type P = { params: Promise<{ slug: string }> };

export async function generateStaticParams() { return (await api.dosageForms()).map((f) => ({ slug: f.slug })); }
export async function generateMetadata({ params }: P) {
  const f = await graph.form((await params).slug);
  if (!f) return { title: 'Dosage form not found', robots: { index: false } };
  return buildMetadata({ title: f.metaTitle || `${f.name} PCD Pharma Products`, description: (f.metaDescription || f.description || `${f.name} formulations for PCD pharma franchise and third-party manufacturing.`).slice(0, 155), path: paths.form(f.slug) });
}

export default async function FormPage({ params }: P) {
  const f = await graph.form((await params).slug);
  if (!f) notFound();
  const path = paths.form(f.slug);
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Dosage forms', path: '/dosage-forms' }, { name: f.name, path }];
  return (
    <EntityHub crumbs={crumbs} path={path} title={`${f.name} *products*`} lead={f.description || `${f.name} formulations available for PCD pharma franchise and third-party manufacturing.`} badge={`${f.productCount} products`} products={f.products} faq={f.faq} ldName={f.name}
      ctaTitle={`Own the ${f.name} range in your *territory*`}>
      <LinkCloud tone="alt" eyebrow="By molecule" title={`${f.name} by *molecule*`} items={f.molecules} href={(m) => paths.molecule(m.slug)} suffix={f.name} all={{ href: '/molecules', label: 'Molecule A-Z' }} />
      <LinkCloud eyebrow="By division" title={`${f.name} by *division*`} items={f.divisions} href={(d) => paths.division(d.slug)} suffix={f.name} />
      <LinkCloud tone="alt" eyebrow="By usage" title={`${f.name} by *therapeutic use*`} items={f.categories} href={(c) => paths.category(c.slug)} suffix={f.name} />
      <LinkCloud eyebrow="PCD franchise" title={`${f.name} PCD franchise by *state*`} items={f.states} href={(s) => paths.scope(path, s.slug)} suffix={`${f.name} PCD franchise`} all={{ href: '/pcd-pharma-franchise', label: 'All franchise states' }} />
      <LinkCloud tone="alt" eyebrow="Related" title="Other *dosage forms*" items={f.otherForms} href={(o) => paths.form(o.slug)} />
    </EntityHub>
  );
}
