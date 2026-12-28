import Link from 'next/link';
import { notFound } from 'next/navigation';
import data from '@/content/manufacturing-forms.json';
import { api } from '@/lib/api';
import { abs } from '@/lib/site';
import { breadcrumbLd, buildMetadata, faqLd, JsonLd } from '@/lib/seo';
import type { Faq, Source } from '@/lib/types';
import { CtaBand, Arrow, FaqList, PageHeader, Section, buttonClass } from '@/components/ui';
import { InquiryButton } from '@/components/Inquiry';
import { Block, Bullets } from '@/components/Monograph';
import { GuideSection, SourceList } from '@/components/Guides';

interface FormPage {
  slug: string; name: string; dosageFormSlugs: string[]; metaTitle: string; metaDescription: string; answer: string;
  variants: { name: string; note: string }[]; packaging: { name: string; note: string }[]; qualityChecks: { test: string; why: string }[];
  moqDrivers: string[]; briefChecklist: string[]; faq: Faq[]; relatedPosts: string[]; sources: Source[];
}
const PAGES = data as FormPage[];
type P = { params: Promise<{ form: string }> };
export const revalidate = 300;
export const generateStaticParams = () => PAGES.map((p) => ({ form: p.slug }));
export async function generateMetadata({ params }: P) {
  const { form } = await params;
  const page = PAGES.find((x) => x.slug === form);
  if (!page) return { title: 'Page not found', robots: { index: false } };
  return buildMetadata({ title: page.metaTitle, description: page.metaDescription, path: `/third-party-manufacturing/${page.slug}` });
}

const Rows = ({ rows }: { rows: [string, string][] }) => <dl className="space-y-3">{rows.map(([k, v]) => <div key={k}><dt className="font-semibold text-ink">{k}</dt><dd>{v}</dd></div>)}</dl>;

export default async function ManufacturingForm({ params }: P) {
  const { form } = await params;
  const p = PAGES.find((x) => x.slug === form);
  if (!p) notFound();
  const [posts, forms] = await Promise.all([api.posts({ topic: 'manufacturing', lang: 'en', limit: 100 }), api.dosageForms()]);
  const guides = (posts?.items ?? []).filter((x) => p.relatedPosts.includes(x.slug));
  const range = forms.filter((f) => p.dosageFormSlugs.includes(f.slug));
  const path = `/third-party-manufacturing/${p.slug}`;
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Third-Party Manufacturing', path: '/third-party-manufacturing' }, { name: p.name, path }];
  return (
    <>
      <JsonLd data={[breadcrumbLd(crumbs), faqLd(p.faq), { '@type': 'Service', name: `Third-party manufacturing of ${p.name.toLowerCase()}`, serviceType: 'Contract pharmaceutical manufacturing', description: p.answer, url: abs(path), provider: { '@id': `${abs('')}/#org` }, areaServed: 'IN' }]} />
      <PageHeader crumbs={crumbs} badge="Third-party manufacturing" title={`${p.name}: third-party *manufacturing*`} lead={p.answer}>
        <InquiryButton type="CONTACT" className={buttonClass('lime', 'lg')}>Request a quote <Arrow /></InquiryButton>
      </PageHeader>
      <Section eyebrow="Specification" title="What to *decide* first">
        <div className="grid gap-5 md:grid-cols-2">
          <Block title={`Which types of ${p.name.toLowerCase()} are made?`}><Rows rows={p.variants.map((v) => [v.name, v.note])} /></Block>
          <Block title="Which packaging can you choose?"><Rows rows={p.packaging.map((v) => [v.name, v.note])} /></Block>
          <Block title="Which quality tests apply?"><Rows rows={p.qualityChecks.map((v) => [v.test, v.why])} /></Block>
          <div className="grid content-start gap-5">
            <Block title="What decides the minimum order?"><Bullets items={p.moqDrivers} /></Block>
            <Block title="What to send for a quote"><Bullets items={p.briefChecklist} /></Block>
          </div>
        </div>
        {range.length > 0 && <p className="mt-8 flex flex-wrap gap-2.5">{range.map((f) => <Link key={f.slug} href={`/dosage-forms/${f.slug}`} className="chip">See {f.name} products</Link>)}</p>}
        <SourceList sources={p.sources} />
      </Section>
      <Section tone="alt" eyebrow="Answers" title={`${p.name} manufacturing *FAQ*`}><div className="max-w-3xl"><FaqList faq={p.faq} /></div></Section>
      <GuideSection items={guides} more={{ href: '/blog/topic/manufacturing', label: 'All manufacturing guides' }} />
      <Section tone="alt" eyebrow="Other forms" title="Manufacturing by *dosage form*"><ManufacturingLinks except={p.slug} /></Section>
      <CtaBand title={`Plan your *${p.name.toLowerCase()}* order`} lede="Send the composition, pack and volume. We will reply with what is possible."><InquiryButton type="CONTACT" className={buttonClass('lime', 'lg')}>Request a quote <Arrow /></InquiryButton></CtaBand>
    </>
  );
}

const ManufacturingLinks = ({ except }: { except?: string }) => <ul className="flex flex-wrap gap-2.5">{PAGES.filter((x) => x.slug !== except).map((x) => <li key={x.slug}><Link href={`/third-party-manufacturing/${x.slug}`} className="chip">{x.name}</Link></li>)}</ul>;
