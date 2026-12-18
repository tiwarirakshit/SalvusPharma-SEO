import { breadcrumbLd, buildMetadata, JsonLd } from '@/lib/seo';
import Link from 'next/link';
import { Arrow, BentoGrid, CtaBand, IconTile, PageHeader, Section, SectionHeader, SpotlightCard, StatRow, buttonClass, type IconName } from '@/components/ui';
import { Reveal } from '@/components/motion';

export const metadata = buildMetadata({ title: 'About Salvus Pharma', description: 'Salvus Pharma is a WHO-GMP certified pharmaceutical manufacturer serving PCD franchise partners and third-party clients across India.', path: '/about' });
const VALUES: { icon: IconName; t: string; d: string }[] = [
  { icon: 'shield', t: 'Quality first', d: 'WHO-GMP systems documented from raw material to dispatch.' },
  { icon: 'users', t: 'Transparent partnerships', d: 'Territory, pricing and terms in writing from day one.' },
  { icon: 'truck', t: 'Reliable supply', d: 'Low minimums and dependable pan-India logistics.' },
  { icon: 'spark', t: 'Always launching', d: 'New formulations across divisions every quarter.' },
];
export default function About() {
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'About', path: '/about' }];
  return (
    <>
      <JsonLd data={[breadcrumbLd(crumbs), { '@type': 'AboutPage', name: 'About Salvus Pharma', url: 'https://salvuspharma.com/about' }]} />
      <PageHeader crumbs={crumbs} title="About Salvus *Pharma*" lead="Quality medicines, transparent partnerships and long-term growth for chemists, distributors and doctors." art="about-hero" />
      <div className="container-x -mt-10 relative z-10"><StatRow items={[{ n: 15, suffix: '+', label: 'Years manufacturing' }, { n: 500, suffix: '+', label: 'Formulations' }, { n: 8, label: 'Therapy divisions' }, { n: 100, suffix: '%', label: 'WHO-GMP production' }]} /></div>
      <Section>
        <div className="grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:gap-16">
          <SectionHeader eyebrow="Our story" title="Medicines you can *stand behind*" />
          <Reveal className="prose-s text-lg"><p>Salvus Pharma develops and manufactures branded generics across multiple therapeutic divisions. Our facilities follow WHO-GMP standards with documented quality systems at every stage from raw material to dispatch.</p><p>We partner with entrepreneurs through PCD pharma franchise and with brands through third-party manufacturing, giving both groups access to reliable supply, compliant documentation and responsive support.</p></Reveal>
        </div>
      </Section>
      <Section tone="alt" eyebrow="Principles" title="What we *stand for*">
        <BentoGrid>{VALUES.map((v) => <SpotlightCard key={v.t} span="3x1" className="p-7"><IconTile name={v.icon} /><h3 className="mt-5 text-xl font-semibold tracking-[-0.02em] text-ink">{v.t}</h3><p className="mt-1.5 text-ink-2">{v.d}</p></SpotlightCard>)}</BentoGrid>
      </Section>
      <CtaBand title="Build your business with *Salvus*" lede="Franchise rights or private-label manufacturing: let's talk.">
        <Link href="/pcd-pharma-franchise" className={buttonClass('lime', 'lg')}>PCD franchise <Arrow /></Link>
        <Link href="/third-party-manufacturing" className={buttonClass('ghost', 'lg')}>Third-party manufacturing</Link>
      </CtaBand>
    </>
  );
}
