import type { Metadata } from 'next';
import { abs, SITE_NAME, SITE_URL } from './site';
import type { Faq } from './types';

export function buildMetadata(o: {
  title: string; description: string; path: string; image?: string | null; type?: 'website' | 'article'; noindex?: boolean; canonical?: string | null; languages?: Record<string, string>; locale?: string;
}): Metadata {
  const url = o.canonical || abs(o.path);
  // The root layout appends the brand; stored titles that already end with it would show it twice.
  const title = o.title.replace(new RegExp(`\\s*\\|\\s*${SITE_NAME}\\s*$`), '');
  return {
    title: title.startsWith(SITE_NAME) ? { absolute: title } : title,
    description: o.description,
    alternates: { canonical: url, ...(o.languages ? { languages: o.languages } : {}) },
    robots: o.noindex ? { index: false, follow: false } : undefined,
    openGraph: {
      title: o.title, description: o.description, url, siteName: SITE_NAME, type: o.type ?? 'website', locale: o.locale ?? 'en_IN',
      images: o.image ? [{ url: o.image }] : [{ url: `${SITE_URL}/og/default.png`, width: 1200, height: 630 }],
    },
    twitter: { card: 'summary_large_image', title: o.title, description: o.description },
  };
}

export function JsonLd({ data }: { data: Record<string, unknown> | Record<string, unknown>[] }) {
  const list = Array.isArray(data) ? data : [data];
  return (
    <>
      {list.map((d, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify({ '@context': 'https://schema.org', ...d }).replace(/</g, '\\u003c') }}
        />
      ))}
    </>
  );
}

export const orgLd = () => ({
  '@type': 'Organization', '@id': `${SITE_URL}/#org`, name: SITE_NAME, url: SITE_URL, logo: `${SITE_URL}/logo.png`,
  description: 'WHO-GMP certified pharmaceutical manufacturer offering PCD pharma franchise and third-party manufacturing in India.',
  areaServed: 'IN', contactPoint: { '@type': 'ContactPoint', contactType: 'sales', areaServed: 'IN', availableLanguage: ['en', 'hi'] },
});
export const websiteLd = () => ({
  '@type': 'WebSite', '@id': `${SITE_URL}/#website`, url: SITE_URL, name: SITE_NAME, publisher: { '@id': `${SITE_URL}/#org` },
  potentialAction: { '@type': 'SearchAction', target: `${SITE_URL}/products?q={search_term_string}`, 'query-input': 'required name=search_term_string' },
});
export const breadcrumbLd = (items: { name: string; path: string }[]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: abs(it.path) })),
});
export const faqLd = (faq: Faq[]) => ({
  '@type': 'FAQPage',
  mainEntity: faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
});
export const medicalWebPageLd = (name: string, path: string, description: string) => ({
  '@type': 'MedicalWebPage', name, url: abs(path), description, audience: { '@type': 'MedicalAudience', audienceType: 'Clinician' },
  publisher: { '@id': `${SITE_URL}/#org` },
});
