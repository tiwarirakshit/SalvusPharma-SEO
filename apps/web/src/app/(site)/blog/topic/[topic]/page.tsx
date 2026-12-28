import Link from 'next/link';
import { notFound } from 'next/navigation';
import { api } from '@/lib/api';
import { abs } from '@/lib/site';
import { breadcrumbLd, buildMetadata, JsonLd } from '@/lib/seo';
import { TOPICS, topicBySlug } from '@/lib/topics';
import { Arrow, CtaBand, EmptyState, PageHeader, Section, buttonClass } from '@/components/ui';
import { InquiryButton } from '@/components/Inquiry';
import { GuideGrid } from '@/components/Guides';

export const revalidate = 300;
type P = { params: Promise<{ topic: string }> };
export const generateStaticParams = () => TOPICS.map((t) => ({ topic: t.slug }));
export async function generateMetadata({ params }: P) {
  const t = topicBySlug((await params).topic);
  if (!t) return { title: 'Topic not found', robots: { index: false } };
  return buildMetadata({ title: t.title, description: t.description, path: `/blog/topic/${t.slug}` });
}

export default async function TopicHub({ params }: P) {
  const t = topicBySlug((await params).topic);
  if (!t) notFound();
  const items = (await api.posts({ topic: t.slug, limit: 100 }))?.items ?? [];
  const en = items.filter((p) => p.lang === 'en');
  const hi = items.filter((p) => p.lang === 'hi');
  const path = `/blog/topic/${t.slug}`;
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Guides', path: '/blog' }, { name: t.name, path }];
  return (
    <>
      <JsonLd data={[breadcrumbLd(crumbs), {
        '@type': 'CollectionPage', name: t.title, description: t.description, url: abs(path),
        mainEntity: { '@type': 'ItemList', numberOfItems: items.length, itemListElement: items.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: abs(`/blog/${p.slug}`), name: p.title })) },
      }]} />
      <PageHeader crumbs={crumbs} title={`${t.name} *guides*`} lead={t.lead} badge={`${items.length} guides`} />
      <div className="container-x pt-12"><nav aria-label="Guide topics" className="chips-row">{TOPICS.map((x) => <Link key={x.slug} href={`/blog/topic/${x.slug}`} className="chip" aria-current={x.slug === t.slug ? 'true' : undefined}>{x.short}</Link>)}</nav></div>
      <Section eyebrow="Guides" title={`All *${t.short}* guides`}>{en.length ? <GuideGrid items={en} /> : <EmptyState title="Guides in preparation">Guides on this topic are being written.</EmptyState>}</Section>
      {hi.length > 0 && <Section tone="alt" eyebrow="Hindi" title="हिंदी *गाइड*"><GuideGrid items={hi} /></Section>}
      <CtaBand title="Have a *question*?" lede="Tell us your district or product and we will reply."><InquiryButton type="CONTACT" className={buttonClass('lime', 'lg')}>Ask the team <Arrow /></InquiryButton></CtaBand>
    </>
  );
}
