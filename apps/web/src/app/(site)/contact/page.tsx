import { breadcrumbLd, buildMetadata, JsonLd } from '@/lib/seo';
import { IconTile, PageHeader, type IconName } from '@/components/ui';
import { IndiaDots } from '@/components/home/IndiaDots';
import { LeadForm } from '@/components/Inquiry';
import { waLink } from '@/lib/site';

export const metadata = buildMetadata({ title: 'Contact Salvus Pharma', description: 'Contact Salvus Pharma for PCD franchise, price list and third-party manufacturing inquiries. Reach us by form or WhatsApp.', path: '/contact' });
const METHODS: { icon: IconName; t: string; v: string; href?: string }[] = [
  { icon: 'chat', t: 'WhatsApp', v: 'Fastest response', href: waLink() },
  { icon: 'pin', t: 'Franchise enquiries', v: 'Choose your territory', href: '/pcd-pharma-franchise' },
  { icon: 'clock', t: 'Response time', v: 'Within one business day' },
];
export default function Contact() {
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Contact', path: '/contact' }];
  return (
    <>
      <JsonLd data={[breadcrumbLd(crumbs), { '@type': 'ContactPage', name: 'Contact Salvus Pharma', url: 'https://salvuspharma.com/contact' }, { '@type': 'LocalBusiness', name: 'Salvus Pharma', url: 'https://salvuspharma.com', address: { '@type': 'PostalAddress', addressCountry: 'IN' } }]} />
      <PageHeader crumbs={crumbs} badge="We reply within one business day" live title="Let's *talk*" lead="Tell us what you need and our team will respond within one business day." />
      <div className="container-x -mt-10 relative z-10 grid gap-6 pb-20 lg:grid-cols-[1fr_1.25fr]">
        <div className="grid content-start gap-4">
          {METHODS.map((m) => {
            const inner = (<><IconTile name={m.icon} /><span className="min-w-0"><span className="block text-sm text-muted">{m.t}</span><span className="block truncate text-lg font-semibold tracking-[-0.02em] text-ink">{m.v}</span></span></>);
            return m.href ? <a key={m.t} href={m.href} {...(m.href.startsWith('http') ? { rel: 'noopener' } : {})} className="mrow card flex items-center gap-4 p-5">{inner}</a> : <div key={m.t} className="card flex items-center gap-4 p-5">{inner}</div>;
          })}
          <div className="card relative overflow-hidden p-5">
            <svg viewBox="0 0 470 500" className="absolute -right-10 -top-6 h-44 w-44 text-muted opacity-40" aria-hidden><IndiaDots size={11} step={1.4} /></svg>
            <p className="eyebrow">Pan-India</p><p className="mt-3 max-w-[16rem] text-ink-2">Franchise partners and clients across states, served from our WHO-GMP plant.</p>
          </div>
        </div>
        <div className="card p-6 shadow-[var(--shadow-md)] sm:p-8"><h2 className="mb-6 text-2xl font-semibold tracking-[-0.03em]">Send an inquiry</h2><LeadForm type="CONTACT" /></div>
      </div>
    </>
  );
}
