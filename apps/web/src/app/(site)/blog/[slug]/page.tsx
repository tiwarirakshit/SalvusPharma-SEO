import Link from 'next/link';
import { notFound } from 'next/navigation';
import { api } from '@/lib/api';
import { abs, SITE_NAME } from '@/lib/site';
import { breadcrumbLd, buildMetadata, faqLd, JsonLd } from '@/lib/seo';
import type { CSSProperties } from 'react';
import { Arrow, AuroraBackground, Badge, Breadcrumbs, FaqList, SectionHeader, Toc, buttonClass } from '@/components/ui';
import { SplitText } from '@/components/motion';
import { InquiryButton } from '@/components/Inquiry';
import { GuideSection, SourceList } from '@/components/Guides';
import { topicBySlug } from '@/lib/topics';

export const revalidate = 300;
type P = { params: Promise<{ slug: string }> };
export async function generateStaticParams() {
  const r = await api.posts({ limit: 100 });
  return (r?.items ?? []).map((p) => ({ slug: p.slug }));
}
export async function generateMetadata({ params }: P) {
  const p = await api.post((await params).slug);
  if (!p) return { title: 'Article not found', robots: { index: false } };
  const m = buildMetadata({ title: p.metaTitle || p.title, description: p.metaDescription || p.excerpt, path: `/blog/${p.slug}`, image: p.ogImage, type: 'article', canonical: p.canonicalUrl, locale: p.lang === 'hi' ? 'hi_IN' : undefined,
    languages: p.translations?.length ? Object.fromEntries([{ slug: p.slug, lang: p.lang }, ...p.translations].map((t) => [`${t.lang}-IN`, abs(`/blog/${t.slug}`)])) : undefined });
  return { ...m, alternates: { ...m.alternates, types: { 'text/markdown': abs(`/blog/${p.slug}.md`) } } };
}

export default async function Post({ params }: P) {
  const p = await api.post((await params).slug);
  if (!p) notFound();
  const path = `/blog/${p.slug}`;
  const topic = topicBySlug(p.topic);
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Guides', path: '/blog' }, ...(topic ? [{ name: topic.name, path: `/blog/topic/${topic.slug}` }] : []), { name: p.title, path }];
  // The API also stores Organization, Breadcrumb, Article and FAQ nodes; build those once here so each page has a single, linked graph.
  const drugLd = (p.jsonLd ?? []).filter((j) => j['@type'] === 'Drug');
  const ld = [breadcrumbLd(crumbs), {
    '@type': 'BlogPosting', '@id': `${abs(path)}#article`, headline: p.title, description: p.metaDescription || p.excerpt, abstract: p.answerSummary || undefined,
    inLanguage: p.lang, datePublished: p.publishedAt, dateModified: p.updatedAt, mainEntityOfPage: abs(path), url: abs(path), articleSection: topic?.name,
    image: abs(`/og/${p.slug}.png`), author: { '@id': `${abs('')}/#org` }, publisher: { '@id': `${abs('')}/#org` },
    citation: p.sources?.length ? p.sources.map((x) => x.url) : undefined,
    speakable: p.answerSummary ? { '@type': 'SpeakableSpecification', cssSelector: ['[aria-label="Quick answer"]'] } : undefined,
  }, ...drugLd, ...(p.faq?.length ? [faqLd(p.faq)] : [])];
  const TYPE = p.type.replace('_', ' ').toLowerCase().replace(/^\w/, (c) => c.toUpperCase());
  return (
    <>
      <JsonLd data={ld} />
      <header className="page-hero theme-dark">
        <AuroraBackground />
        <div className="container-x pb-14 pt-32 sm:pb-20 sm:pt-40">
          <Breadcrumbs items={crumbs} bare className="hero-in mb-7" />
          <div className="hero-in mb-5 flex flex-wrap items-center gap-3" style={{ '--d': '60ms' } as CSSProperties}><Badge tone="lime">{TYPE}</Badge><span className="pill-meta"><time dateTime={p.publishedAt}>{new Date(p.publishedAt).toLocaleDateString('en-IN', { dateStyle: 'long' })}</time> · {p.readingMinutes} min read</span></div>
          <SplitText as="h1" play baseDelay={120} className="t-page max-w-4xl text-ink" text={p.title} />
          <p className="hero-in mt-6 text-sm text-muted" style={{ '--d': '420ms' } as CSSProperties}>By {SITE_NAME} editorial · <time dateTime={p.updatedAt}>Updated {new Date(p.updatedAt).toLocaleDateString('en-IN', { dateStyle: 'long' })}</time> · <Link className="link-u" href={`${path}.md`}>Markdown version</Link>{p.translations?.map((t) => <span key={t.slug}> · <Link className="link-u" href={`/blog/${t.slug}`} hrefLang={t.lang} lang={t.lang}>{t.lang === 'hi' ? 'हिंदी में पढ़ें' : 'Read in English'}</Link></span>)}</p>
        </div>
      </header>
      <div className="container-x grid gap-12 py-12 sm:py-16 lg:grid-cols-[minmax(0,1fr)_16rem] lg:gap-16">
        <article className="min-w-0">
          {p.answerSummary && (
            <aside lang={p.lang} aria-label="Quick answer" className="callout mb-10 max-w-[68ch]">
              <p className="eyebrow !text-[0.68rem]">{p.lang === 'hi' ? 'सीधा जवाब' : 'Quick answer'}</p>
              <p className="serif mt-3 text-2xl leading-snug text-ink sm:text-[1.7rem]">{p.answerSummary}</p>
            </aside>
          )}
          <div lang={p.lang} className={`prose-a ${p.lang === 'hi' ? 'prose-hi' : ''}`} dangerouslySetInnerHTML={{ __html: p.bodyHtml }} />
          {p.faq?.length > 0 && <section className="mt-16 max-w-[68ch]"><SectionHeader eyebrow="Answers" title="Frequently asked *questions*" className="mb-6" /><FaqList faq={p.faq} /></section>}
          <SourceList sources={p.sources} title={p.lang === 'hi' ? 'स्रोत' : 'Sources'} />
          <aside className="card relative mt-16 max-w-[68ch] overflow-hidden p-7" aria-label="Contact">
            <div aria-hidden className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-[radial-gradient(closest-side,rgb(187_253_106/0.35),transparent)]" />
            <p className="eyebrow">Talk to us</p>
            <p className="mt-3 text-2xl font-semibold tracking-[-0.03em] text-ink">Ready to start with {SITE_NAME}?</p>
            <p className="mt-1.5 text-ink-2">Franchise rights, price list or contract manufacturing: we reply within one business day.</p>
            <div className="mt-5 flex flex-wrap gap-3"><InquiryButton type="FRANCHISE" className={buttonClass('primary')}>Get franchise details <Arrow /></InquiryButton><Link href="/contact" className={buttonClass('ghost')}>Contact</Link></div>
          </aside>
        </article>
        {p.toc?.length > 0 && <aside><Toc items={p.toc} /></aside>}
      </div>
      <GuideSection tone="alt" items={p.related ?? []} more={topic ? { href: `/blog/topic/${topic.slug}`, label: `All ${topic.name} guides` } : undefined} />
    </>
  );
}
