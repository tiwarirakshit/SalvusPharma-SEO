import Link from 'next/link';
import { api } from '@/lib/api';
import { abs } from '@/lib/site';
import { breadcrumbLd, buildMetadata, JsonLd } from '@/lib/seo';
import { EmptyState, IconTile, PageHeader, Section, stagger, type IconName } from '@/components/ui';

export const revalidate = 300;
export const metadata = buildMetadata({ title: 'Pharma Regulatory Hub: Licences, GMP & Compliance FAQs', description: 'Answers on drug licences, WHO-GMP, schedule M, GST and compliance for pharma franchise and manufacturing partners in India.', path: '/regulatory' });
const TOPICS: { icon: IconName; t: string }[] = [{ icon: 'doc', t: 'Drug licences' }, { icon: 'shield', t: 'WHO-GMP' }, { icon: 'flask', t: 'Schedule M' }, { icon: 'globe', t: 'GST and trade' }];
export default async function Regulatory() {
  const r = await api.posts({ type: 'REGULATORY_FAQ', lang: 'en', limit: 100 });
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Regulatory', path: '/regulatory' }];
  return (
    <>
      <JsonLd data={[breadcrumbLd(crumbs), { '@type': 'CollectionPage', name: 'Regulatory hub', url: abs('/regulatory'), mainEntity: { '@type': 'ItemList', itemListElement: (r?.items ?? []).map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: abs(`/blog/${p.slug}`), name: p.title })) } }]} />
      <PageHeader crumbs={crumbs} title="Regulatory *hub*" lead="Answer-first guides on licences, GMP and compliance for pharma businesses." art="regulatory-hero" />
      <div className="container-x -mt-10 relative z-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {TOPICS.map((t) => <div key={t.t} className="card flex items-center gap-3 p-4"><IconTile name={t.icon} className="!h-10 !w-10 !rounded-xl" /><span className="font-semibold text-ink">{t.t}</span></div>)}
      </div>
      <Section eyebrow="Guides" title="Compliance *answers*">
        <ul className="stagger grid gap-5 md:grid-cols-2">
          {r?.items.map((p, i) => (
            <li key={p.id} style={stagger(i)} className="card card-hover glow-border relative flex gap-5 p-6">
              <IconTile name="shield" className="shrink-0" />
              <div className="min-w-0"><h3 className="text-xl font-semibold tracking-[-0.025em] text-ink"><Link className="after:absolute after:inset-0" href={`/blog/${p.slug}`}>{p.title}</Link></h3><p className="mt-2 line-clamp-3 text-sm text-ink-2">{p.excerpt}</p><p className="num mt-4 text-xs text-muted">{p.readingMinutes} min read</p></div>
            </li>
          ))}
        </ul>
        {!r?.items.length && <EmptyState title="Guides in preparation">Regulatory guides are being prepared.</EmptyState>}
      </Section>
    </>
  );
}
