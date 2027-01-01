import { Injectable } from '@nestjs/common';
import { PrismaService } from '../core/prisma.service';
import { CacheService } from '../core/cache.service';
import { env } from '../core/env';
import { TOPICS } from '../core/topics';
import { MANUFACTURING_FORMS } from '../core/manufacturing-forms';

export const SITEMAP_NAMES = ['products', 'molecules', 'locations', 'blogs', 'pages'] as const;
export type SitemapName = (typeof SITEMAP_NAMES)[number];

export const STATIC_PAGES = [
  '/',
  '/products',
  '/molecules',
  '/divisions',
  '/price-list',
  '/promotional-material',
  '/careers',
  '/therapeutics',
  '/dosage-forms',
  '/pcd-pharma-franchise',
  '/third-party-manufacturing',
  '/blog',
  '/regulatory',
  '/about',
  '/certifications',
  '/contact',
  '/sitemap',
  '/glossary',
  '/tools/ptr-pts-calculator',
  '/hi',
  ...MANUFACTURING_FORMS.map((s) => `/third-party-manufacturing/${s}`),
];

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

interface Entry {
  path: string;
  lastmod?: Date;
}

@Injectable()
export class SeoService {
  constructor(private prisma: PrismaService, private cache: CacheService) {}

  abs(path: string): string {
    return path === '/' ? `${env.siteUrl}/` : `${env.siteUrl}${path}`;
  }

  private xml(entries: Entry[]): string {
    const body = entries
      .map((e) => `  <url>\n    <loc>${esc(this.abs(e.path))}</loc>${e.lastmod ? `\n    <lastmod>${e.lastmod.toISOString()}</lastmod>` : ''}\n  </url>`)
      .join('\n');
    return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;
  }

  async entries(name: SitemapName): Promise<Entry[]> {
    switch (name) {
      case 'products': {
        const [divs, prods, cats, forms] = await Promise.all([
          this.prisma.division.findMany({ where: { published: true }, select: { slug: true, updatedAt: true } }),
          this.prisma.product.findMany({ where: { published: true }, select: { slug: true, updatedAt: true } }),
          this.prisma.therapeuticCategory.findMany({ select: { slug: true, updatedAt: true } }),
          this.prisma.dosageForm.findMany({ select: { slug: true, updatedAt: true } }),
        ]);
        return [
          ...divs.map((d) => ({ path: `/divisions/${d.slug}`, lastmod: d.updatedAt })),
          ...cats.map((c) => ({ path: `/therapeutics/${c.slug}`, lastmod: c.updatedAt })),
          ...forms.map((f) => ({ path: `/dosage-forms/${f.slug}`, lastmod: f.updatedAt })),
          ...prods.map((p) => ({ path: `/products/${p.slug}`, lastmod: p.updatedAt })),
        ];
      }
      case 'molecules': {
        const ms = await this.prisma.molecule.findMany({ select: { slug: true, updatedAt: true, monograph: true } });
        return ms.flatMap((m) => [
          { path: `/molecules/${m.slug}`, lastmod: m.updatedAt },
          ...((m.monograph as { hi?: unknown } | null)?.hi ? [{ path: `/hi/molecules/${m.slug}`, lastmod: m.updatedAt }] : []),
        ]);
      }
      case 'locations': {
        const states = await this.prisma.state.findMany({ include: { districts: { include: { cities: true } } } });
        return states.flatMap((s) => [
          { path: `/pcd-pharma-franchise/${s.slug}`, lastmod: s.updatedAt },
          ...s.districts.flatMap((d) => [
            { path: `/pcd-pharma-franchise/${s.slug}/${d.slug}`, lastmod: d.updatedAt },
            ...d.cities.map((c) => ({ path: `/pcd-pharma-franchise/${s.slug}/${d.slug}/${c.slug}`, lastmod: c.updatedAt })),
          ]),
        ]);
      }
      case 'blogs': {
        const ps = await this.prisma.post.findMany({ where: { status: 'PUBLISHED' }, select: { slug: true, updatedAt: true, topic: true } });
        const hubs = TOPICS.filter((t) => ps.some((p) => p.topic === t.slug)).map((t) => ({ path: `/blog/topic/${t.slug}` }));
        return [...hubs, ...ps.map((p) => ({ path: `/blog/${p.slug}`, lastmod: p.updatedAt }))];
      }
      case 'pages':
        return STATIC_PAGES.map((path) => ({ path }));
    }
  }

