import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { api, formatMrp } from '@/lib/api';
import { abs, SITE_NAME } from '@/lib/site';
import { breadcrumbLd, buildMetadata, faqLd, JsonLd } from '@/lib/seo';
import { Breadcrumbs, FaqList, ProductCard, Section, Badge, MoleculeArt, SectionHeader, buttonClass, Arrow } from '@/components/ui';
import { Reveal } from '@/components/motion';
import { AuroraBackground } from '@/components/ui/AuroraBackground';
import { InquiryButton } from '@/components/Inquiry';
import { graph, paths } from '@/lib/graph';
import { LinkCloud, ProductRail } from '@/components/Links';
import { waLink } from '@/lib/site';
import type { CSSProperties } from 'react';

export const revalidate = 300;
type P = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const r = await api.products({ limit: 100 });
  return (r?.items ?? []).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: P) {
  const p = (await graph.product((await params).slug))?.product;
  if (!p) return { title: 'Product not found', robots: { index: false } };
  return buildMetadata({
    title: p.metaTitle || `${p.name} (${p.composition}) | ${p.dosageForm.name}`,
    description: p.metaDescription || `${p.name}: ${p.composition}. ${p.dosageForm.name} in the ${p.division.name} division by ${SITE_NAME}. WHO-GMP manufactured.`,
    path: `/products/${p.slug}`, image: p.imageUrl,
  });
}

