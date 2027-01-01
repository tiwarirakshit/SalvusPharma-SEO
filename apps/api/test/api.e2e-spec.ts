import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../src/core/prisma.service';
import { createApp, login } from './helpers';

const P = '/api/v1';
let app: INestApplication;
let prisma: PrismaService;
let admin: string;
const http = () => request(app.getHttpServer());

beforeAll(async () => {
  app = await createApp();
  prisma = app.get(PrismaService);
  admin = await login(app);
});
afterAll(async () => {
  await prisma.user.deleteMany({ where: { email: { startsWith: 'e2e-' } } });
  await prisma.lead.deleteMany({ where: { name: { startsWith: 'E2E ' } } });
  await app.close();
});

describe('catalog', () => {
  it('lists divisions and dosage forms', async () => {
    const d = await http().get(`${P}/divisions`).expect(200);
    expect(d.body.length).toBeGreaterThanOrEqual(8);
    expect(d.body[0]).toEqual(expect.objectContaining({ id: expect.any(String), slug: expect.any(String), productCount: expect.any(Number) }));
    const f = await http().get(`${P}/dosage-forms`).expect(200);
    expect(f.body.length).toBeGreaterThanOrEqual(6);
  });

  it('lists products with contract shape, pagination and filters', async () => {
    const r = await http().get(`${P}/products?limit=5&page=1`).expect(200);
    expect(r.body).toEqual(expect.objectContaining({ total: expect.any(Number), page: 1, limit: 5 }));
    expect(r.body.total).toBeGreaterThanOrEqual(40);
    expect(r.body.items).toHaveLength(5);
    const p = r.body.items[0];
    for (const k of ['id', 'slug', 'name', 'composition', 'packing', 'mrp', 'indications', 'whoGmpNotes', 'imageUrl', 'metaTitle', 'metaDescription', 'division', 'dosageForm', 'molecules', 'updatedAt']) expect(p).toHaveProperty(k);
    const f = await http().get(`${P}/products?division=gastro-hepatology&form=tablet`).expect(200);
    expect(f.body.items.length).toBeGreaterThan(0);
    for (const i of f.body.items) {
      expect(i.division.slug).toBe('gastro-hepatology');
      expect(i.dosageForm.slug).toBe('tablet');
    }
    const q = await http().get(`${P}/products?q=pantoprazole`).expect(200);
    expect(q.body.items.length).toBeGreaterThanOrEqual(2);
  });

  it('returns product detail with related, 404 on unknown', async () => {
    const r = await http().get(`${P}/products/pantosal-40`).expect(200);
    expect(r.body.slug).toBe('pantosal-40');
    expect(r.body.molecules.map((m: { slug: string }) => m.slug)).toContain('pantoprazole');
    expect(Array.isArray(r.body.related)).toBe(true);
    expect(r.body.related.length).toBeGreaterThan(0);
    await http().get(`${P}/products/nope-nope`).expect(404);
  });

  it('lists molecules by letter and returns detail', async () => {
    const l = await http().get(`${P}/molecules?letter=A`).expect(200);
    expect(l.body.length).toBeGreaterThan(3);
    expect(l.body.every((m: { letter: string }) => m.letter === 'A')).toBe(true);
    const all = await http().get(`${P}/molecules`).expect(200);
    expect(all.body.length).toBeGreaterThanOrEqual(38);
    const d = await http().get(`${P}/molecules/pantoprazole`).expect(200);
    expect(d.body).toEqual(expect.objectContaining({ slug: 'pantoprazole', letter: 'P', therapeuticClass: expect.any(String) }));
    expect(d.body.faq.length).toBeGreaterThan(0);
    expect(d.body.products.length).toBeGreaterThanOrEqual(2);
    expect(d.body.relatedPosts.length).toBeGreaterThanOrEqual(1);
    await http().get(`${P}/molecules/zzz`).expect(404);
  });
});

