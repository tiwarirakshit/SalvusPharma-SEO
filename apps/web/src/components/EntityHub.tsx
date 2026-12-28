import type { ReactNode } from 'react';
import Link from 'next/link';
import { abs } from '@/lib/site';
import { breadcrumbLd, faqLd, JsonLd } from '@/lib/seo';
import { CtaBand, FaqList, PageHeader, ProductGrid, Section, buttonClass, Arrow } from '@/components/ui';
import { InquiryButton } from '@/components/Inquiry';
import type { Faq, Product } from '@/lib/types';

export type Crumb = { name: string; path: string };

/** Generic taxonomy hub page (therapeutic category, dosage form, scope pages). */
export function EntityHub({ crumbs, path, title, lead, badge, products, faq, ldName, extra, aside, ctaTitle, children }: {
  crumbs: Crumb[]; path: string; title: string; lead: string; badge?: string; products: Product[]; faq?: Faq[]; ldName: string;
  extra?: Record<string, unknown>[]; aside?: ReactNode; ctaTitle: string; children?: ReactNode;
}) {
  const ld = [breadcrumbLd(crumbs), {
    '@type': 'CollectionPage', name: ldName, url: abs(path), description: lead,
    mainEntity: { '@type': 'ItemList', numberOfItems: products.length, itemListElement: products.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: abs(`/products/${p.slug}`), name: p.name })) },
  }, ...(faq?.length ? [faqLd(faq)] : []), ...(extra ?? [])];
  return (
    <>
      <JsonLd data={ld} />
      <PageHeader crumbs={crumbs} title={title} lead={lead} badge={badge} aside={aside} />
      {products.length > 0 && <Section eyebrow="Range" title={`Products *(${products.length})*`}><ProductGrid items={products} /></Section>}
      {children}
      {faq?.length ? <Section tone="alt" eyebrow="Answers" title="Frequently asked *questions*"><div className="max-w-3xl"><FaqList faq={faq} /></div></Section> : null}
      <CtaBand title={ctaTitle} lede={products.length ? 'Exclusive district rights, WHO-GMP range and low minimum orders.' : 'Ask for the current product list and territory details.'}>
        <InquiryButton type="FRANCHISE" className={buttonClass('lime', 'lg')}>Get franchise details <Arrow /></InquiryButton>
        <Link href="/products" className={buttonClass('ghost', 'lg')}>Full catalog</Link>
      </CtaBand>
    </>
  );
}