  sitemap(name: string): Promise<string> {
    return this.cache.wrap(`seo:sitemap:${name}`, 3600, async () => {
      if (name === 'index') {
        const items = SITEMAP_NAMES.map((n) => `  <sitemap>\n    <loc>${env.siteUrl}/sitemap-${n}.xml</loc>\n    <lastmod>${new Date().toISOString()}</lastmod>\n  </sitemap>`).join('\n');
        return `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${items}\n</sitemapindex>\n`;
      }
      return this.xml(await this.entries(name as SitemapName));
    });
  }

  async countIndexedUrls(): Promise<number> {
    const counts = await Promise.all(SITEMAP_NAMES.map(async (n) => (await this.entries(n)).length));
    return counts.reduce((a, b) => a + b, 0);
  }

  async getOverrides() {
    const s = await this.prisma.seoSetting.findUnique({ where: { id: 'default' } });
    return { robotsTxt: s?.robotsTxt ?? null, llmsTxt: s?.llmsTxt ?? null };
  }

  async setOverrides(d: { robotsTxt?: string | null; llmsTxt?: string | null }) {
    const data: { robotsTxt?: string | null; llmsTxt?: string | null } = {};
    if (d.robotsTxt !== undefined) data.robotsTxt = d.robotsTxt || null;
    if (d.llmsTxt !== undefined) data.llmsTxt = d.llmsTxt || null;
    await this.prisma.seoSetting.upsert({ where: { id: 'default' }, update: data, create: { id: 'default', ...data } });
    await this.cache.invalidateSeo();
    return this.getOverrides();
  }