describe('geo', () => {
  it('serves states, state, district', async () => {
    const s = await http().get(`${P}/locations/states`).expect(200);
    expect(s.body.length).toBeGreaterThanOrEqual(10);
    expect(s.body.find((x: { slug: string }) => x.slug === 'uttar-pradesh').districtCount).toBeGreaterThanOrEqual(3); // small UTs have one district
    const st = await http().get(`${P}/locations/states/uttar-pradesh`).expect(200);
    expect(st.body.districts.length).toBeGreaterThanOrEqual(3);
    const d = await http().get(`${P}/locations/uttar-pradesh/lucknow`).expect(200);
    expect(['AVAILABLE', 'LIMITED', 'TAKEN']).toContain(d.body.district.availability);
    expect(d.body.district.faq.length).toBeGreaterThan(0);
    expect(d.body.district.cities.length).toBeGreaterThan(0);
    expect(d.body.featuredProducts.length).toBeGreaterThan(0);
    await http().get(`${P}/locations/uttar-pradesh/atlantis`).expect(404);
  });
  it('local copy differs between districts', async () => {
    const a = await http().get(`${P}/locations/uttar-pradesh/lucknow`);
    const b = await http().get(`${P}/locations/gujarat/surat`);
    expect(a.body.district.intro).not.toBe(b.body.district.intro);
  });
});

describe('posts', () => {
  it('lists published posts and filters by type', async () => {
    const r = await http().get(`${P}/posts`).expect(200);
    expect(r.body.total).toBeGreaterThanOrEqual(6);
    expect(r.body.items[0]).toEqual(expect.objectContaining({ id: expect.any(String), slug: expect.any(String), title: expect.any(String), type: expect.any(String), readingMinutes: expect.any(Number) }));
    const t = await http().get(`${P}/posts?type=REGULATORY_FAQ`).expect(200);
    expect(t.body.items.length).toBeGreaterThanOrEqual(2);
    expect(t.body.items.every((i: { type: string }) => i.type === 'REGULATORY_FAQ')).toBe(true);
    await http().get(`${P}/posts?type=BOGUS`).expect(400);
  });
  it('returns post detail with html, toc, faq, json-ld', async () => {
    const r = await http().get(`${P}/posts/pantoprazole-uses-forms-combinations-trade-guide`).expect(200);
    expect(r.body.bodyHtml).toContain('<h2 id=');
    expect(r.body.bodyHtml).toContain('<table>');
    expect(r.body.toc.length).toBeGreaterThan(2);
    expect(r.body.faq.length).toBeGreaterThan(0);
    const types = r.body.jsonLd.map((x: { '@type': string }) => x['@type']);
    expect(types).toEqual(expect.arrayContaining(['Article', 'FAQPage', 'MedicalWebPage', 'Drug', 'Organization', 'BreadcrumbList']));
    expect(r.body.canonicalUrl).toBe('https://salvuspharma.com/blog/pantoprazole-uses-forms-combinations-trade-guide');
    await http().get(`${P}/posts/missing-post`).expect(404);
  });
});

describe('leads', () => {
  it('creates a lead and validates input', async () => {
    const r = await http().post(`${P}/leads`).send({ type: 'FRANCHISE', name: 'E2E Tester', phone: '+919876543210', state: 'Gujarat', district: 'Surat', message: 'hello' }).expect(201);
    expect(r.body.id).toEqual(expect.any(String));
    expect(await prisma.lead.findUnique({ where: { id: r.body.id } })).toBeTruthy();
    await http().post(`${P}/leads`).send({ type: 'NOPE', name: 'E2E x', phone: '+919876543210' }).expect(400);
    await http().post(`${P}/leads`).send({ type: 'CONTACT', name: 'E2E x', phone: 'abc' }).expect(400);
    await http().post(`${P}/leads`).send({ type: 'CONTACT', name: 'E2E x', phone: '+919876543210', email: 'bad' }).expect(400);
  });
});

