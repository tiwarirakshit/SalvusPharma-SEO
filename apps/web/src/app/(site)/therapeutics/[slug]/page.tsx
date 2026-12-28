import { notFound } from 'next/navigation';
import { buildMetadata } from '@/lib/seo';
import { graph, paths } from '@/lib/graph';
import { EntityHub } from '@/components/EntityHub';
import { LinkCloud } from '@/components/Links';

export const revalidate = 300;
type P = { params: Promise<{ slug: string }> };

export async function generateStaticParams() { return (await graph.categories()).map((c) => ({ slug: c.slug })); }
export async function generateMetadata({ params }: P) {
  const c = await graph.category((await params).slug);
  if (!c) return { title: 'Category not found', robots: { index: false } };
  return buildMetadata({ title: c.metaTitle || `${c.name} PCD Pharma Products`, description: (c.metaDescription || c.description).slice(0, 155), path: paths.category(c.slug) });
}

export default async function CategoryPage({ params }: P) {
  const c = await graph.category((await params).slug);
  if (!c) notFound();
  const path = paths.category(c.slug);
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Therapeutic categories', path: '/therapeutics' }, { name: c.name, path }];
  return (
    <EntityHub crumbs={crumbs} path={path} title={c.productCount ? `${c.name} *products*` : c.name} lead={c.description} badge={c.productCount ? `${c.productCount} products` : `${c.molecules.length} molecules`} products={c.products} faq={c.faq} ldName={c.name}
      ctaTitle={c.productCount ? `Own the ${c.name} range in your *territory*` : 'Looking for a *product range*?'}>
      <LinkCloud tone="alt" eyebrow="By molecule" title={`Molecules used in *${c.name}*`} items={c.molecules} href={(m) => paths.molecule(m.slug)} all={{ href: '/molecules', label: 'Molecule A-Z' }} />
      <LinkCloud eyebrow="By division" title={`${c.name} by *division*`} items={c.divisions} href={(d) => paths.division(d.slug)} suffix={c.name} />
      <LinkCloud tone="alt" eyebrow="By dosage form" title={`${c.name} by *dosage form*`} items={c.dosageForms} href={(f) => paths.form(f.slug)} suffix={c.name} />
      <LinkCloud eyebrow="PCD franchise" title={`${c.name} PCD franchise by *state*`} items={c.states} href={(s) => paths.scope(path, s.slug)} suffix={`${c.name} PCD franchise`} all={{ href: '/pcd-pharma-franchise', label: 'All franchise states' }} />
      <LinkCloud tone="alt" eyebrow="Related" title="Other *therapeutic categories*" items={c.otherCategories} href={(o) => paths.category(o.slug)} />
    </EntityHub>
  );
}
