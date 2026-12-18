// Usage: WEB_PORT=3100 node scripts/admin-shots.mjs  (server needs INSECURE_COOKIES=1). Logs in, screenshots login + panel pages.
import { chromium } from '@playwright/test';
const base = `http://localhost:${process.env.WEB_PORT ?? '3100'}`;
const b = await chromium.launch();
for (const [tag, vp, scheme] of [['dl', { width: 1440, height: 900 }, 'light'], ['dd', { width: 1440, height: 900 }, 'dark'], ['ml', { width: 390, height: 844 }, 'light']]) {
  const ctx = await b.newContext({ viewport: vp, colorScheme: scheme });
  const p = await ctx.newPage();
  await p.goto(`${base}/admin/login`, { waitUntil: 'networkidle' });
  await p.waitForTimeout(500);
  await p.screenshot({ path: `screenshots/admin-login-${tag}.png` });
  await p.getByLabel('Email').fill('admin@salvuspharma.com');
  await p.getByLabel('Password').fill('ChangeMe!2026');
  await Promise.all([p.waitForURL('**/admin/dashboard'), p.getByRole('button', { name: 'Sign in' }).click()]);
  for (const [name, path] of [['dashboard', '/admin/dashboard'], ['products', '/admin/r/products'], ['studio', '/admin/studio'], ['settings', '/admin/settings']]) {
    if (tag === 'dd' && name !== 'dashboard' && name !== 'products') continue;
    if (tag === 'ml' && name !== 'dashboard' && name !== 'products') continue;
    await p.goto(`${base}${path}`, { waitUntil: 'networkidle' });
    await p.waitForTimeout(700);
    await p.screenshot({ path: `screenshots/admin-${name}-${tag}.png` });
    if (name === 'products' && tag === 'dl') {
      await p.getByRole('button', { name: /^Edit/ }).first().click();
      await p.waitForTimeout(500);
      await p.screenshot({ path: 'screenshots/admin-sheet-dl.png' });
    }
  }
  const over = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  console.log(tag, over ? 'HORIZONTAL OVERFLOW' : 'ok');
  await ctx.close();
}
await b.close();
