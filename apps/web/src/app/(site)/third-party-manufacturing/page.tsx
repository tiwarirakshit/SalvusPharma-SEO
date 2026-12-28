import { breadcrumbLd, buildMetadata, faqLd, JsonLd } from '@/lib/seo';
import { Arrow, BentoGrid, FaqList, IconTile, PageHeader, Section, SectionHeader, SpotlightCard, Steps, buttonClass, type IconName } from '@/components/ui';
import Link from 'next/link';
import { LeadForm } from '@/components/Inquiry';
import { GuideSection } from '@/components/Guides';
import { api } from '@/lib/api';
import forms from '@/content/manufacturing-forms.json';

export const revalidate = 300;

export const metadata = buildMetadata({
  title: 'Third-Party Pharma Manufacturing in India | WHO-GMP Contract Manufacturer',
  description: 'Contract manufacturing of tablets, capsules, syrups, injectables and ointments in WHO-GMP certified plants with private-label and loan-licence options.',
  path: '/third-party-manufacturing',
});
const FAQ = [
  { q: 'What is third-party pharma manufacturing?', a: 'A manufacturer produces medicines under your brand name in its licensed facility while you handle marketing and sales.' },
  { q: 'What is the minimum order quantity?', a: 'MOQ depends on the dosage form. Share your requirement and we will quote within 24 hours.' },
  { q: 'Do you support product registration and packaging design?', a: 'Yes. We assist with artwork, packaging material sourcing and regulatory documentation.' },
];
const STEPS = [
  { t: 'Brief and quote', d: 'Share dosage form, composition and volume. We quote within 24 hours.' },
  { t: 'Formulation and samples', d: 'Development batches and stability data, reviewed with your team.' },
  { t: 'Artwork and registration', d: 'Packaging design, material sourcing and regulatory documents.' },
  { t: 'Manufacture and QC', d: 'Batches made in WHO-GMP plants with in-house QC and full traceability.' },
  { t: 'Dispatch', d: 'Packed under your brand and delivered with batch paperwork.' },
];
const OFFER: { icon: IconName; t: string; d: string }[] = [
  { icon: 'flask', t: 'Dosage forms', d: 'Tablets, capsules, oral liquids, dry syrups, ointments, injectables.' },
  { icon: 'shield', t: 'Quality', d: 'In-house QC lab, stability studies, batch traceability.' },
  { icon: 'doc', t: 'Support', d: 'Artwork, packaging, regulatory documents and fast turnaround.' },
];
export default async function Tpm() {
  const guides = (await api.posts({ topic: 'manufacturing', lang: 'en', limit: 9 }))?.items ?? [];
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Third-Party Manufacturing', path: '/third-party-manufacturing' }];
  return (
    <>
      <JsonLd data={[breadcrumbLd(crumbs), faqLd(FAQ), { '@type': 'Service', name: 'Third-party pharmaceutical manufacturing', provider: { '@id': 'https://salvuspharma.com/#org' }, areaServed: 'IN' }]} />
      <PageHeader crumbs={crumbs} badge="Private label and loan licence" title="Third-party pharma *manufacturing*" lead="Private-label and contract manufacturing in WHO-GMP certified facilities with strict QA/QC." art="tpm-hero">
        <div className="flex flex-wrap gap-3"><a href="#quote" className={buttonClass('lime', 'lg')}>Request a quote <Arrow /></a><a href="#process" className={buttonClass('ghost', 'lg')}>See the process</a></div>
      </PageHeader>
      <Section eyebrow="Capabilities" title="What we *offer*">
        <BentoGrid>{OFFER.map((o) => <SpotlightCard key={o.t} span="2x1" className="p-6"><IconTile name={o.icon} /><h3 className="mt-5 text-xl font-semibold tracking-[-0.02em] text-ink">{o.t}</h3><p className="mt-1.5 text-sm text-ink-2">{o.d}</p></SpotlightCard>)}</BentoGrid>
      </Section>
      <Section eyebrow="By dosage form" title="Choose a *dosage form*"><ul className="flex flex-wrap gap-2.5">{(forms as { slug: string; name: string }[]).map((f) => <li key={f.slug}><Link href={`/third-party-manufacturing/${f.slug}`} className="chip">{f.name}</Link></li>)}</ul></Section>
      <Section id="process" tone="alt" eyebrow="Process" title="From brief to *batch*"><div className="max-w-3xl"><Steps steps={STEPS} /></div></Section>
      <Section id="quote">
        <div className="grid items-start gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
          <SectionHeader eyebrow="Get started" title="Request a *quote*" lede="Tell us the product and volume. We reply within one business day." />
          <div className="card p-6 shadow-[var(--shadow-md)] sm:p-8"><LeadForm type="CONTACT" /></div>
        </div>
      </Section>
      <Section tone="alt" eyebrow="Answers" title="Manufacturing *FAQ*"><div className="max-w-3xl"><FaqList faq={FAQ} /></div></Section>
      <GuideSection items={guides} title="Manufacturing *guides*" more={{ href: '/blog/topic/manufacturing', label: 'All manufacturing guides' }} />
    </>
  );
}