export default async function ProductPage({ params }: P) {
  const { slug } = await params;
  const g = await graph.product(slug);
  if (!g) notFound();
  const p = g.product;
  const path = `/products/${p.slug}`;
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Products', path: '/products' }, { name: p.name, path }];
  const rows: [string, React.ReactNode][] = [
    ['Composition', p.composition], ['Strength', p.strength || '-'], ['Dosage form', p.dosageForm.name],
    ['Dosage form link', <Link key="f" className="link-u font-medium text-accent" href={paths.form(p.dosageForm.slug)}>All {p.dosageForm.name} products</Link>],
    ...(p.therapeuticCategory ? ([['Therapeutic category', <Link key="c" className="link-u font-medium text-accent" href={paths.category(p.therapeuticCategory.slug)}>{p.therapeuticCategory.name}</Link>]] as [string, React.ReactNode][]) : []),
    ['Division', <Link key="d" className="link-u font-medium text-accent" href={`/divisions/${p.division.slug}`}>{p.division.name}</Link>],
    ['Packing', p.packing ?? '-'], ['MRP', formatMrp(p.mrp) ?? 'On request'], ['Indications', p.indications ?? '-'], ['Quality', p.whoGmpNotes ?? 'Manufactured in a WHO-GMP certified facility'],
  ];
  // Answers come only from the product record; admin-entered FAQs replace them.
  const mrp = formatMrp(p.mrp);
  const faq = p.faq?.length ? p.faq : [
    { q: `What is the composition of ${p.name}?`, a: `${p.name} contains ${p.composition}. It is supplied as ${p.dosageForm.name.toLowerCase()}${p.packing ? ` in ${p.packing} packing` : ''}.` },
    ...(p.indications ? [{ q: `What is ${p.name} used for?`, a: p.indications }] : []),
    ...(mrp ? [{ q: `What is the MRP of ${p.name}?`, a: `The listed MRP of ${p.name} is ${mrp}${p.packing ? ` for ${p.packing}` : ''}. Ask for the current price list before ordering, because prices can change.` }] : []),
    { q: `Can I get a PCD franchise for ${p.name}?`, a: `${p.name} is part of the ${p.division.name} division. Send your district and drug licence details to check whether the territory is open.` },
  ];
  const drug = {
    '@type': ['Product', 'Drug'], name: p.name, url: abs(path), description: p.indications || p.composition,
    image: p.imageUrl || undefined, brand: { '@type': 'Brand', name: SITE_NAME }, manufacturer: { '@id': `${abs('')}/#org` },
    activeIngredient: p.molecules.map((m) => m.name).join(', ') || p.composition, dosageForm: p.dosageForm.name, category: p.division.name,
    ...(p.mrp ? { offers: { '@type': 'Offer', priceCurrency: 'INR', price: String(p.mrp), availability: 'https://schema.org/InStock', url: abs(path) } } : {}),
  };
  return (
    <>
      <JsonLd data={[breadcrumbLd(crumbs), drug, faqLd(faq)]} />
      <header className="page-hero theme-dark">
        <AuroraBackground />
        <div className="container-x grid items-center gap-10 pb-16 pt-32 sm:pt-40 lg:grid-cols-[1.3fr_1fr] lg:pb-24">
          <div className="min-w-0">
            <Breadcrumbs items={crumbs} bare className="hero-in mb-7" />
            <div className="hero-in mb-5 flex flex-wrap gap-2" style={{ '--d': '60ms' } as CSSProperties}>
              <Badge tone="outline" className="!border-[var(--hair)] !bg-[rgb(255_255_255/0.04)] !px-3.5 !py-1.5">{p.division.name}</Badge>
              <Badge tone="lime">WHO-GMP</Badge>
              <Badge tone="outline" className="!border-[var(--hair)] !bg-[rgb(255_255_255/0.04)] !px-3.5 !py-1.5">{p.dosageForm.name}</Badge>
            </div>
            <h1 className="t-page hero-in text-ink" style={{ '--d': '120ms' } as CSSProperties}>{p.name}</h1>
            <p className="t-lede hero-in mt-5 max-w-xl" style={{ '--d': '260ms' } as CSSProperties}>{p.composition}</p>
            {p.molecules.length > 0 && (
              <ul className="hero-in mt-6 flex flex-wrap gap-2" style={{ '--d': '340ms' } as CSSProperties} aria-label="Active molecules">
                {p.molecules.map((m) => <li key={m.slug}><Link className="chip !border-[var(--hair)] !bg-[rgb(255_255_255/0.04)]" href={`/molecules/${m.slug}`}><span className="serif text-base">{m.name}</span></Link></li>)}
              </ul>
            )}
          </div>
          <div className="hero-in relative mx-auto aspect-square w-full max-w-[24rem]" style={{ '--d': '240ms' } as CSSProperties}>
            {p.imageUrl?.startsWith("http") ? <Image src={p.imageUrl} alt={p.name} width={640} height={640} priority className="relative h-full w-full rounded-[2rem] object-contain" /> : (
              <>
                <svg viewBox="0 0 200 200" className="absolute inset-0 h-full w-full text-lime opacity-25" fill="none" stroke="currentColor" strokeWidth=".3" aria-hidden><circle cx="100" cy="100" r="96" strokeDasharray="1 3" /><circle cx="100" cy="100" r="70" /></svg>
                <div className="parallax-a absolute inset-0"><MoleculeArt seed={p.slug} animate="spin" labelled title={`${p.name} molecular structure (illustrative)`} className="absolute inset-[8%] h-[84%] w-[84%] text-ink drop-shadow-[0_0_36px_rgb(187_253_106/0.22)]" /></div>
              </>
            )}
          </div>
        </div>
      </header>
      <article className="container-x grid gap-10 py-12 sm:py-16 lg:grid-cols-[1fr_22rem] lg:gap-14">
        <div className="min-w-0">
          <SectionHeader eyebrow="Specification" title="Product *details*" />
          <Reveal className="mt-8">
            <table className="spec">
              <caption className="sr-only">{p.name} specifications</caption>
              <tbody>{rows.map(([k, v]) => <tr key={k}><th scope="row">{k}</th><td>{v}</td></tr>)}</tbody>
            </table>
          </Reveal>
          {p.molecules.length > 0 && (
            <Reveal className="mt-12">
              <h2 className="text-xl font-semibold tracking-[-0.02em]">Active molecules</h2>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">{p.molecules.map((m) => (
                <li key={m.slug}><Link href={`/molecules/${m.slug}`} className="mrow card flex items-center gap-4 p-4">
                  <MoleculeArt seed={m.slug} className="glyph h-12 w-12 shrink-0 text-ink" /><span className="serif text-2xl text-ink">{m.name}</span><Arrow />
                </Link></li>))}</ul>
            </Reveal>
          )}
        </div>
        <aside className="min-w-0" aria-label="Enquiry">
          <div className="rail card relative overflow-hidden p-6">
            <div aria-hidden className="absolute -right-10 -top-10 h-36 w-36 rounded-full bg-[radial-gradient(closest-side,rgb(187_253_106/0.35),transparent)]" />
            <p className="eyebrow">Trade enquiry</p>
            <p className="num mt-4 text-4xl font-medium text-ink">{formatMrp(p.mrp) ?? 'On request'}</p>
            <p className="text-sm text-muted">{p.mrp ? 'Maximum retail price' : 'Price list shared on enquiry'}{p.packing ? ` · ${p.packing}` : ''}</p>
            <div className="mt-6 grid gap-3">
              <InquiryButton type="PRICE_LIST" productSlug={p.slug} productName={p.name} className={buttonClass('primary', 'lg', 'w-full')}>Enquire about this product</InquiryButton>
              <a href={waLink(`Hello, I want to enquire about ${p.name}.`)} rel="noopener" className={buttonClass('ghost', 'lg', 'w-full')}>Chat on WhatsApp</a>
            </div>
            <ul className="mt-6 space-y-2.5 border-t border-border pt-5 text-sm text-ink-2">
              {['WHO-GMP certified plant', 'Batch documentation with every dispatch', 'Low minimum order'].map((t) => <li key={t} className="flex gap-2.5"><svg className="mt-0.5 h-4 w-4 shrink-0 text-accent" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="m4 10.500 4 4 8-9" /></svg>{t}</li>)}
            </ul>
          </div>
        </aside>
      </article>
      <Section eyebrow="Answers" title={`${p.name}: common *questions*`}><div className="max-w-3xl"><FaqList faq={faq} /></div></Section>
      <ProductRail eyebrow="Same molecule" title={`More products with *${p.molecules.map((m) => m.name).join(' + ') || 'this molecule'}*`} items={g.sameMolecule} tone="alt" more={p.molecules[0] && { href: paths.molecule(p.molecules[0].slug), label: `All ${p.molecules[0].name} formulations` }} />
      <ProductRail eyebrow="Other dosage forms" title="Same molecule, *different form*" items={g.otherForms} />
      <ProductRail eyebrow={p.dosageForm.name} title={`More *${p.dosageForm.name}* products`} items={g.sameDosageForm} tone="alt" more={{ href: paths.form(p.dosageForm.slug), label: `All ${p.dosageForm.name} products` }} />
      <ProductRail eyebrow={p.division.name} title={`From the *${p.division.name}* division`} items={g.sameDivision} more={{ href: paths.division(p.division.slug), label: `Browse ${p.division.name}` }} />
      {p.therapeuticCategory && <ProductRail eyebrow="Same usage" title={`Used in *${p.therapeuticCategory.name}*`} items={g.sameCategory} tone="alt" more={{ href: paths.category(p.therapeuticCategory.slug), label: `All ${p.therapeuticCategory.name}` }} />}
      <ProductRail eyebrow="Featured" title="Featured *products*" items={g.featured} />
      <LinkCloud tone="alt" eyebrow="PCD franchise" title={`${p.name} PCD franchise by *state*`} items={g.states} href={(s) => paths.scope(paths.product(p.slug), s.slug)} suffix={`${p.name} PCD franchise`} all={{ href: '/pcd-pharma-franchise', label: 'All franchise states' }} />
    </>
  );
}