describe('auth', () => {
  it('logs in, returns tokens and me', async () => {
    const r = await http().post(`${P}/auth/login`).send({ email: 'admin@salvuspharma.com', password: 'ChangeMe!2026' }).expect(200);
    expect(r.body.user).toEqual(expect.objectContaining({ email: 'admin@salvuspharma.com', role: 'SUPER_ADMIN' }));
    const me = await http().get(`${P}/auth/me`).set('Authorization', `Bearer ${r.body.accessToken}`).expect(200);
    expect(me.body.email).toBe('admin@salvuspharma.com');
    const rf = await http().post(`${P}/auth/refresh`).send({ refreshToken: r.body.refreshToken }).expect(200);
    expect(rf.body.accessToken).toEqual(expect.any(String));
    // access token must not work as refresh token and vice versa
    await http().post(`${P}/auth/refresh`).send({ refreshToken: r.body.accessToken }).expect(401);
    await http().get(`${P}/auth/me`).set('Authorization', `Bearer ${r.body.refreshToken}`).expect(401);
  });
  it('rejects bad credentials', async () => {
    await http().post(`${P}/auth/login`).send({ email: 'admin@salvuspharma.com', password: 'wrong' }).expect(401);
    await http().post(`${P}/auth/login`).send({ email: 'nobody@x.com', password: 'x' }).expect(401);
  });
});

describe('seo', () => {
  it('sitemap index with absolute urls and all segments', async () => {
    const r = await http().get(`${P}/seo/sitemap/index`).expect(200);
    expect(r.headers['content-type']).toContain('application/xml');
    for (const n of ['products', 'molecules', 'locations', 'blogs', 'pages']) expect(r.text).toContain(`https://salvuspharma.com/sitemap-${n}.xml`);
  });
  it('segment sitemaps', async () => {
    const p = await http().get(`${P}/seo/sitemap/products`).expect(200);
    expect(p.text).toContain('<loc>https://salvuspharma.com/products/pantosal-40</loc>');
    const l = await http().get(`${P}/seo/sitemap/locations`).expect(200);
    expect(l.text).toContain('https://salvuspharma.com/pcd-pharma-franchise/uttar-pradesh/lucknow');
    const b = await http().get(`${P}/seo/sitemap/blogs`).expect(200);
    expect(b.text).toContain('https://salvuspharma.com/blog/');
    const pg = await http().get(`${P}/seo/sitemap/pages`).expect(200);
    expect(pg.text).toContain('<loc>https://salvuspharma.com/</loc>');
    expect(pg.text).not.toMatch(/<loc>[^<]+\/<\/loc>\s*<\/url>[\s\S]*<loc>https:\/\/salvuspharma.com\/products\/<\/loc>/);
    await http().get(`${P}/seo/sitemap/bogus`).expect(404);
  });
  it('llms.txt and llms-full.txt', async () => {
    const a = await http().get(`${P}/seo/llms.txt`).expect(200);
    expect(a.headers['content-type']).toContain('text/plain');
    expect(a.text).toContain('# Salvus Pharma');
    expect(a.text).toContain('https://salvuspharma.com/blog/');
    const f = await http().get(`${P}/seo/llms-full.txt`).expect(200);
    expect(f.headers['content-type']).toContain('text/plain');
    expect(f.text.length).toBeGreaterThan(a.text.length);
    expect(f.text).toContain('Composition:');
  });
  it('robots.txt default allows AI bots and blocks admin/api', async () => {
    const r = await http().get(`${P}/seo/robots.txt`).expect(200);
    expect(r.headers['content-type']).toContain('text/plain');
    for (const b of ['GPTBot', 'OAI-SearchBot', 'ClaudeBot', 'anthropic-ai', 'Google-Extended', 'PerplexityBot']) expect(r.text).toContain(`User-agent: ${b}`);
    expect(r.text).toContain('Disallow: /admin');
    expect(r.text).toContain('Disallow: /api');
    expect(r.text).toContain('Sitemap: https://salvuspharma.com/sitemap.xml');
  });
  it('robots/llms admin overrides honoured and cache invalidated', async () => {
    const auth = { Authorization: `Bearer ${admin}` };
    try {
      await http().put(`${P}/admin/seo/overrides`).set(auth).send({ robotsTxt: 'User-agent: *\nDisallow: /e2e', llmsTxt: '# Custom LLMS' }).expect(200);
      expect((await http().get(`${P}/seo/robots.txt`)).text).toContain('Disallow: /e2e');
      expect((await http().get(`${P}/seo/llms.txt`)).text).toBe('# Custom LLMS');
    } finally {
      await http().put(`${P}/admin/seo/overrides`).set(auth).send({ robotsTxt: '', llmsTxt: '' }).expect(200);
    }
    expect((await http().get(`${P}/seo/robots.txt`)).text).not.toContain('/e2e');
    expect((await http().get(`${P}/seo/llms.txt`)).text).toContain('# Salvus Pharma');
  });
  it('DB-driven redirects appear after admin create and vanish after delete', async () => {
    const auth = { Authorization: `Bearer ${admin}` };
    const c = await http().post(`${P}/admin/redirects`).set(auth).send({ from: '/e2e-old', to: '/e2e-new', status: 301 }).expect(201);
    try {
      const r = await http().get(`${P}/seo/redirects`).expect(200);
      expect(r.body).toEqual(expect.arrayContaining([{ from: '/e2e-old', to: '/e2e-new', status: 301 }]));
      await http().post(`${P}/admin/redirects`).set(auth).send({ from: '/e2e-old', to: '/z', status: 301 }).expect(409);
      await http().post(`${P}/admin/redirects`).set(auth).send({ from: '/a', to: '/b', status: 200 }).expect(400);
    } finally {
      await http().delete(`${P}/admin/redirects/${c.body.id}`).set(auth).expect(200);
    }
    const r2 = await http().get(`${P}/seo/redirects`).expect(200);
    expect(r2.body.find((x: { from: string }) => x.from === '/e2e-old')).toBeUndefined();
  });
});

