import { Injectable } from '@nestjs/common';
import { PrismaService } from '../core/prisma.service';
import { CacheService } from '../core/cache.service';
import { env } from '../core/env';

export const SITEMAP_NAMES = ['products', 'molecules', 'locations', 'blogs', 'pages'] as const;
export type SitemapName = (typeof SITEMAP_NAMES)[number];

export const STATIC_PAGES = [
  '/',
  '/products',
  '/molecules',
  '/pcd-pharma-franchise',
  '/third-party-manufacturing',
  '/blog',
  '/regulatory',
  '/about',
  '/certifications',
  '/contact',
  '/sitemap',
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
        const [divs, prods] = await Promise.all([
          this.prisma.division.findMany({ select: { slug: true, updatedAt: true } }),
          this.prisma.product.findMany({ where: { published: true }, select: { slug: true, updatedAt: true } }),
        ]);
        return [
          ...divs.map((d) => ({ path: `/divisions/${d.slug}`, lastmod: d.updatedAt })),
          ...prods.map((p) => ({ path: `/products/${p.slug}`, lastmod: p.updatedAt })),
        ];
      }
      case 'molecules': {
        const ms = await this.prisma.molecule.findMany({ select: { slug: true, updatedAt: true } });
        return ms.map((m) => ({ path: `/molecules/${m.slug}`, lastmod: m.updatedAt }));
      }
      case 'locations': {
        const states = await this.prisma.state.findMany({ include: { districts: true } });
        return states.flatMap((s) => [
          { path: `/pcd-pharma-franchise/${s.slug}`, lastmod: s.updatedAt },
          ...s.districts.map((d) => ({ path: `/pcd-pharma-franchise/${s.slug}/${d.slug}`, lastmod: d.updatedAt })),
        ]);
      }
      case 'blogs': {
        const ps = await this.prisma.post.findMany({ where: { status: 'PUBLISHED' }, select: { slug: true, updatedAt: true } });
        return ps.map((p) => ({ path: `/blog/${p.slug}`, lastmod: p.updatedAt }));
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
    const [divisions, products, molecules, states, posts] = await Promise.all([
      this.prisma.division.findMany({ orderBy: { sortOrder: 'asc' } }),
      this.prisma.product.findMany({ where: { published: true }, include: { division: true, dosageForm: true }, orderBy: { name: 'asc' } }),
      this.prisma.molecule.findMany({ orderBy: { name: 'asc' } }),
      this.prisma.state.findMany({ include: { districts: true }, orderBy: { name: 'asc' } }),
      this.prisma.post.findMany({ where: { status: 'PUBLISHED' }, orderBy: { publishedAt: 'desc' } }),
    ]);
    const L: string[] = [];
    L.push('# Salvus Pharma', '');
    L.push('> Salvus Pharma is an Indian WHO-GMP certified pharmaceutical manufacturer offering PCD pharma franchise, third-party manufacturing and a wide generic medicine catalogue (tablets, capsules, syrups, injections, topicals).', '');
    L.push(`Website: ${env.siteUrl}`, '');
    L.push('## Core pages');
    for (const [t, p] of [['Products', '/products'], ['Molecules A-Z', '/molecules'], ['PCD Pharma Franchise', '/pcd-pharma-franchise'], ['Third-party manufacturing', '/third-party-manufacturing'], ['Regulatory', '/regulatory'], ['Contact', '/contact']]) {
      L.push(`- [${t}](${this.abs(p)})`);
    }
    L.push('', '## Divisions');
    for (const d of divisions) L.push(`- [${d.name}](${this.abs('/divisions/' + d.slug)}): ${d.description}`);
    L.push('', '## Blog and guides');
    for (const p of posts) L.push(`- [${p.title}](${this.abs('/blog/' + p.slug)}): ${p.excerpt}`);
    if (!full) {
      L.push('', '## Molecules');
      for (const m of molecules) L.push(`- [${m.name}](${this.abs('/molecules/' + m.slug)})`);
      L.push('', '## PCD franchise locations');
      for (const s of states) L.push(`- [${s.name}](${this.abs('/pcd-pharma-franchise/' + s.slug)}): ${s.districts.length} districts`);
      L.push('', `Full content: ${this.abs('/llms-full.txt')}`, '');
      return L.join('\n');
    }
    L.push('', '## Product catalogue (full)');
    for (const p of products) {
      L.push(`### ${p.name}`, `URL: ${this.abs('/products/' + p.slug)}`, `Composition: ${p.composition}`, `Form: ${p.dosageForm.name}; Division: ${p.division.name}; Packing: ${p.packing}; MRP: INR ${p.mrp}`, `Indications: ${p.indications}`, '');
    }
    L.push('## Molecules (full)');
    for (const m of molecules) {
      L.push(`### ${m.name}`, `URL: ${this.abs('/molecules/' + m.slug)}`, `Class: ${m.therapeuticClass}`, m.description, '');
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
