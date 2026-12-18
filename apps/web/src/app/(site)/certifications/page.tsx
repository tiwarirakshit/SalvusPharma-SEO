import { breadcrumbLd, buildMetadata, JsonLd, medicalWebPageLd } from '@/lib/seo';
import { IconTile, PageHeader, Section, TrustBar, stagger, type IconName } from '@/components/ui';

export const metadata = buildMetadata({ title: 'Certifications: WHO-GMP, ISO 9001, Drug Licence', description: 'Salvus Pharma quality certifications including WHO-GMP, ISO 9001:2015, FSSAI and state drug licences.', path: '/certifications' });
const BADGES: { t: string; d: string; icon: IconName }[] = [
  { t: 'WHO-GMP', d: 'World Health Organization Good Manufacturing Practice: consistent production controlled to quality standards.', icon: 'shield' },
  { t: 'ISO 9001:2015', d: 'Certified quality management system covering design, manufacture and distribution.', icon: 'doc' },
  { t: 'Drug Licence', d: 'State FDA approved licences for manufacture of listed dosage forms.', icon: 'flask' },
  { t: 'FSSAI', d: 'Food safety licence for nutraceutical and dietary supplement lines.', icon: 'spark' },
  { t: 'Schedule M', d: 'Compliance with revised Schedule M good manufacturing practices.', icon: 'shield' },
  { t: 'GST registered', d: 'Fully registered and invoice-compliant for pan-India trade.', icon: 'globe' },
];
export default function Certs() {
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Certifications', path: '/certifications' }];
  return (
    <>
      <JsonLd data={[breadcrumbLd(crumbs), medicalWebPageLd('Certifications', '/certifications', 'Quality certifications of Salvus Pharma')]} />
      <PageHeader crumbs={crumbs} title="Quality and *certifications*" lead="Our manufacturing partners and plants operate under internationally recognised quality systems." art="certs-hero" />
      <TrustBar />
      <Section eyebrow="Credentials" title="What these *mean*">
        <dl className="stagger grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {BADGES.map((b, i) => (
            <div key={b.t} style={stagger(i)} className="card card-hover glow-border relative overflow-hidden p-7">
              <div aria-hidden className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-[radial-gradient(closest-side,rgb(187_253_106/0.3),transparent)]" />
              <IconTile name={b.icon} />
              <dt className="mt-6 text-2xl font-semibold tracking-[-0.03em] text-ink">{b.t}</dt>
              <dd className="mt-2 text-sm text-ink-2">{b.d}</dd>
            </div>
          ))}
        </dl>
      </Section>
    </>
  );
}
