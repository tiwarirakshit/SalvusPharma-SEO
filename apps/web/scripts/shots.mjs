// Usage: WEB_PORT=3100 node scripts/shots.mjs [path] [name] [variants: dl,dd,ml,md]
// Writes screenshots/<name>-<variant>-NN.png as viewport-sized frames while scrolling (real scroll triggers reveals).
import { chromium } from '@playwright/test';
const port = process.env.WEB_PORT ?? '3000', path = process.argv[2] ?? '/', name = process.argv[3] ?? 'home';
const want = (process.argv[4] ?? 'dl,dd,ml,md').split(',');
const V = { dl: ['desktop', 'light', { width: 1440, height: 900 }], dd: ['desktop', 'dark', { width: 1440, height: 900 }], ml: ['mobile', 'light', { width: 390, height: 844 }], md: ['mobile', 'dark', { width: 390, height: 844 }] };
const b = await chromium.launch();
for (const k of want) {
  const [, scheme, vp] = V[k];
  const ctx = await b.newContext({ viewport: vp, colorScheme: scheme });
  const p = await ctx.newPage();
  await p.goto(`http://localhost:${port}${path}`, { waitUntil: 'networkidle' });
  await p.waitForTimeout(1600);
  const h = await p.evaluate(() => document.documentElement.scrollHeight);
  let n = 0;
  for (let y = 0; y < h - 10 && n < 16; y += vp.height - 60, n++) {
    await p.evaluate((v) => window.scrollTo(0, v), y); await p.waitForTimeout(1100);
    await p.screenshot({ path: `screenshots/${name}-${k}-${String(n).padStart(2, '0')}.png` });
  }
  const over = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  console.log(k, 'height', h, 'frames', n, over ? 'HORIZONTAL OVERFLOW' : 'ok');
  await ctx.close();
}
await b.close();