describe('crawler tracking', () => {
  it('stores known bot via endpoint only', async () => {
    const before = await prisma.crawlerHit.count();
    await http().post(`${P}/track/crawler`).send({ userAgent: 'Mozilla/5.0 (compatible; GPTBot/1.1)', path: '/e2e-track' }).expect(204);
    await http().post(`${P}/track/crawler`).send({ userAgent: 'Mozilla/5.0 Chrome/120', path: '/e2e-human' }).expect(204);
    expect(await prisma.crawlerHit.count()).toBe(before + 1);
    await prisma.crawlerHit.deleteMany({ where: { path: '/e2e-track' } });
  });
  it('middleware logs bot UA requests', async () => {
    await http().get(`${P}/divisions`).set('User-Agent', 'PerplexityBot/1.0').expect(200);
    await new Promise((r) => setTimeout(r, 400));
    const hit = await prisma.crawlerHit.findFirst({ where: { bot: 'PerplexityBot', path: { contains: '/divisions' } } });
    expect(hit).toBeTruthy();
    await prisma.crawlerHit.deleteMany({ where: { bot: 'PerplexityBot', path: { contains: '/divisions' } } });
  });
});

describe('RBAC', () => {
  let editor: string;
  let seoMgr: string;
  beforeAll(async () => {
    const passwordHash = await bcrypt.hash('Passw0rd!x', 4);
    await prisma.user.upsert({ where: { email: 'e2e-editor@x.com' }, update: {}, create: { email: 'e2e-editor@x.com', passwordHash, role: 'EDITOR' } });
    await prisma.user.upsert({ where: { email: 'e2e-seo@x.com' }, update: {}, create: { email: 'e2e-seo@x.com', passwordHash, role: 'SEO_MANAGER' } });
    editor = await login(app, 'e2e-editor@x.com', 'Passw0rd!x');
    seoMgr = await login(app, 'e2e-seo@x.com', 'Passw0rd!x');
  });

  it('rejects unauthenticated and malformed tokens with 401', async () => {
    await http().get(`${P}/admin/dashboard`).expect(401);
    await http().get(`${P}/admin/products`).expect(401);
    await http().get(`${P}/admin/products`).set('Authorization', 'Bearer garbage').expect(401);
    await http().put(`${P}/admin/settings/ai`).send({}).expect(401);
  });
  it('rejects wrong roles with 403', async () => {
    await http().get(`${P}/admin/settings/ai`).set('Authorization', `Bearer ${editor}`).expect(403);
    await http().get(`${P}/admin/redirects`).set('Authorization', `Bearer ${editor}`).expect(403);
    await http().get(`${P}/admin/seo/overrides`).set('Authorization', `Bearer ${editor}`).expect(403);
    await http().get(`${P}/admin/products`).set('Authorization', `Bearer ${seoMgr}`).expect(403);
    await http().put(`${P}/admin/settings/ai`).set('Authorization', `Bearer ${seoMgr}`).send({}).expect(403);
  });
  it('allows permitted roles', async () => {
    await http().get(`${P}/admin/products?limit=2`).set('Authorization', `Bearer ${editor}`).expect(200);
    await http().get(`${P}/admin/redirects`).set('Authorization', `Bearer ${seoMgr}`).expect(200);
    await http().get(`${P}/admin/dashboard`).set('Authorization', `Bearer ${editor}`).expect(200);
    await http().get(`${P}/admin/products?limit=2`).set('Authorization', `Bearer ${admin}`).expect(200);
  });
  it('super admin can read AI settings without leaking key', async () => {
    const r = await http().get(`${P}/admin/settings/ai`).set('Authorization', `Bearer ${admin}`).expect(200);
    expect(r.body).toHaveProperty('apiKeySet');
    expect(JSON.stringify(r.body)).not.toContain('apiKeyEnc');
  });
});

