import { notFound } from 'next/navigation';
import { api } from '@/lib/api';
import { abs } from '@/lib/site';
import { breadcrumbLd, buildMetadata, faqLd, JsonLd } from '@/lib/seo';
import Link from 'next/link';
import { FaqList, LocationMap, PageHeader, ProductGrid, SectionHeader } from '@/components/ui';
import { LeadForm } from '@/components/Inquiry';
import { graph, paths } from '@/lib/graph';
import { LocationHub, redirectAlias } from '@/components/LocationHub';
import { LinkCloud } from '@/components/Links';

export const revalidate = 300;
type P = { params: Promise<{ state: string; district: string }> };
const LABEL = { AVAILABLE: 'Available', LIMITED: 'Limited slots', TAKEN: 'Currently taken' } as const;

export async function generateStaticParams() { return []; }
export async function generateMetadata({ params }: P) {
  const { state, district } = await params;
  const r = await api.district(state, district);
  if (!r) return { title: 'District not found', robots: { index: false } };
  return buildMetadata({ title: `PCD Pharma Franchise in ${r.district.name}, ${r.state.name}`, description: (r.district.intro || `PCD pharma franchise opportunity in ${r.district.name}.`).slice(0, 155), path: `/pcd-pharma-franchise/${state}/${district}` });
}

export default async function DistrictPage({ params }: P) {
  const { state, district } = await params;
  const r = await api.district(state, district);
  if (!r) { await redirectAlias(state, district); notFound(); }
  const hub = await graph.location(state, district);
  const { district: d, state: s } = r;
  const path = `/pcd-pharma-franchise/${s.slug}/${d.slug}`;
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'PCD Pharma Franchise', path: '/pcd-pharma-franchise' }, { name: s.name, path: `/pcd-pharma-franchise/${s.slug}` }, { name: d.name, path }];
  const faq = d.faq?.length ? d.faq : [
    { q: `Is a PCD pharma franchise available in ${d.name}?`, a: `${d.name}, ${s.name}: ${LABEL[d.availability].toLowerCase()}. Send an enquiry and we confirm within 24 hours.` },
    { q: `What do I get as the ${d.name} partner?`, a: `Exclusive rights for ${d.name}, access to 500+ WHO-GMP formulations, a marketing kit and a dedicated manager.` },
  ];
  return (
    <>
      <JsonLd data={[breadcrumbLd(crumbs), {
        '@type': ['LocalBusiness', 'ProfessionalService'], name: `Salvus Pharma PCD Franchise ${d.name}`, url: abs(path),
        areaServed: [{ '@type': 'AdministrativeArea', name: d.name }, ...d.cities.map((c) => ({ '@type': 'City', name: c.name }))],
        address: { '@type': 'PostalAddress', addressRegion: s.name, addressCountry: 'IN' }, parentOrganization: { '@id': `${abs('/')}#org` },
      }, faqLd(faq)]} />
      <PageHeader crumbs={crumbs} title={`PCD pharma franchise in *${d.name}*, ${s.name}`} lead={d.intro}
        aside={<div className="mx-auto w-full max-w-xs"><LocationMap slug={s.slug} label={`${d.name}, ${s.name}`} className="text-ink" /></div>}>
        <p className="avail" data-s={d.availability}><i aria-hidden />Territory: {LABEL[d.availability]}</p>
      </PageHeader>
      <div className="container-x grid gap-10 py-14 sm:py-20 lg:grid-cols-[1fr_24rem] lg:gap-14">
        <div className="min-w-0 space-y-16">
          {d.cities.length > 0 && (
            <section><SectionHeader eyebrow="Coverage" title="Cities *covered*" className="mb-6" />
              <ul className="flex flex-wrap gap-2.5">{d.cities.map((c) => <li key={c.slug}><Link href={paths.city(s.slug, d.slug, c.slug)} className="chip"><svg className="h-3.5 w-3.5 text-accent" viewBox="0 0 24 24" fill="currentColor" aria-hidden><circle cx="12" cy="12" r="5" /></svg>{c.name}<span className="sr-only"> PCD pharma franchise</span></Link></li>)}</ul></section>
          )}
          {r.featuredProducts.length > 0 && <section><SectionHeader eyebrow="Best sellers" title="Popular products in *this territory*" className="mb-8" /><ProductGrid items={r.featuredProducts} className="lg:!grid-cols-2" /></section>}
          <section><SectionHeader eyebrow="Answers" title={`${d.name} franchise *FAQ*`} className="mb-6" /><FaqList faq={faq} /></section>
        </div>
        <aside className="min-w-0" aria-label="Enquiry">
          <div className="rail card p-6 shadow-[var(--shadow-md)]">
            {d.availability !== 'TAKEN' ? (<><p className="avail mb-4" data-s={d.availability}><i aria-hidden />{LABEL[d.availability]}</p><h2 className="mb-5 text-2xl font-semibold tracking-[-0.03em]">Claim {d.name}</h2><LeadForm type="FRANCHISE" state={s.name} district={d.name} /></>) : (
              <><p className="avail mb-4" data-s="TAKEN"><i aria-hidden />Currently taken</p><h2 className="text-2xl font-semibold tracking-[-0.03em]">{d.name} is allotted</h2><p className="mt-2 text-sm text-ink-2">Nearby districts in {s.name} may still be open.</p><Link href={`/pcd-pharma-franchise/${s.slug}`} className="btn btn-primary mt-5">See {s.name} districts</Link></>)}
          </div>
        </aside>
      </div>
      {hub && <LocationHub g={hub} />}
    </>
  );
}
