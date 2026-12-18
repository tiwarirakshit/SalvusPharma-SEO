import { env } from './env';

export interface JsonLdInput {
  slug: string;
  title: string;
  excerpt: string;
  type: 'ARTICLE' | 'MOLECULE_GUIDE' | 'REGULATORY_FAQ';
  metaDescription?: string;
  ogImage?: string;
  faq?: { q: string; a: string }[];
  publishedAt?: Date | null;
  updatedAt?: Date | null;
  moleculeName?: string;
  therapeuticClass?: string;
}

export function organizationLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Salvus Pharma',
    url: env.siteUrl,
    logo: `${env.siteUrl}/logo.png`,
    description: 'WHO-GMP certified pharma manufacturer, PCD franchise and third-party manufacturing partner in India.',
  };
}

export function breadcrumbLd(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      item: `${env.siteUrl}${it.path}`,
    })),
  };
}

export function buildPostJsonLd(p: JsonLdInput): object[] {
  const url = `${env.siteUrl}/blog/${p.slug}`;
  const desc = p.metaDescription || p.excerpt;
  const published = (p.publishedAt || new Date()).toISOString();
  const modified = (p.updatedAt || p.publishedAt || new Date()).toISOString();
  const out: object[] = [organizationLd()];
  out.push(
    breadcrumbLd([
      { name: 'Home', path: '/' },
      { name: 'Blog', path: '/blog' },
      { name: p.title, path: `/blog/${p.slug}` },
    ]),
  );
  out.push({
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: p.title,
    description: desc,
    mainEntityOfPage: url,
    url,
    image: p.ogImage || `${env.siteUrl}/og-default.png`,
    datePublished: published,
    dateModified: modified,
    author: { '@type': 'Organization', name: 'Salvus Pharma' },
    publisher: { '@type': 'Organization', name: 'Salvus Pharma', logo: { '@type': 'ImageObject', url: `${env.siteUrl}/logo.png` } },
  });
  if (p.type === 'MOLECULE_GUIDE' || p.type === 'REGULATORY_FAQ') {
    out.push({
      '@context': 'https://schema.org',
      '@type': 'MedicalWebPage',
      name: p.title,
      url,
      description: desc,
      audience: { '@type': 'Audience', audienceType: 'Pharma distributors and healthcare professionals' },
      lastReviewed: modified.slice(0, 10),
    });
  }
  if (p.type === 'MOLECULE_GUIDE' && p.moleculeName) {
    out.push({
      '@context': 'https://schema.org',
      '@type': 'Drug',
      name: p.moleculeName,
      nonProprietaryName: p.moleculeName,
      description: desc,
      ...(p.therapeuticClass ? { drugClass: { '@type': 'DrugClass', name: p.therapeuticClass } } : {}),
    });
  }
  if (p.faq && p.faq.length) {
    out.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: p.faq.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    });
  }
  return out;
}