describe('admin CRUD', () => {
  const auth = () => ({ Authorization: `Bearer ${admin}` });
  it('product create/update/delete with molecules and public visibility', async () => {
    const div = (await http().get(`${P}/divisions`)).body[0];
    const form = (await http().get(`${P}/dosage-forms`)).body[0];
    const mol = (await http().get(`${P}/molecules/pantoprazole`)).body;
    const c = await http().post(`${P}/admin/products`).set(auth()).send({ name: 'E2E Prod', divisionId: div.id, dosageFormId: form.id, composition: 'X 10 mg', packing: '10x10', mrp: 10.5, indications: 'i', whoGmpNotes: 'w', imageUrl: '', moleculeIds: [mol.id] }).expect((r) => { if (r.status !== 201) throw new Error(JSON.stringify(r.body)); });
    try {
      expect(c.body.slug).toBe('e2e-prod');
      expect(c.body.molecules).toHaveLength(1);
      expect((await http().get(`${P}/products/e2e-prod`).expect(200)).body.mrp).toBe(10.5);
      await http().patch(`${P}/admin/products/${c.body.id}`).set(auth()).send({ mrp: 12, moleculeIds: [] }).expect(200);
      expect((await http().get(`${P}/products/e2e-prod`)).body.molecules).toHaveLength(0);
      await http().post(`${P}/admin/products`).set(auth()).send({ name: 'E2E Prod', divisionId: div.id, dosageFormId: form.id, composition: 'dup' }).expect(409);
      await http().post(`${P}/admin/products`).set(auth()).send({ name: 'No comp' }).expect(400);
    } finally {
      await http().delete(`${P}/admin/products/${c.body.id}`).set(auth()).expect(200);
    }
    await http().get(`${P}/products/e2e-prod`).expect(404);
    await http().get(`${P}/admin/products/${c.body.id}`).set(auth()).expect(404);
  });
  it('posts: create draft hidden, publish via content endpoint shows publicly with json-ld', async () => {
    const c = await http().post(`${P}/admin/posts`).set(auth()).send({ title: 'E2E Post', excerpt: 'ex', type: 'ARTICLE', bodyMarkdown: '## A\n\ntext', faq: [{ q: 'q?', a: 'a' }] }).expect(201);
    try {
      expect(c.body.status).toBe('DRAFT');
      await http().get(`${P}/posts/e2e-post`).expect(404);
      await http().post(`${P}/admin/content/${c.body.id}/publish`).set(auth()).expect(200);
      const pub = await http().get(`${P}/posts/e2e-post`).expect(200);
      expect(pub.body.jsonLd.map((x: { '@type': string }) => x['@type'])).toContain('FAQPage');
      expect((await http().get(`${P}/seo/sitemap/blogs`)).text).toContain('/blog/e2e-post');
      const prev = await http().get(`${P}/admin/content/${c.body.id}/preview`).set(auth()).expect(200);
      expect(prev.body).toEqual(expect.objectContaining({ serp: expect.any(Object), jsonLd: expect.any(Array), markdown: expect.any(String), llmView: expect.any(String) }));
    } finally {
      await http().delete(`${P}/admin/posts/${c.body.id}`).set(auth()).expect(200);
    }
    expect((await http().get(`${P}/seo/sitemap/blogs`)).text).not.toContain('/blog/e2e-post');
  });
  it('leads admin: list + patch status, no create/delete', async () => {
    const l = await http().post(`${P}/leads`).send({ type: 'PRICE_LIST', name: 'E2E Admin Lead', phone: '9876543210' }).expect(201);
    const list = await http().get(`${P}/admin/leads?q=E2E Admin`).set(auth()).expect(200);
    expect(list.body.total).toBeGreaterThanOrEqual(1);
    await http().patch(`${P}/admin/leads/${l.body.id}`).set(auth()).send({ status: 'CONTACTED' }).expect(200);
    await http().delete(`${P}/admin/leads/${l.body.id}`).set(auth()).expect(403);
    await http().get(`${P}/admin/unknown-thing`).set(auth()).expect(404);
  });
  it('dashboard shape', async () => {
    const r = await http().get(`${P}/admin/dashboard`).set(auth()).expect(200);
    for (const k of ['publishedPosts', 'draftPosts', 'indexedUrls', 'leadsTotal', 'recentLeads', 'crawlerHits', 'recentCrawlerHits']) expect(r.body).toHaveProperty(k);
  });
});

