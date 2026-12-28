import { notFound } from 'next/navigation';
import { abs, SITE_NAME } from '@/lib/site';
import { breadcrumbLd, buildMetadata, faqLd, JsonLd } from '@/lib/seo';
import { graph, paths } from '@/lib/graph';
import { FaqList, LocationMap, PageHeader, Section } from '@/components/ui';
import { LeadForm } from '@/components/Inquiry';
import { LinkCloud } from '@/components/Links';
import { LocationHub, redirectAlias } from '@/components/LocationHub';

export const revalidate = 300;
export const dynamicParams = true;
type P = { params: Promise<{ state: string; district: string; city: string }> };

export async function generateStaticParams() { return []; }
export async function generateMetadata({ params }: P) {
  const { state, district, city } = await params;
  const g = await graph.city(state, district, city);
  if (!g) return { title: 'City not found', robots: { index: false } };
  return buildMetadata({
    title: g.city.name === g.district!.name ? `PCD Pharma Franchise in ${g.city.name} City, ${g.state.name}` : `PCD Pharma Franchise in ${g.city.name}, ${g.district!.name}`,
    description: `PCD pharma franchise and third-party manufacturing in ${g.city.name}, ${g.district!.name} district, ${g.state.name}. WHO-GMP range, exclusive territory rights, low MOQ.`.slice(0, 158),
    path: paths.city(g.state.slug, g.district!.slug, g.city.slug),
  });
}

export default async function CityPage({ params }: P) {
  const { state, district, city } = await params;
  const g = await graph.city(state, district, city);
  if (!g) { await redirectAlias(state, district, city); notFound(); }
  const d = g.district!;
  const path = paths.city(g.state.slug, d.slug, g.city.slug);
  const crumbs = [
    { name: 'Home', path: '/' }, { name: 'PCD Pharma Franchise', path: '/pcd-pharma-franchise' },
    { name: g.state.name, path: paths.state(g.state.slug) }, { name: d.name, path: paths.district(g.state.slug, d.slug) }, { name: g.city.name, path },
  ];
  const faq = [
    { q: `Is a PCD pharma franchise available in ${g.city.name}?`, a: `${g.city.name} falls under the ${d.name} district territory in ${g.state.name}. Send an enquiry and we confirm availability within 24 hours.` },
    { q: `Which district territory does ${g.city.name} belong to?`, a: `${g.city.name} is covered by the ${d.name} district franchise. Rights are allotted per district, so a ${d.name} partner serves ${g.city.name} and nearby towns.` },
    { q: `What products can I sell in ${g.city.name}?`, a: `The full ${SITE_NAME} range across all divisions, dosage forms and therapeutic categories, including products listed below.` },
  ];
  const lead = g.city.intro || `${g.city.name} is part of the ${d.name} district territory in ${g.state.name}. ${SITE_NAME} partners here get the full WHO-GMP range, marketing support and exclusive district rights. Territory status: ${d.availability.toLowerCase()}.`;
  return (
    <>
      <JsonLd data={[breadcrumbLd(crumbs), faqLd(faq), {
        '@type': ['LocalBusiness', 'ProfessionalService'], name: `${SITE_NAME} PCD Franchise ${g.city.name}`, url: abs(path),
        areaServed: { '@type': 'City', name: g.city.name, containedInPlace: { '@type': 'AdministrativeArea', name: d.name } },
        address: { '@type': 'PostalAddress', addressLocality: g.city.name, addressRegion: g.state.name, addressCountry: 'IN' }, parentOrganization: { '@id': `${abs('/')}#org` },
      }]} />
      <PageHeader crumbs={crumbs} title={`PCD pharma franchise in *${g.city.name}*`} lead={lead} badge={`${d.name}, ${g.state.name}`}
        aside={<div className="mx-auto w-full max-w-xs"><LocationMap slug={g.state.slug} label={`${g.city.name}, ${g.state.name}`} className="text-ink" /></div>} />
      <Section eyebrow="Enquire" title={`Claim ${d.name} territory from *${g.city.name}*`}><div className="max-w-xl"><LeadForm type="FRANCHISE" state={g.state.name} district={d.name} /></div></Section>
      <LinkCloud tone="alt" eyebrow="Same district" title={`Other cities in *${d.name}*`} items={g.siblingCities} href={(c) => paths.city(g.state.slug, d.slug, c.slug)} suffix="PCD franchise" all={{ href: paths.district(g.state.slug, d.slug), label: `${d.name} district page` }} />
      <LocationHub g={g} />
      <Section tone="alt" eyebrow="Answers" title={`${g.city.name} franchise *FAQ*`}><div className="max-w-3xl"><FaqList faq={faq} /></div></Section>
    </>
  );
}