  robots(): Promise<string> {
    return this.cache.wrap('seo:robots', 3600, async () => {
      const o = await this.getOverrides();
      if (o.robotsTxt) return o.robotsTxt;
      const bots = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'anthropic-ai', 'Google-Extended', 'PerplexityBot', 'Googlebot', 'Bingbot'];
      return [
        'User-agent: *',
        'Allow: /',
        'Disallow: /admin',
        'Disallow: /api',
        '',
        ...bots.flatMap((b) => [`User-agent: ${b}`, 'Allow: /', 'Disallow: /admin', 'Disallow: /api', '']),
        `Sitemap: ${env.siteUrl}/sitemap.xml`,
        `Host: ${env.siteUrl}`,
        '',
      ].join('\n');
    });
  }

  async redirects(): Promise<{ from: string; to: string; status: number }[]> {
    const json = await this.cache.wrap('seo:redirects', 600, async () => {
      const rows = await this.prisma.redirect.findMany({ orderBy: { from: 'asc' } });
      return JSON.stringify(rows.map((r) => ({ from: r.from, to: r.to, status: r.status })));
    });
    return JSON.parse(json);
  }

  llms(full: boolean): Promise<string> {
    return this.cache.wrap(full ? 'seo:llms-full' : 'seo:llms', 3600, async () => {
      if (!full) {
        const o = await this.getOverrides();
        if (o.llmsTxt) return o.llmsTxt;
      }
      return this.buildLlms(full);
    });
  }

  private async buildLlms(full: boolean): Promise<string> {
    const [cats, forms] = await Promise.all([this.prisma.therapeuticCategory.findMany({ orderBy: { sortOrder: 'asc' } }), this.prisma.dosageForm.findMany({ orderBy: { name: 'asc' } })]);
    const [divisions, products, molecules, states, posts] = await Promise.all([
      this.prisma.division.findMany({ where: { published: true }, orderBy: { sortOrder: 'asc' } }),
      this.prisma.product.findMany({ where: { published: true }, include: { division: true, dosageForm: true }, orderBy: { name: 'asc' } }),
      this.prisma.molecule.findMany({ orderBy: { name: 'asc' }, include: { therapeuticCategory: true } }),
      this.prisma.state.findMany({ include: { districts: { orderBy: { name: 'asc' }, include: { cities: { orderBy: { name: 'asc' } } } } }, orderBy: { name: 'asc' } }),
      this.prisma.post.findMany({ where: { status: 'PUBLISHED' }, orderBy: { publishedAt: 'desc' } }),
    ]);
    const L: string[] = [];
    L.push('# Salvus Pharma', '');
    L.push('> Salvus Pharma is an Indian WHO-GMP certified pharmaceutical manufacturer offering PCD pharma franchise, third-party manufacturing and a wide generic medicine catalogue (tablets, capsules, syrups, injections, topicals).', '');
    L.push(`Website: ${env.siteUrl}`, '');
    L.push('## Core pages');
    for (const [t, p] of [['Products', '/products'], ['Molecules A-Z', '/molecules'], ['PCD Pharma Franchise', '/pcd-pharma-franchise'], ['Third-party manufacturing', '/third-party-manufacturing'], ['Divisions', '/divisions'], ['Price list (MRP)', '/price-list'], ['Promotional material', '/promotional-material'], ['Careers', '/careers'], ['Regulatory', '/regulatory'], ['Pharma glossary', '/glossary'], ['PTR and PTS calculator', '/tools/ptr-pts-calculator'], ['Hindi guides and medicine information', '/hi'], ['Contact', '/contact']]) {
      L.push(`- [${t}](${this.abs(p)})`);
    }
    L.push('', '## Divisions');
    for (const d of divisions) L.push(`- [${d.name}](${this.abs('/divisions/' + d.slug)}): ${d.description}`);
    L.push('', '## Therapeutic categories (usage)');
    for (const c of cats) L.push(`- [${c.name}](${this.abs('/therapeutics/' + c.slug)})${c.aliases.length ? ` (also: ${c.aliases.join(', ')})` : ''}`);
    L.push('', '## Dosage forms');
    for (const f of forms) L.push(`- [${f.name}](${this.abs('/dosage-forms/' + f.slug)})${f.aliases.length ? ` (also: ${f.aliases.join(', ')})` : ''}`);
    L.push('', '## How the site is linked');
    L.push('Every product links to its molecule(s), dosage form, division, therapeutic category and every franchise state. Every molecule, division, category and dosage form links to its products and to each other.');
    L.push(`- State and district hubs: ${this.abs('/pcd-pharma-franchise/{state}[/{district}]')}. State abbreviations and old city names (MP, UP, Vizag, Bangalore) 308-redirect to the canonical state/district URL.`);
    const line = (p: (typeof posts)[number]) => `- [${p.title}](${this.abs('/blog/' + p.slug)}): ${p.excerpt}`;
    for (const t of TOPICS) {
      const inTopic = posts.filter((p) => p.topic === t.slug);
      if (inTopic.length) L.push('', `## ${t.name}`, `Hub: ${this.abs('/blog/topic/' + t.slug)}`, ...inTopic.map(line));
    }
    const other = posts.filter((p) => !TOPICS.some((t) => t.slug === p.topic));
    if (other.length) L.push('', '## Other guides', ...other.map(line));
    L.push('', 'Every guide is also available as Markdown: add .md to its URL.');
    if (!full) {
      L.push('', '## Molecules');
      for (const m of molecules) L.push(`- [${m.name}](${this.abs('/molecules/' + m.slug)})`);
      L.push('', '## PCD franchise locations');
      for (const s of states) {
        L.push(`- [${s.name}](${this.abs('/pcd-pharma-franchise/' + s.slug)}) (${[s.abbr, ...s.aliases].filter(Boolean).join(', ')}): ${s.districts.length} districts`);
        L.push(`  - Districts: ${s.districts.map((d) => `[${d.name}](${this.abs('/pcd-pharma-franchise/' + s.slug + '/' + d.slug)})${d.cities.length ? ` (cities: ${d.cities.map((c) => `[${c.name}](${this.abs('/pcd-pharma-franchise/' + s.slug + '/' + d.slug + '/' + c.slug)})`).join(', ')})` : ''}`).join(', ')}`);
      }
      L.push('', `Full content: ${this.abs('/llms-full.txt')}`, '');
      return L.join('\n');
    }
    L.push('', '## Product catalogue (full)');
    for (const p of products) {
      L.push(`### ${p.name}`, `URL: ${this.abs('/products/' + p.slug)}`, `Composition: ${p.composition}`, `Form: ${p.dosageForm.name}; Division: ${p.division.name}; Packing: ${p.packing}; MRP: INR ${p.mrp}`, `Indications: ${p.indications}`, '');
    }
    L.push('## Molecules (full)');
    for (const m of molecules) {
      L.push(`### ${m.name}`, `URL: ${this.abs('/molecules/' + m.slug)}`, `Class: ${m.therapeuticClass}`, ...(m.therapeuticCategory ? [`Category: ${m.therapeuticCategory.name} (${this.abs('/therapeutics/' + m.therapeuticCategory.slug)})`] : []), ...(m.aliases.length ? [`Also known as: ${m.aliases.join(', ')}`] : []), m.description, '');
    }
    L.push('## Locations (full)');
    for (const s of states) {
      L.push(`### ${s.name}`, s.intro, `Districts: ${s.districts.map((d) => d.name).join(', ')}`, `URL: ${this.abs('/pcd-pharma-franchise/' + s.slug)}`, '');
    }
    L.push('## Articles (full)');
    for (const p of posts) {
      L.push(`### ${p.title}`, `URL: ${this.abs('/blog/' + p.slug)}`, '', p.answerSummary, '', p.bodyMarkdown, '');
    }
    return L.join('\n');
  }
}
