import Link from 'next/link';
import { notFound } from 'next/navigation';
import { api } from '@/lib/api';
import { abs } from '@/lib/site';
import { breadcrumbLd, buildMetadata, faqLd, JsonLd, medicalWebPageLd } from '@/lib/seo';
import { Arrow, CtaBand, FaqList, MoleculeArt, PageHeader, ProductGrid, Section, buttonClass } from '@/components/ui';
import { InquiryButton } from '@/components/Inquiry';
import { graph, paths } from '@/lib/graph';
import { LinkCloud, ProductRail } from '@/components/Links';
import { MonographSection } from '@/components/Monograph';

export const revalidate = 300;
type P = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await api.molecules()).slice(0, 200).map((m) => ({ slug: m.slug }));
}
export async function generateMetadata({ params }: P) {
  const slug = (await params).slug;
  const [m, full] = await Promise.all([graph.molecule(slug), api.molecule(slug)]);
  if (!m) return { title: 'Molecule not found', robots: { index: false } };
  return buildMetadata({
    title: m.metaTitle || `${m.name}: Uses, Therapeutic Class & Formulations`,
    description: (m.metaDescription || m.description || `${m.name} overview, therapeutic class and available formulations.`).slice(0, 155),
    path: `/molecules/${m.slug}`,
    ...(full?.monograph?.hi ? { languages: { 'en-IN': abs(`/molecules/${m.slug}`), 'hi-IN': abs(`/hi/molecules/${m.slug}`), 'x-default': abs(`/molecules/${m.slug}`) } } : {}),
  });
}

export default async function MoleculePage({ params }: P) {
  const slug = (await params).slug;
  const [m, g] = await Promise.all([api.molecule(slug), graph.molecule(slug)]);
  if (!m || !g) notFound();
  const path = `/molecules/${m.slug}`;
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Molecules', path: '/molecules' }, { name: m.name, path }];
  const ld = [breadcrumbLd(crumbs), {
    '@type': 'CollectionPage', name: m.products.length ? `${m.name} formulations` : m.name, url: abs(path),
    mainEntity: { '@type': 'ItemList', itemListElement: m.products.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: abs(paths.product(p.slug)), name: p.name })) },
  }, {
    ...medicalWebPageLd(m.name, path, m.description), dateModified: m.updatedAt, citation: m.monograph?.sources.map((x) => x.url), about: { '@type': 'Drug', name: m.name, alternateName: g.aliases.length ? g.aliases : undefined, drugClass: m.therapeuticClass || undefined, url: abs(path) },
  }, ...(m.faq?.length ? [faqLd(m.faq)] : [])];
  return (
    <>
      <JsonLd data={ld} />
      <PageHeader crumbs={crumbs} title={m.name} lead={m.description} badge={m.therapeuticClass ?? 'Molecule'}
        aside={(
          <div className="relative mx-auto aspect-square w-full max-w-[24rem]" aria-hidden>
            <svg viewBox="0 0 200 200" className="absolute inset-0 h-full w-full text-lime opacity-25" fill="none" stroke="currentColor" strokeWidth=".3"><circle cx="100" cy="100" r="96" strokeDasharray="1 3" /><circle cx="100" cy="100" r="70" /></svg>
            <MoleculeArt seed={m.slug} animate="spin" className="absolute inset-[8%] h-[84%] w-[84%] text-ink drop-shadow-[0_0_36px_rgb(187_253_106/0.22)]" />
          </div>
        )}>
        <dl className="flex flex-wrap gap-x-10 gap-y-4">
          {[['Class', m.therapeuticClass ?? 'Active ingredient'], ['Index', m.letter], ...(m.products.length ? [['Formulations', String(m.products.length)]] : [])].map(([k, v]) => (
            <div key={k}><dt className="eyebrow !text-[0.68rem] before:hidden">{k}</dt><dd className="num mt-1 text-lg text-ink">{v}</dd></div>
          ))}
        </dl>
      </PageHeader>
      {m.monograph && <MonographSection name={m.name} slug={m.slug} m={m.monograph} />}
      {m.products.length > 0 && <Section tone={m.monograph ? 'alt' : undefined} eyebrow="Our range" title={`Formulations containing *${m.name}*`}><ProductGrid items={m.products} /></Section>}
      <LinkCloud eyebrow="Ingredients" title={`What is in *${m.name}*`} items={g.components} href={(x) => paths.molecule(x.slug)} />
      <LinkCloud eyebrow="Combinations" title={`Combinations with *${m.name}*`} items={g.combinations} href={(x) => paths.molecule(x.slug)} />
      <LinkCloud tone="alt" eyebrow="By dosage form" title={`${m.name} by *dosage form*`} items={g.dosageForms} href={(f) => paths.form(f.slug)} suffix={m.name} />
      <LinkCloud eyebrow="By division" title={`${m.name} in our *divisions*`} items={g.divisions} href={(d) => paths.division(d.slug)} suffix={m.name} />
      {g.category && <LinkCloud tone="alt" eyebrow="Therapeutic use" title={`Other molecules in *${g.category.name}*`} items={g.relatedMolecules} href={(x) => paths.molecule(x.slug)} all={{ href: paths.category(g.category.slug), label: `All ${g.category.name}` }} />}
      <ProductRail eyebrow="Featured" title="Featured *products*" items={g.featured} />
      <LinkCloud tone="alt" eyebrow="PCD franchise" title={`${m.name} PCD franchise by *state*`} items={g.states} href={(s) => paths.scope(paths.molecule(m.slug), s.slug)} suffix={`${m.name} PCD franchise`} all={{ href: '/pcd-pharma-franchise', label: 'All franchise states' }} />
      <LinkCloud eyebrow={`More under ${m.letter}`} title={`Other molecules starting with *${m.letter}*`} items={g.sameLetter} href={(x) => paths.molecule(x.slug)} all={{ href: '/molecules', label: 'Molecule A-Z' }} />
      {m.faq?.length > 0 && <Section tone="alt" eyebrow="Answers" title="Frequently asked *questions*"><div className="max-w-3xl"><FaqList faq={m.faq} /></div></Section>}
      {m.relatedPosts?.length > 0 && (
        <Section eyebrow="Read next" title="Related *guides*">
          <ul className="grid gap-4 md:grid-cols-2">{m.relatedPosts.map((p) => (
            <li key={p.id}><Link className="mrow card flex items-center justify-between gap-4 p-5" href={`/blog/${p.slug}`}><span className="text-lg font-semibold tracking-[-0.02em] text-ink">{p.title}</span><Arrow /></Link></li>
          ))}</ul>
        </Section>
      )}
      {/* Reference pages for medicines outside the catalogue must not read as an offer. */}
      <CtaBand title={m.products.length ? 'Source *this molecule* from a WHO-GMP plant' : 'Looking for a *product range*?'} lede={m.products.length ? 'Ask for formulations, strengths and price list.' : 'This page is for reference and the medicine is not in our listed catalogue. Ask for the current product list.'}>
        <InquiryButton type="PRICE_LIST" className={buttonClass('lime', 'lg')}>Request price list <Arrow /></InquiryButton>
      </CtaBand>
    </>
  );
}
