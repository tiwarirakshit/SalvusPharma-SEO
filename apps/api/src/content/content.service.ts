import { BadRequestException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import Anthropic from '@anthropic-ai/sdk';
import { Post, PostType, PublishMode } from '@prisma/client';
import { PrismaService } from '../core/prisma.service';
import { CacheService } from '../core/cache.service';
import { env } from '../core/env';
import { buildPostJsonLd } from '../core/jsonld.util';
import { readingMinutes, renderMarkdown, slugify } from '../core/markdown.util';
import { AiSettingsService } from './ai-settings.service';
import { GoogleIndexingService } from './google-indexing.service';
import { interlink, LinkTarget } from './interlink.util';
import { parseLlmJson } from './json.util';

type Faq = { q: string; a: string }[];

interface Generated {
  title: string;
  slug?: string;
  excerpt: string;
  answerSummary: string;
  bodyMarkdown: string;
  faq: Faq;
  metaTitle: string;
  metaDescription: string;
}

export const NO_KEY_MESSAGE = 'No Anthropic API key configured. Add one under Admin > Settings > AI, or set ANTHROPIC_API_KEY.';

@Injectable()
export class ContentService {
  private readonly log = new Logger('Content');
  constructor(
    private prisma: PrismaService,
    private cache: CacheService,
    private settings: AiSettingsService,
    private indexing: GoogleIndexingService,
  ) {}

  // ---------- LLM plumbing ----------
  private async client(): Promise<Anthropic> {
    const key = await this.settings.getApiKey();
    if (!key) throw new BadRequestException(NO_KEY_MESSAGE);
    return new Anthropic({ apiKey: key });
  }

  private async complete(system: string, user: string, maxTokens = 8000): Promise<string> {
    const client = await this.client();
    const s = await this.settings.row();
    try {
      const res = await client.messages.create({ model: s.model, max_tokens: maxTokens, system, messages: [{ role: 'user', content: user }] });
      const text = res.content.map((b) => (b.type === 'text' ? b.text : '')).join('');
      if (!text.trim()) throw new Error('Empty model response');
      return text;
    } catch (e) {
      const err = e as { status?: number; message?: string };
      if (err.status === 401) throw new BadRequestException('Anthropic rejected the API key (401). Update it in Settings > AI.');
      if (err.status === 429) throw new BadRequestException('Anthropic rate limit hit (429). Try again shortly.');
      throw new BadRequestException(`AI request failed: ${err.message || 'unknown error'}`);
    }
  }

  async testConnection(): Promise<{ ok: boolean; message: string }> {
    const key = await this.settings.getApiKey();
    if (!key) return { ok: false, message: NO_KEY_MESSAGE };
    try {
      const s = await this.settings.row();
      await new Anthropic({ apiKey: key }).messages.create({ model: s.model, max_tokens: 16, messages: [{ role: 'user', content: 'Reply with OK' }] });
      return { ok: true, message: `Connected. Model ${s.model} responded.` };
    } catch (e) {
      return { ok: false, message: `Connection failed: ${(e as Error).message}` };
    }
  }

  // ---------- context ----------
  async linkTargets(): Promise<LinkTarget[]> {
    const [products, molecules, states, districts] = await Promise.all([
      this.prisma.product.findMany({ where: { published: true }, select: { name: true, slug: true } }),
      this.prisma.molecule.findMany({ select: { name: true, slug: true } }),
      this.prisma.state.findMany({ select: { name: true, slug: true } }),
      this.prisma.district.findMany({ select: { name: true, slug: true, state: { select: { slug: true } } } }),
    ]);
    return [
      ...molecules.map((m) => ({ name: m.name, url: `/molecules/${m.slug}` })),
      ...products.map((p) => ({ name: p.name, url: `/products/${p.slug}` })),
      ...states.map((s) => ({ name: `PCD pharma franchise in ${s.name}`, url: `/pcd-pharma-franchise/${s.slug}` })),
      ...states.map((s) => ({ name: s.name, url: `/pcd-pharma-franchise/${s.slug}` })),
      ...districts.map((d) => ({ name: d.name, url: `/pcd-pharma-franchise/${d.state.slug}/${d.slug}` })),
    ];
  }

  private buildSystem(s: { tone: string; guardrails: string; complianceDisclaimer: string }, targets: LinkTarget[], type: PostType): string {
    const sample = targets.filter((t) => t.url.startsWith('/products') || t.url.startsWith('/molecules')).slice(0, 40).map((t) => `${t.name} -> ${t.url}`).join('; ');
    return [
      'You are a senior pharma SEO/AEO content writer for Salvus Pharma, an Indian WHO-GMP certified manufacturer (PCD franchise, third-party manufacturing).',
      `Tone: ${s.tone}.`,
      `Guardrails (must follow): ${s.guardrails}`,
      `Article type: ${type}.`,
      'Output STRICT JSON only (no prose, no code fences) with keys: title, slug, excerpt, answerSummary, bodyMarkdown, faq, metaTitle, metaDescription.',
      'Rules:',
      '- answerSummary: 40-60 word direct answer to the keyword query, standalone.',
      '- bodyMarkdown: GitHub markdown. First paragraph must be the answer-first paragraph (same facts as answerSummary). Use ## and ### headings (no H1). Include at least one comparison table (markdown pipe table). Include a "## Frequently asked questions" section with ### question headings and short answers.',
      '- faq: array of 4-6 {q,a} objects matching the FAQ section; answers 30-60 words.',
      '- metaTitle <= 60 chars; metaDescription 140-160 chars; excerpt <= 200 chars; slug lowercase-hyphen.',
      '- Where natural, mention our products, molecules and PCD franchise state/district pages by exact name so internal links can be inserted. Known pages: ' + sample,
      '- Never invent regulatory licence numbers, never claim cures, no patient testimonials.',
      `- Do not add a disclaimer yourself; the system appends: "${s.complianceDisclaimer}"`,
    ].join('\n');
  }

  // ---------- generation ----------
  private async uniqueSlug(base: string): Promise<string> {
    const root = slugify(base);
    let slug = root;
    let n = 2;
    while (await this.prisma.post.findUnique({ where: { slug } })) slug = `${root}-${n++}`;
    return slug;
  }

  private normaliseGenerated(g: Partial<Generated>, keyword: string): Generated {
    if (!g.title || !g.bodyMarkdown) throw new BadRequestException('Model returned incomplete article JSON (title/bodyMarkdown missing)');
    const faq = Array.isArray(g.faq) ? g.faq.filter((f) => f && f.q && f.a).map((f) => ({ q: String(f.q), a: String(f.a) })) : [];
    return {
      title: String(g.title).trim(),
      slug: g.slug ? String(g.slug) : undefined,
      excerpt: String(g.excerpt || g.answerSummary || '').slice(0, 240),
      answerSummary: String(g.answerSummary || g.excerpt || ''),
      bodyMarkdown: String(g.bodyMarkdown),
      faq,
      metaTitle: String(g.metaTitle || g.title).slice(0, 70),
      metaDescription: String(g.metaDescription || g.excerpt || '').slice(0, 170),
    };
  }

  async generate(keyword: string, type: PostType, mode: 'DRAFT' | 'PUBLISH'): Promise<Post> {
    const s = await this.settings.row();
    const targets = await this.linkTargets();
    const raw = await this.complete(this.buildSystem(s, targets, type), `Keyword / topic: "${keyword}". Write the complete article now as JSON.`);
    let parsed: Partial<Generated>;
    try {
      parsed = parseLlmJson<Partial<Generated>>(raw);
    } catch (e) {
      throw new BadRequestException(`Could not parse model output as JSON: ${(e as Error).message}`);
    }
    const g = this.normaliseGenerated(parsed, keyword);
    const linked = interlink(g.bodyMarkdown, targets).markdown;
    const body = `${linked.trim()}\n\n---\n\n*${s.complianceDisclaimer}*\n`;
    const molecule = await this.prisma.molecule.findFirst({ where: { name: { equals: keyword.split(/\s+/)[0], mode: 'insensitive' } } });
    const slug = await this.uniqueSlug(g.slug || g.title);
    const post = await this.prisma.post.create({
      data: {
        slug,
        title: g.title,
        excerpt: g.excerpt,
        type,
        status: 'DRAFT',
        keyword,
        answerSummary: g.answerSummary,
        bodyMarkdown: body,
        faq: g.faq,
        metaTitle: g.metaTitle,
        metaDescription: g.metaDescription,
        canonicalUrl: `${env.siteUrl}/blog/${slug}`,
        readingMinutes: readingMinutes(body),
        moleculeId: molecule?.id,
      },
    });
    const withLd = await this.refreshJsonLd(post);
    return mode === 'PUBLISH' ? this.publish(withLd.id) : withLd;
  }

  async refreshJsonLd(post: Post): Promise<Post> {
    const mol = post.moleculeId ? await this.prisma.molecule.findUnique({ where: { id: post.moleculeId } }) : null;
    const jsonLd = buildPostJsonLd({
      slug: post.slug,
      title: post.title,
      excerpt: post.excerpt,
      type: post.type,
      metaDescription: post.metaDescription,
      ogImage: post.ogImage,
      faq: post.faq as unknown as Faq,
      publishedAt: post.publishedAt,
      updatedAt: post.updatedAt,
      moleculeName: mol?.name,
      therapeuticClass: mol?.therapeuticClass,
    });
    return this.prisma.post.update({ where: { id: post.id }, data: { jsonLd: jsonLd as object[] } });
  }

  async publish(postId: string): Promise<Post> {
    const post = await this.prisma.post.findUnique({ where: { id: postId } });
    if (!post) throw new NotFoundException('Post not found');
    const updated = await this.prisma.post.update({
      where: { id: postId },
      data: { status: 'PUBLISHED', publishedAt: post.publishedAt ?? new Date(), canonicalUrl: post.canonicalUrl || `${env.siteUrl}/blog/${post.slug}` },
    });
    const final = await this.refreshJsonLd(updated);
    await this.cache.invalidateSeo();
    void this.indexing.ping(`${env.siteUrl}/blog/${final.slug}`);
    return final;
  }

  async optimize(postId: string): Promise<Post> {
    const post = await this.prisma.post.findUnique({ where: { id: postId } });
    if (!post) throw new NotFoundException('Post not found');
    const s = await this.settings.row();
    const targets = await this.linkTargets();
    const raw = await this.complete(
      this.buildSystem(s, targets, post.type),
      `Optimise this existing article for answer engines and search. Keep facts, improve answer-first opening, add a comparison table if missing, tighten FAQ, rewrite meta. Return the full article as JSON.\n\nTitle: ${post.title}\nKeyword: ${post.keyword}\n\n${post.bodyMarkdown}`,
    );
    let g: Generated;
    try {
      g = this.normaliseGenerated(parseLlmJson<Partial<Generated>>(raw), post.keyword);
    } catch (e) {
      if (e instanceof BadRequestException) throw e;
      throw new BadRequestException(`Could not parse model output as JSON: ${(e as Error).message}`);
    }
    const body = `${interlink(g.bodyMarkdown, targets).markdown.trim()}\n\n---\n\n*${s.complianceDisclaimer}*\n`;
    const updated = await this.prisma.post.update({
      where: { id: postId },
      data: { title: g.title, excerpt: g.excerpt, answerSummary: g.answerSummary, bodyMarkdown: body, faq: g.faq, metaTitle: g.metaTitle, metaDescription: g.metaDescription, readingMinutes: readingMinutes(body) },
    });
    const final = await this.refreshJsonLd(updated);
    if (final.status === 'PUBLISHED') await this.cache.invalidateSeo();
    return final;
  }

  /** Pure internal-link pass over an existing post (no LLM). */
  async interlinkPost(postId: string): Promise<{ post: Post; added: LinkTarget[] }> {
    const post = await this.prisma.post.findUnique({ where: { id: postId } });
    if (!post) throw new NotFoundException('Post not found');
    const { markdown, added } = interlink(post.bodyMarkdown, await this.linkTargets());
    const updated = await this.prisma.post.update({ where: { id: postId }, data: { bodyMarkdown: markdown, readingMinutes: readingMinutes(markdown) } });
    if (updated.status === 'PUBLISHED') await this.cache.invalidateSeo();
    return { post: updated, added };
  }

  async preview(postId: string) {
    const post = await this.prisma.post.findUnique({ where: { id: postId } });
    if (!post) throw new NotFoundException('Post not found');
    const { html } = renderMarkdown(post.bodyMarkdown);
    const text = html.replace(/<\/(p|h\d|li|tr)>/g, '\n').replace(/<[^>]+>/g, ' ').replace(/[ \t]+/g, ' ').replace(/\n\s+/g, '\n').trim();
    const faq = post.faq as unknown as Faq;
    return {
      serp: { title: post.metaTitle || post.title, url: post.canonicalUrl || `${env.siteUrl}/blog/${post.slug}`, description: post.metaDescription || post.excerpt },
      jsonLd: post.jsonLd,
      markdown: post.bodyMarkdown,
      llmView: [`# ${post.title}`, post.answerSummary, text, ...faq.map((f) => `Q: ${f.q}\nA: ${f.a}`)].join('\n\n'),
    };
  }

  // ---------- queue ----------
  async enqueue(topics: { keyword: string; type: PostType }[], mode?: 'DRAFT' | 'PUBLISH') {
    const s = await this.settings.row();
    const m: PublishMode = mode ? (mode === 'PUBLISH' ? 'AUTO_PUBLISH' : 'DRAFT') : s.publishMode;
    const res = await this.prisma.contentQueue.createMany({ data: topics.map((t) => ({ keyword: t.keyword.trim(), type: t.type, mode: m })) });
    return { queued: res.count };
  }

  async queue() {
    const rows = await this.prisma.contentQueue.findMany({ orderBy: { createdAt: 'desc' }, take: 200 });
    return rows.map((r) => ({ id: r.id, keyword: r.keyword, type: r.type, status: r.status, postId: r.postId ?? undefined, error: r.error ?? undefined, scheduledAt: r.scheduledAt }));
  }

  async processQueue(limit = 3): Promise<{ processed: number }> {
    const items = await this.prisma.contentQueue.findMany({ where: { status: 'QUEUED', scheduledAt: { lte: new Date() } }, orderBy: { scheduledAt: 'asc' }, take: limit });
    let processed = 0;
    for (const it of items) {
      await this.prisma.contentQueue.update({ where: { id: it.id }, data: { status: 'PROCESSING' } });
      try {
        const post = await this.generate(it.keyword, it.type, it.mode === 'AUTO_PUBLISH' ? 'PUBLISH' : 'DRAFT');
        await this.prisma.contentQueue.update({ where: { id: it.id }, data: { status: 'DONE', postId: post.id, error: null } });
      } catch (e) {
        const msg = e instanceof BadRequestException ? String((e.getResponse() as { message?: string }).message ?? e.message) : (e as Error).message;
        this.log.warn(`Queue item ${it.id} failed: ${msg}`);
        await this.prisma.contentQueue.update({ where: { id: it.id }, data: { status: 'FAILED', error: msg.slice(0, 500) } });
      }
      processed++;
    }
    return { processed };
  }
}
