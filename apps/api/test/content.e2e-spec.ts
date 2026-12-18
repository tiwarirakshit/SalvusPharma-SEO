import { INestApplication } from '@nestjs/common';
import request from 'supertest';

const mockCreate = jest.fn();
jest.mock('@anthropic-ai/sdk', () => ({
  __esModule: true,
  default: jest.fn().mockImplementation(() => ({ messages: { create: mockCreate } })),
}));

import { PrismaService } from '../src/core/prisma.service';
import { createApp, login } from './helpers';

const P = '/api/v1';
let app: INestApplication;
let prisma: PrismaService;
let auth: { Authorization: string };

const article = {
  title: 'Pantoprazole 40 mg PCD Guide E2E',
  slug: 'pantoprazole-40-pcd-guide-e2e',
  excerpt: 'Short excerpt',
  answerSummary: 'Pantoprazole is a PPI. Answer first.',
  bodyMarkdown: 'Pantoprazole is a PPI used in GERD. Pantosal 40 is our product. Consider a PCD pharma franchise in Gujarat.\n\n## Comparison\n\n| A | B |\n|---|---|\n| 1 | 2 |\n\n## Frequently asked questions\n\n### Why?\n\nBecause.',
  faq: [{ q: 'Why?', a: 'Because.' }],
  metaTitle: 'Pantoprazole PCD Guide',
  metaDescription: 'Meta description text here.',
};

beforeAll(async () => {
  process.env.ANTHROPIC_API_KEY = 'sk-ant-test-env-key-0000';
  app = await createApp();
  prisma = app.get(PrismaService);
  auth = { Authorization: `Bearer ${await login(app)}` };
});
afterAll(async () => {
  await prisma.post.deleteMany({ where: { slug: { startsWith: 'pantoprazole-40-pcd-guide-e2e' } } });
  await prisma.contentQueue.deleteMany({ where: { keyword: { startsWith: 'e2e queue' } } });
  await app.close();
});

describe('AI content engine (mocked Anthropic)', () => {
  it('generates draft from fenced/messy JSON, interlinks, builds json-ld, appends disclaimer', async () => {
    const hasDbKey = (await prisma.aiSettings.findUnique({ where: { id: 'default' } }))?.apiKeyEnc;
    if (hasDbKey) return;
    mockCreate.mockResolvedValueOnce({ content: [{ type: 'text', text: 'Sure!\n```json\n' + JSON.stringify(article) + '\n```' }] });
    const r = await request(app.getHttpServer()).post(`${P}/admin/content/generate`).set(auth).send({ keyword: 'Pantoprazole 40 PCD', type: 'MOLECULE_GUIDE', mode: 'DRAFT' }).expect(201);
    expect(r.body.status).toBe('DRAFT');
    expect(r.body.slug).toBe('pantoprazole-40-pcd-guide-e2e');
    expect(r.body.bodyMarkdown).toContain('[Pantoprazole](/molecules/pantoprazole)');
    expect(r.body.bodyMarkdown).toContain('[Pantosal 40](/products/pantosal-40)');
    expect(r.body.bodyMarkdown).toContain('For trade and informational purposes only');
    const types = r.body.jsonLd.map((x: { '@type': string }) => x['@type']);
    expect(types).toEqual(expect.arrayContaining(['Article', 'FAQPage', 'MedicalWebPage', 'Drug', 'Organization', 'BreadcrumbList']));
    expect(r.body.moleculeId).toBeTruthy();
    expect(mockCreate.mock.calls[0][0].system).toContain('answer');

    const pub = await request(app.getHttpServer()).post(`${P}/admin/content/${r.body.id}/publish`).set(auth).expect(200);
    expect(pub.body.status).toBe('PUBLISHED');
    expect((await request(app.getHttpServer()).get(`${P}/seo/sitemap/blogs`)).text).toContain('pantoprazole-40-pcd-guide-e2e');
    expect((await request(app.getHttpServer()).get(`${P}/seo/llms-full.txt`)).text).toContain('Pantoprazole 40 mg PCD Guide E2E');

    const il = await request(app.getHttpServer()).post(`${P}/admin/content/${r.body.id}/interlink`).set(auth).expect(200);
    expect(il.body.added).toEqual([]);
  });
  it('returns clean 400 when model output is not JSON', async () => {
    const hasDbKey = (await prisma.aiSettings.findUnique({ where: { id: 'default' } }))?.apiKeyEnc;
    if (hasDbKey) return;
    mockCreate.mockResolvedValueOnce({ content: [{ type: 'text', text: 'I cannot do that.' }] });
    const r = await request(app.getHttpServer()).post(`${P}/admin/content/generate`).set(auth).send({ keyword: 'zzz', type: 'ARTICLE', mode: 'DRAFT' }).expect(400);
    expect(r.body.message).toContain('parse');
  });
  it('queue processing marks FAILED with error on model failure and DONE on success', async () => {
    const hasDbKey = (await prisma.aiSettings.findUnique({ where: { id: 'default' } }))?.apiKeyEnc;
    if (hasDbKey) return;
    await request(app.getHttpServer()).post(`${P}/admin/content/bulk`).set(auth).send({ topics: [{ keyword: 'e2e queue ok', type: 'ARTICLE' }, { keyword: 'e2e queue bad', type: 'ARTICLE' }], mode: 'DRAFT' }).expect(201);
    mockCreate.mockResolvedValueOnce({ content: [{ type: 'text', text: JSON.stringify({ ...article, title: 'Queue Post E2E', slug: 'pantoprazole-40-pcd-guide-e2e-q' }) }] });
    mockCreate.mockRejectedValueOnce(Object.assign(new Error('boom'), { status: 429 }));
    // isolate: only our two items should be QUEUED
    await prisma.contentQueue.updateMany({ where: { status: 'QUEUED', keyword: { not: { startsWith: 'e2e queue' } } }, data: { status: 'FAILED' } });
    const r = await request(app.getHttpServer()).post(`${P}/admin/content/queue/run`).set(auth).expect(200);
    expect(r.body.processed).toBe(2);
    const q = (await request(app.getHttpServer()).get(`${P}/admin/content/queue`).set(auth)).body as { keyword: string; status: string; error?: string; postId?: string }[];
    const ok = q.find((i) => i.keyword === 'e2e queue ok')!;
    const bad = q.find((i) => i.keyword === 'e2e queue bad')!;
    expect(ok.status).toBe('DONE');
    expect(ok.postId).toBeTruthy();
    expect(bad.status).toBe('FAILED');
    expect(bad.error).toContain('rate limit');
  });
});
