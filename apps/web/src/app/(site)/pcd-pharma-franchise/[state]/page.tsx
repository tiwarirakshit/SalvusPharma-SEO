import Link from 'next/link';
import { notFound } from 'next/navigation';
import { api } from '@/lib/api';
import { abs } from '@/lib/site';
import { breadcrumbLd, buildMetadata, faqLd, JsonLd } from '@/lib/seo';
import { Arrow, FaqList, LocationMap, PageHeader, SectionHeader, stagger } from '@/components/ui';
import { CountUp } from '@/components/motion';
import { LeadForm } from '@/components/Inquiry';
import { graph } from '@/lib/graph';
import { LocationHub, redirectAlias } from '@/components/LocationHub';

export const revalidate = 300;
type P = { params: Promise<{ state: string }> };
export async function generateStaticParams() { return (await api.states()).map((s) => ({ state: s.slug })); }
export async function generateMetadata({ params }: P) {
  const s = await api.state((await params).state);
  if (!s) return { title: 'State not found', robots: { index: false } };
  return buildMetadata({ title: `PCD Pharma Franchise in ${s.name}: District-wise Availability`, description: (s.intro || `Start a PCD pharma franchise in ${s.name} with monopoly district rights.`).slice(0, 155), path: `/pcd-pharma-franchise/${s.slug}` });
}

export default async function StatePage({ params }: P) {
  const slug = (await params).state;
  const s = await api.state(slug);
  if (!s) { await redirectAlias(slug); notFound(); }
  const hub = await graph.location(s.slug);
  const path = `/pcd-pharma-franchise/${s.slug}`;
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'PCD Pharma Franchise', path: '/pcd-pharma-franchise' }, { name: s.name, path }];
  const faq = [
    { q: `How do I start a PCD pharma franchise in ${s.name}?`, a: `Send an enquiry for ${s.name} with your preferred district. We confirm availability within 24 hours, then share the agreement, licence guidance and product list.` },
    { q: `Do you give monopoly rights in ${s.name}?`, a: `Yes. Rights in ${s.name} are allotted per district on availability, with one partner per district, subject to agreement.` },
    { q: `Which districts of ${s.name} are covered?`, a: `${s.districts.length} districts are listed on this page. Open a district page to see availability, cities covered and popular products.` },
  ];
  return (
    <>
      <JsonLd data={[breadcrumbLd(crumbs), faqLd(faq), { '@type': ['LocalBusiness', 'ProfessionalService'], name: `Salvus Pharma PCD Franchise ${s.name}`, url: abs(path), areaServed: { '@type': 'State', name: s.name }, parentOrganization: { '@id': `${abs('/')}#org` }, description: s.intro }]} />
      <PageHeader crumbs={crumbs} badge={`${s.districts.length} districts`} live title={`PCD pharma franchise in *${s.name}*`} lead={s.intro}
        aside={<div className="mx-auto w-full max-w-xs"><LocationMap slug={s.slug} label={s.name} className="text-ink" /></div>} />
      <div className="container-x -mt-10 relative z-10 grid gap-px overflow-hidden rounded-[var(--radius-lg)] border border-border bg-border sm:grid-cols-3">
        {[[s.districts.length, '', 'District territories'], [24, 'h', 'Availability reply'], [500, '+', 'Formulations to promote']].map(([n, suf, l]) => (
          <div key={String(l)} className="bg-surface px-6 py-6"><p className="num text-4xl font-medium text-ink"><CountUp value={Number(n)} suffix={String(suf)} /></p><p className="mt-1 text-sm text-muted">{l}</p></div>
        ))}
      </div>
      <div className="container-x grid gap-10 py-14 sm:py-20 lg:grid-cols-[1fr_24rem] lg:gap-14">
        <div className="min-w-0 space-y-16">
          <section aria-labelledby="dist">
            <SectionHeader eyebrow="Territories" title={`Districts in *${s.name}*`} className="mb-8" />
            <h2 id="dist" className="sr-only">Districts in {s.name}</h2>
            <ul className="stagger grid gap-3 sm:grid-cols-2">
              {s.districts.map((d, i) => <li key={d.id} style={stagger(i)}><Link className="dist mrow card" href={`${path}/${d.slug}`}><span className="pinbg"><svg className="pin h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M12 21s7-5.600 7-11a7 7 0 1 0-14 0c0 5.400 7 11 7 11Z" /><circle cx="12" cy="10" r="2.500" /></svg></span><span className="flex-1 font-medium text-ink">{d.name}</span><Arrow /></Link></li>)}
            </ul>
          </section>
          <section><SectionHeader eyebrow="Answers" title={`${s.name} franchise *FAQ*`} className="mb-6" /><FaqList faq={faq} /></section>
        </div>
        <aside className="min-w-0" aria-label="Enquiry"><div className="rail card p-6 shadow-[var(--shadow-md)]"><p className="eyebrow">Enquire</p><h2 className="mt-3 mb-5 text-2xl font-semibold tracking-[-0.03em]">Franchise in {s.name}</h2><LeadForm type="FRANCHISE" state={s.name} /></div></aside>
      </div>
      {hub && <LocationHub g={hub} />}
    </>
  );
}
