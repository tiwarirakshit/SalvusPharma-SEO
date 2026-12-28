import Link from 'next/link';
import terms from '@/content/glossary.json';
import { abs } from '@/lib/site';
import { breadcrumbLd, buildMetadata, JsonLd } from '@/lib/seo';
import { PageHeader } from '@/components/ui';

interface Term { slug: string; term: string; fullForm: string; definition: string; hi: string; link?: string }
const TERMS = (terms as Term[]).slice().sort((a, b) => a.term.localeCompare(b.term, 'en', { sensitivity: 'base' }));
export const metadata = buildMetadata({ title: 'Pharma Full Forms and Glossary: PCD, PTR, PTS, DPCO, COPP', description: 'Pharma trade terms and full forms explained in plain English and Hindi: PCD, PTR, PTS, MRP, NPPA, DPCO, CDSCO, GMP, COPP, HSN, drug schedules and more.', path: '/glossary' });

export default function Glossary() {
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Glossary', path: '/glossary' }];
  const letters = [...new Set(TERMS.map((t) => t.term[0].toUpperCase()))];
  return (
    <>
      <JsonLd data={[breadcrumbLd(crumbs), {
        '@type': 'DefinedTermSet', '@id': `${abs('/glossary')}#set`, name: 'Pharma trade glossary', url: abs('/glossary'),
        hasDefinedTerm: TERMS.map((t) => ({ '@type': 'DefinedTerm', name: t.term, alternateName: t.fullForm || undefined, description: t.definition, url: `${abs('/glossary')}#${t.slug}` })),
      }]} />
      <PageHeader crumbs={crumbs} title="Pharma full forms and *glossary*" lead="Trade, licence and quality terms used by pharma distributors in India, explained in plain English with the Hindi meaning." badge={`${TERMS.length} terms`} />
      <div className="container-x py-12 sm:py-16">
        <nav aria-label="Letters" className="chips-row mb-10">{letters.map((l) => <a key={l} href={`#l-${l}`} className="chip">{l}</a>)}</nav>
        {letters.map((l) => (
          <section key={l} id={`l-${l}`} className="mb-12 scroll-mt-28">
            <h2 className="mb-4 text-2xl font-semibold text-ink">{l}</h2>
            <dl className="grid gap-4 md:grid-cols-2">
              {TERMS.filter((t) => t.term[0].toUpperCase() === l).map((t) => (
                <div key={t.slug} id={t.slug} className="card scroll-mt-28 p-6">
                  <dt className="text-lg font-semibold text-ink">{t.term}{t.fullForm && <span className="font-normal text-ink-2">: {t.fullForm}</span>}</dt>
                  <dd className="mt-2 text-ink-2">{t.definition}</dd>
                  <dd className="mt-2 text-sm text-muted" lang="hi">{t.hi}</dd>
                  {t.link && <dd className="mt-3 text-sm"><Link href={t.link} className="link-u font-semibold text-accent">Read more<span className="sr-only"> about {t.term}</span> &rarr;</Link></dd>}
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>
    </>
  );
}
