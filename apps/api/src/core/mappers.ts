import { Prisma } from '@prisma/client';
import { renderMarkdown } from './markdown.util';

export const productInclude = {
  division: { select: { slug: true, name: true } },
  dosageForm: { select: { slug: true, name: true } },
  molecules: { select: { slug: true, name: true }, orderBy: { name: 'asc' as const } },
  therapeuticCategory: { select: { slug: true, name: true } },
} satisfies Prisma.ProductInclude;

export type ProductRow = Prisma.ProductGetPayload<{ include: typeof productInclude }>;

export function mapProduct(p: ProductRow) {
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    composition: p.composition,
    packing: p.packing,
    mrp: p.mrp,
    indications: p.indications,
    whoGmpNotes: p.whoGmpNotes,
    imageUrl: p.imageUrl,
    metaTitle: p.metaTitle || `${p.name} - ${p.composition} | Salvus Pharma`,
    metaDescription:
      p.metaDescription ||
      `${p.name} (${p.composition}) ${p.dosageForm.name.toLowerCase()} by Salvus Pharma. WHO-GMP manufactured, available for PCD franchise and third-party manufacturing.`,
    division: p.division,
    dosageForm: p.dosageForm,
    molecules: p.molecules,
    therapeuticCategory: p.therapeuticCategory,
    strength: p.strength,
    featured: p.featured,
    faq: (p.faq as unknown as { q: string; a: string }[]) || [],
    updatedAt: p.updatedAt,
  };
}

export type PostRow = Prisma.PostGetPayload<object>;

export function mapPostSummary(p: PostRow) {
  return {
    id: p.id,
    slug: p.slug,
    title: p.title,
    excerpt: p.excerpt,
    type: p.type,
    topic: p.topic,
    lang: p.lang,
    publishedAt: p.publishedAt,
    readingMinutes: p.readingMinutes,
  };
}

export function mapPostDetail(p: PostRow) {
  const { html, toc } = renderMarkdown(p.bodyMarkdown);
  return {
    ...mapPostSummary(p),
    answerSummary: p.answerSummary,
    bodyMarkdown: p.bodyMarkdown,
    bodyHtml: html,
    toc,
    faq: (p.faq as unknown as { q: string; a: string }[]) || [],
    metaTitle: p.metaTitle || p.title,
    metaDescription: p.metaDescription || p.excerpt,
    canonicalUrl: p.canonicalUrl,
    ogImage: p.ogImage,
    translationOf: p.translationOf,
    sources: (p.sources as unknown as { title: string; url: string }[]) || [],
    jsonLd: (p.jsonLd as unknown as object[]) || [],
    updatedAt: p.updatedAt,
  };
}
