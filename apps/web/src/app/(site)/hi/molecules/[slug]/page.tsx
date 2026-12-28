import Link from 'next/link';
import { notFound } from 'next/navigation';
import { api } from '@/lib/api';
import { abs } from '@/lib/site';
import { graph, paths } from '@/lib/graph';
import { breadcrumbLd, buildMetadata, faqLd, JsonLd } from '@/lib/seo';
import { FaqList, PageHeader, ProductGrid, Section } from '@/components/ui';
import { Block, Bullets } from '@/components/Monograph';
import { SourceList } from '@/components/Guides';

export const revalidate = 300;
type P = { params: Promise<{ slug: string }> };
export async function generateStaticParams() { return ((await graph.index())?.hindiMolecules ?? []).map((slug) => ({ slug })); }
export async function generateMetadata({ params }: P) {
  const m = await api.molecule((await params).slug);
  const hi = m?.monograph?.hi;
  if (!m || !hi) return { title: 'Page not found', robots: { index: false } };
  const path = `/hi/molecules/${m.slug}`;
  return buildMetadata({ title: hi.title, description: hi.description.slice(0, 155), path, locale: 'hi_IN', languages: { 'en-IN': abs(paths.molecule(m.slug)), 'hi-IN': abs(path), 'x-default': abs(paths.molecule(m.slug)) } });
}

export default async function HindiMolecule({ params }: P) {
  const m = await api.molecule((await params).slug);
  const hi = m?.monograph?.hi;
  if (!m || !hi) notFound();
  const path = `/hi/molecules/${m.slug}`;
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'हिंदी', path: '/hi' }, { name: hi.name, path }];
  return (
    <div lang="hi">
      <JsonLd data={[breadcrumbLd(crumbs), { '@type': 'MedicalWebPage', name: hi.title, url: abs(path), description: hi.description, inLanguage: 'hi', about: { '@type': 'Drug', name: m.name, alternateName: hi.name }, publisher: { '@id': `${abs('')}/#org` } }, faqLd(hi.faq)]} />
      <PageHeader crumbs={crumbs} title={hi.title} lead={hi.description} badge={m.name} />
      <Section>
        <div className="grid gap-5 md:grid-cols-2">
          <Block title={`${hi.name} किस काम आती है?`}><Bullets items={hi.uses} /></Block>
          <Block title="यह कैसे काम करती है?"><p>{hi.howItWorks}</p></Block>
          <Block title="साइड इफेक्ट"><Bullets items={hi.sideEffects} /></Block>
          <Block title="सावधानियां"><Bullets items={hi.precautions} /></Block>
        </div>
        <p className="mt-6 max-w-[68ch] text-sm text-muted">यह सामान्य जानकारी है, डॉक्टर की सलाह नहीं। दवा हमेशा रजिस्टर्ड डॉक्टर की सलाह से ही लें। <Link className="link-u font-semibold text-accent" href={paths.molecule(m.slug)} hrefLang="en" lang="en">Read in English</Link></p>
        <SourceList sources={m.monograph?.sources} title="स्रोत" />
      </Section>
      <Section tone="alt" title="अक्सर पूछे जाने वाले *सवाल*"><div className="max-w-3xl"><FaqList faq={hi.faq} /></div></Section>
      {m.products.length > 0 && <Section title={`${m.name} वाले *प्रोडक्ट*`}><ProductGrid items={m.products} /></Section>}
    </div>
  );
}