describe('AI settings (no external calls)', () => {
  const auth = () => ({ Authorization: `Bearer ${admin}` });
  it('stores key encrypted, never returns it, validates cron', async () => {
    const before = await prisma.aiSettings.findUnique({ where: { id: 'default' } });
    try {
      const r = await http().put(`${P}/admin/settings/ai`).set(auth()).send({ apiKey: 'sk-ant-api03-TESTKEY1234', tone: 'Neutral' }).expect(200);
      expect(r.body.apiKeySet).toBe(true);
      expect(r.body.last4).toBe('1234');
      expect(JSON.stringify(r.body)).not.toContain('TESTKEY');
      const row = await prisma.aiSettings.findUnique({ where: { id: 'default' } });
      expect(row!.apiKeyEnc).toBeTruthy();
      expect(row!.apiKeyEnc).not.toContain('TESTKEY');
      await http().put(`${P}/admin/settings/ai`).set(auth()).send({ cron: 'garbage' }).expect(400);
      await http().put(`${P}/admin/settings/ai`).set(auth()).send({ publishMode: 'NOPE' }).expect(400);
    } finally {
      await prisma.aiSettings.update({ where: { id: 'default' }, data: { apiKeyEnc: before!.apiKeyEnc, apiKeyLast4: before!.apiKeyLast4, tone: before!.tone } });
    }
  });
  it('generate without key returns clean 400; test endpoint returns ok:false', async () => {
    const row = await prisma.aiSettings.findUnique({ where: { id: 'default' } });
    const prevEnv = process.env.ANTHROPIC_API_KEY;
    delete process.env.ANTHROPIC_API_KEY;
    try {
      if (row?.apiKeyEnc) return; // developer has a real key stored; skip
      const g = await http().post(`${P}/admin/content/generate`).set(auth()).send({ keyword: 'x pcd', type: 'ARTICLE', mode: 'DRAFT' }).expect(400);
      expect(g.body.message).toContain('No Anthropic API key');
      const t = await http().post(`${P}/admin/settings/ai/test`).set(auth()).expect(200);
      expect(t.body.ok).toBe(false);
    } finally {
      if (prevEnv) process.env.ANTHROPIC_API_KEY = prevEnv;
    }
  });
  it('bulk queue accepts topics and lists them', async () => {
    const r = await http().post(`${P}/admin/content/bulk`).set(auth()).send({ topics: [{ keyword: 'e2e topic a', type: 'ARTICLE' }, { keyword: 'e2e topic b', type: 'MOLECULE_GUIDE' }], mode: 'DRAFT' }).expect(201);
    expect(r.body.queued).toBe(2);
    const q = await http().get(`${P}/admin/content/queue`).set(auth()).expect(200);
    expect(q.body.filter((i: { keyword: string }) => i.keyword.startsWith('e2e topic')).length).toBeGreaterThanOrEqual(2);
    await prisma.contentQueue.deleteMany({ where: { keyword: { startsWith: 'e2e topic' } } });
  });
});
