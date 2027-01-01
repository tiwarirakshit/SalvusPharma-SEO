/**
 * Loads prisma/content into the database.
 *   npm -w apps/api run seed:content            adds what is missing, keeps anything edited in admin
 *   npm -w apps/api run seed:content -- --force overwrites posts, monographs and taxonomy copy from the files
 */
import { Prisma, PrismaClient } from '@prisma/client';
import { buildPostJsonLd } from '../src/core/jsonld.util';
import { readingMinutes } from '../src/core/markdown.util';
import { env } from '../src/core/env';
import { CATEGORIES } from './seed-taxonomy';
import { seedDivisions } from './seed-divisions';
import { loadMolecules, loadPosts, loadTaxonomy } from './content';

const json = (v: unknown) => v as Prisma.InputJsonValue;

export async function seedContent(prisma: PrismaClient, force = false) {
  await seedDivisions(prisma, force);
  const n = { posts: 0, molecules: 0, taxonomy: 0, kept: 0 };

  // Categories added after the first seed (no-op when they exist)
  for (const [i, c] of CATEGORIES.entries()) {
    await prisma.therapeuticCategory.upsert({ where: { slug: c.slug }, update: {}, create: { slug: c.slug, name: c.name, aliases: c.aliases, sortOrder: i, description: '' } });
  }
  const categories = new Map((await prisma.therapeuticCategory.findMany({ select: { id: true, slug: true } })).map((c) => [c.slug, c.id]));
  for (const m of loadMolecules()) {
    const { slug, description, faq, name, therapeuticClass, category, aliases, metaTitle, metaDescription, ...monograph } = m;
    const row = await prisma.molecule.findUnique({ where: { slug } });
    if (row?.monograph && !force) { n.kept++; continue; }
    if (!row && !name) { console.warn(`molecule ${slug} is not in the catalogue and has no name, skipped`); continue; }
    const copy = { description, faq: json(faq), monograph: json(monograph), ...(metaTitle ? { metaTitle } : {}), ...(metaDescription ? { metaDescription } : {}) };
    const identity = name ? { name, letter: name.charAt(0).toUpperCase(), therapeuticClass: therapeuticClass ?? '', aliases: aliases ?? [], therapeuticCategoryId: categories.get(category ?? '') ?? null } : null;
    if (row) await prisma.molecule.update({ where: { slug }, data: { ...identity, ...copy } });
    else await prisma.molecule.create({ data: { ...identity!, ...copy, slug } });
    n.molecules++;
  }

  const tax = loadTaxonomy();
  const stale = (d: string) => force || !d || d.includes('[PLACEHOLDER');
  for (const [slug, t] of Object.entries(tax?.categories ?? {})) {
    const row = await prisma.therapeuticCategory.findUnique({ where: { slug } });
    if (!row) continue;
    if (!stale(row.description)) { n.kept++; continue; }
    await prisma.therapeuticCategory.update({ where: { slug }, data: { ...t, faq: json(t.faq) } }); n.taxonomy++;
  }
  for (const [slug, t] of Object.entries(tax?.dosageForms ?? {})) {
    const row = await prisma.dosageForm.findUnique({ where: { slug } });
    if (!row) continue;
    if (!stale(row.description)) { n.kept++; continue; }
    await prisma.dosageForm.update({ where: { slug }, data: { ...t, faq: json(t.faq) } }); n.taxonomy++;
  }

  for (const p of loadPosts()) {
    const row = await prisma.post.findUnique({ where: { slug: p.slug } });
    if (row && !force) { n.kept++; continue; }
    const publishedAt = row?.publishedAt ?? new Date();
    const data = {
      slug: p.slug, title: p.title, excerpt: p.excerpt, type: p.type, topic: p.topic, lang: p.lang, translationOf: p.translationOf ?? '',
      keyword: p.keyword, answerSummary: p.answerSummary, bodyMarkdown: p.bodyMarkdown, faq: json(p.faq), sources: json(p.sources),
      metaTitle: p.metaTitle, metaDescription: p.metaDescription, status: 'PUBLISHED' as const, publishedAt,
      canonicalUrl: `${env.siteUrl}/blog/${p.slug}`, ogImage: `${env.siteUrl}/og/${p.slug}.png`, readingMinutes: readingMinutes(p.bodyMarkdown),
      jsonLd: json(buildPostJsonLd({ slug: p.slug, title: p.title, excerpt: p.excerpt, type: p.type, metaDescription: p.metaDescription, ogImage: `${env.siteUrl}/og/${p.slug}.png`, faq: p.faq, publishedAt, updatedAt: new Date() })),
    };
    await prisma.post.upsert({ where: { slug: p.slug }, update: data, create: data });
    n.posts++;
  }

  // Posts written before topics existed
  const legacy: Record<string, string> = {
    'how-to-start-pcd-pharma-franchise-india': 'pcd-franchise', 'pcd-franchise-vs-third-party-manufacturing': 'manufacturing',
    'drug-licence-requirements-pharma-distribution-business': 'licences-compliance', 'who-gmp-vs-schedule-m-what-buyers-should-verify': 'licences-compliance',
  };
  for (const [slug, topic] of Object.entries(legacy)) await prisma.post.updateMany({ where: { slug, topic: '' }, data: { topic } });
  console.log('Content seeded:', n);
}

if (require.main === module) {
  const prisma = new PrismaClient();
  seedContent(prisma, process.argv.includes('--force'))
    .catch((e) => { console.error(e); process.exit(1); })
    .finally(() => prisma.$disconnect());
}
