import Link from 'next/link';
import { api } from '@/lib/api';
import { GuideSection } from '@/components/Guides';
import { breadcrumbLd, buildMetadata, faqLd, JsonLd } from '@/lib/seo';
import { Arrow, BentoGrid, EmptyState, FaqList, IconTile, PageHeader, Section, SectionHeader, SpotlightCard, StatRow, Steps, buttonClass, stagger, type IconName } from '@/components/ui';
import { Reveal } from '@/components/motion';
import { IndiaDots } from '@/components/home/IndiaDots';
import { TerritoryMap, type MapState } from '@/components/home/TerritoryMap';
import { CENTROIDS, MAP_H, MAP_W, project } from '@/components/home/india';
import { InquiryButton, LeadForm } from '@/components/Inquiry';

export const revalidate = 300;
export const metadata = buildMetadata({
  title: 'PCD Pharma Franchise in India: Monopoly Rights, Low Investment',
  description: 'Start a PCD pharma franchise with a WHO-GMP certified company. Exclusive district rights, 500+ products and full marketing support across all Indian states.',
  path: '/pcd-pharma-franchise',
});
const FAQ = [
  { q: 'What is a PCD pharma franchise?', a: 'PCD (Propaganda cum Distribution) is a franchise model where you market and distribute a manufacturer\'s branded medicines in an exclusive territory.' },
  { q: 'How much investment is required?', a: 'Investment is low and depends on the initial order. Contact us for the current minimum order value and territory availability.' },
  { q: 'Do you give monopoly rights?', a: 'Yes. Rights are allotted per district on availability, subject to agreement.' },
];

const BENEFITS: { icon: IconName; t: string; d: string }[] = [
  { icon: 'pin', t: 'Monopoly district rights', d: 'One partner per district, documented in your agreement.' },
  { icon: 'shield', t: 'WHO-GMP quality', d: 'Batch-level documentation on every dispatch.' },
  { icon: 'truck', t: 'Low minimum order', d: 'Start lean and scale with your territory.' },
  { icon: 'doc', t: 'Marketing kit', d: 'Visual aids, literature and brand material included.' },
  { icon: 'flask', t: '500+ formulations', d: 'Eight divisions, new launches every quarter.' },
  { icon: 'users', t: 'Dedicated manager', d: 'A named contact for orders and field support.' },
];
const STEPS = [
  { t: 'Apply', d: 'Share your state, district and experience. No paperwork at this stage.' },
  { t: 'Territory', d: 'We confirm availability within 24 hours and reserve your district.' },
  { t: 'Onboard', d: 'Agreement, drug licence and GST guidance, plus product selection.' },
  { t: 'Supply', d: 'Fast dispatch from our WHO-GMP plant and ongoing field support.' },
];

export default async function Franchise() {
  const [states, posts] = await Promise.all([api.states(), api.posts({ topic: 'pcd-franchise', lang: 'en', limit: 9 })]);
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'PCD Pharma Franchise', path: '/pcd-pharma-franchise' }];
  const mapStates: MapState[] = states.flatMap((s) => {
    const c = CENTROIDS[s.slug]; if (!c) return [];
    const [x, y] = project(c);
    return [{ slug: s.slug, name: s.name, districts: s.districtCount, x, y }];
  });
  const districts = states.reduce((a, s) => a + s.districtCount, 0);
  return (
    <>
      <JsonLd data={[breadcrumbLd(crumbs), faqLd(FAQ), { '@type': 'Service', name: 'PCD Pharma Franchise', provider: { '@id': 'https://salvuspharma.com/#org' }, areaServed: 'IN' }]} />
      <PageHeader crumbs={crumbs} badge="Territories open" live title="PCD pharma franchise in *India*" lead="Partner with Salvus Pharma for exclusive territory rights, a wide product portfolio and complete promotional support."
        aside={(
          <div className="mx-auto w-full max-w-sm" aria-hidden>
            <svg viewBox={`0 0 ${MAP_W} ${MAP_H}`} className="h-auto w-full text-ink opacity-70"><IndiaDots size={6} step={1.05} /></svg>
          </div>
        )}>
        <div className="flex flex-wrap items-center gap-3">
          <InquiryButton type="FRANCHISE" className={buttonClass('lime', 'lg')}>Get franchise details <Arrow /></InquiryButton>
          <a href="#territories" className={buttonClass('ghost', 'lg')}>Explore territories</a>
        </div>
      </PageHeader>
      <div className="container-x -mt-10 relative z-10"><StatRow items={[{ n: states.length, label: 'States open' }, { n: districts, suffix: '+', label: 'District territories' }, { n: 500, suffix: '+', label: 'Formulations' }, { n: 24, suffix: 'h', label: 'Territory confirmation' }]} /></div>

      <Section id="territories" eyebrow="Find your territory" title="Choose your *state*" lead="Select a state on the map or from the list to see district-wise availability.">
        {mapStates.length > 0 && <Reveal className="mb-12"><TerritoryMap states={mapStates}><IndiaDots size={5.5} step={0.6} /></TerritoryMap></Reveal>}
        <ul className="stagger grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {states.map((s, i) => <li key={s.id} style={stagger(i)}><Link href={`/pcd-pharma-franchise/${s.slug}`} className="mrow card flex items-center justify-between gap-3 p-4"><span className="flex items-center gap-3"><span className="pinbg"><svg className="h-4 w-4 text-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M12 21s7-5.600 7-11a7 7 0 1 0-14 0c0 5.400 7 11 7 11Z" /><circle cx="12" cy="10" r="2.500" /></svg></span><span className="font-semibold text-ink">{s.name}</span></span><span className="num text-xs text-muted">{s.districtCount} districts</span></Link></li>)}
        </ul>
        {!states.length && <EmptyState title="States load shortly">Territory data will appear here.</EmptyState>}
      </Section>

      <Section tone="alt" eyebrow="Why Salvus" title="Everything a *partner* needs">
        <BentoGrid>
          {BENEFITS.map((b) => (
            <SpotlightCard key={b.t} span="2x1" className="p-6"><IconTile name={b.icon} /><h3 className="mt-5 text-xl font-semibold tracking-[-0.02em] text-ink">{b.t}</h3><p className="mt-1.5 text-sm text-ink-2">{b.d}</p></SpotlightCard>
          ))}
        </BentoGrid>
      </Section>

      <Section eyebrow="How it works" title="From enquiry to first *order*"><div className="max-w-3xl"><Steps steps={STEPS} /></div></Section>

      <Section tone="alt" id="apply">
        <div className="grid items-start gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
          <div><SectionHeader eyebrow="Apply" title="Claim your *district*" lede="Tell us where you operate. We confirm availability within 24 hours." />
            <ul className="mt-8 space-y-3 text-ink-2">{['No joining fee at enquiry', 'Territory reserved while we process', 'Reply from a real person, not a bot'].map((t) => <li key={t} className="flex gap-3"><svg className="mt-1 h-4 w-4 shrink-0 text-accent" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="m4 10.500 4 4 8-9" /></svg>{t}</li>)}</ul></div>
          <div className="card p-6 shadow-[var(--shadow-md)] sm:p-8"><LeadForm type="FRANCHISE" /></div>
        </div>
      </Section>

      <Section eyebrow="Answers" title="Franchise *FAQ*"><div className="max-w-3xl"><FaqList faq={FAQ} /></div></Section>
      <GuideSection tone="alt" items={posts?.items ?? []} title="Franchise *guides*" more={{ href: '/blog/topic/pcd-franchise', label: 'All franchise guides' }} />
    </>
  );
}
