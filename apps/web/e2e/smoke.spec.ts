import { expect, test, type Page } from '@playwright/test';

const API = process.env.API_URL ?? 'http://localhost:4000/api/v1';

async function first(path: string, pick: (d: any) => string | undefined): Promise<string | undefined> { // eslint-disable-line @typescript-eslint/no-explicit-any
  try {
    const r = await fetch(`${API}${path}`);
    return r.ok ? pick(await r.json()) : undefined;
  } catch { return undefined; }
}

async function assertJsonLd(page: Page) {
  const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
  expect(blocks.length).toBeGreaterThan(0);
  for (const b of blocks) {
    const j = JSON.parse(b);
    expect(j['@context']).toContain('schema.org');
    expect(j['@type']).toBeTruthy();
  }
}

test('homepage', async ({ page }) => {
  const res = await page.goto('/');
  expect(res?.status()).toBe(200);
  await expect(page.locator('h1')).toBeVisible();
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /^https?:\/\//);
  await assertJsonLd(page);
});

test('product detail', async ({ page }) => {
  const slug = await first('/products?limit=1', (d) => d.items?.[0]?.slug);
  test.skip(!slug, 'API has no products');
  await page.goto(`/products/${slug}`);
  await expect(page.locator('h1')).toBeVisible();
  await expect(page.locator('table')).toBeVisible();
  await assertJsonLd(page);
});

test('molecule page', async ({ page }) => {
  const slug = await first('/molecules', (d) => d?.[0]?.slug);
  test.skip(!slug, 'API has no molecules');
  await page.goto(`/molecules/${slug}`);
  await expect(page.locator('h1')).toBeVisible();
  await assertJsonLd(page);
});

test('blog post', async ({ page, request }) => {
  const slug = await first('/posts?limit=1', (d) => d.items?.[0]?.slug);
  test.skip(!slug, 'API has no posts');
  await page.goto(`/blog/${slug}`);
  await expect(page.locator('h1')).toBeVisible();
  await assertJsonLd(page);
  const md = await request.get(`/blog/${slug}.md`);
  expect(md.status()).toBe(200);
  expect(md.headers()['content-type']).toContain('text/markdown');
});

test('robots.txt', async ({ request }) => {
  const r = await request.get('/robots.txt');
  expect(r.status()).toBe(200);
  expect(await r.text()).toMatch(/User-agent/i);
});

test('llms.txt', async ({ request }) => {
  const r = await request.get('/llms.txt');
  expect(r.status()).toBe(200);
  expect(r.headers()['content-type']).toContain('text/plain');
});

test('sitemap_index.xml', async ({ request }) => {
  const r = await request.get('/sitemap_index.xml');
  expect(r.status()).toBe(200);
  expect(r.headers()['content-type']).toContain('xml');
  expect(await r.text()).toContain('<sitemapindex');
});

test('admin login renders and is noindex', async ({ page }) => {
  await page.goto('/admin/login');
  await expect(page.getByLabel('Email')).toBeVisible();
  await expect(page.getByLabel('Password')).toBeVisible();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
});

test('admin redirects when logged out', async ({ page }) => {
  await page.goto('/admin/dashboard');
  await expect(page).toHaveURL(/\/admin\/login/);
});
