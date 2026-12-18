import Link from 'next/link';
import { notFound } from 'next/navigation';
import { api } from '@/lib/api';
import { abs } from '@/lib/site';
import { breadcrumbLd, buildMetadata, faqLd, JsonLd, medicalWebPageLd } from '@/lib/seo';
import { Arrow, CtaBand, FaqList, MoleculeArt, PageHeader, ProductGrid, Section, buttonClass } from '@/components/ui';
import { InquiryButton } from '@/components/Inquiry';

export const revalidate = 300;
type P = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await api.molecules()).slice(0, 200).map((m) => ({ slug: m.slug }));
}
export async function generateMetadata({ params }: P) {
  const m = await api.molecule((await params).slug);
  if (!m) return { title: 'Molecule not found', robots: { index: false } };
  return buildMetadata({
    title: `${m.name}: Uses, Therapeutic Class & Formulations`,
    description: (m.description || `${m.name} overview, therapeutic class and available formulations.`).slice(0, 155),
    path: `/molecules/${m.slug}`,
  });
}

export default async function MoleculePage({ params }: P) {
  const m = await api.molecule((await params).slug);
  if (!m) notFound();
  const path = `/molecules/${m.slug}`;
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Molecules', path: '/molecules' }, { name: m.name, path }];
  const ld = [breadcrumbLd(crumbs), {
    ...medicalWebPageLd(m.name, path, m.description), about: { '@type': 'Drug', name: m.name, drugClass: m.therapeuticClass || undefined, url: abs(path) },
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
          {[['Class', m.therapeuticClass ?? 'Active ingredient'], ['Index', m.letter], ['Formulations', String(m.products.length)]].map(([k, v]) => (
            <div key={k}><dt className="eyebrow !text-[0.68rem] before:hidden">{k}</dt><dd className="num mt-1 text-lg text-ink">{v}</dd></div>
          ))}
        </dl>
      </PageHeader>
      {m.products.length > 0 && <Section eyebrow="Our range" title={`Formulations containing *${m.name}*`}><ProductGrid items={m.products} /></Section>}
      {m.faq?.length > 0 && <Section tone="alt" eyebrow="Answers" title="Frequently asked *questions*"><div className="max-w-3xl"><FaqList faq={m.faq} /></div></Section>}
      {m.relatedPosts?.length > 0 && (
        <Section eyebrow="Read next" title="Related *guides*">
          <ul className="grid gap-4 md:grid-cols-2">{m.relatedPosts.map((p) => (
            <li key={p.id}><Link className="mrow card flex items-center justify-between gap-4 p-5" href={`/blog/${p.slug}`}><span className="text-lg font-semibold tracking-[-0.02em] text-ink">{p.title}</span><Arrow /></Link></li>
          ))}</ul>
        </Section>
      )}
      <CtaBand title="Source *this molecule* from a WHO-GMP plant" lede="Ask for formulations, strengths and price list.">
        <InquiryButton type="PRICE_LIST" className={buttonClass('lime', 'lg')}>Request price list <Arrow /></InquiryButton>
      </CtaBand>
    </>
  );
}
