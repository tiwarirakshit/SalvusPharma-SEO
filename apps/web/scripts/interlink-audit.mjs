#!/usr/bin/env node
// Crawl the site from "/" and verify the interlinking graph.
// Usage: node scripts/interlink-audit.mjs [--base http://localhost:3000] [--max 2000] [--conc 8]
// Reports: broken links, non-canonical/redirecting internal links, pages missing canonical/h1/JSON-LD/breadcrumb,
// and sitemap URLs that the crawl could not reach through links (orphans).
const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > -1 ? process.argv[i + 1] : d; };
const BASE = arg('base', 'http://localhost:3000').replace(/\/$/, '');
const MAX = Number(arg('max', 2000)); const CONC = Number(arg('conc', 8));
const norm = (u) => { try { const x = new URL(u, BASE); if (x.origin !== new URL(BASE).origin) return null; x.hash = ''; x.search = ''; return x.pathname.replace(/(.)\/$/, '$1'); } catch { return null; } };
const skip = (p) => /^\/(admin|api|_next)/.test(p) || /\.(xml|txt|md|svg|png|jpg|webp|ico|pdf)$/.test(p);

const sitemapUrls = new Set();
const index = await (await fetch(`${BASE}/sitemap.xml`)).text();
for (const m of index.matchAll(/<loc>([^<]+)<\/loc>/g)) {
  try {
    const x = await (await fetch(BASE + new URL(m[1]).pathname)).text();
    for (const u of x.matchAll(/<loc>([^<]+)<\/loc>/g)) { const p = norm(new URL(u[1]).pathname); if (p) sitemapUrls.add(p); }
  } catch (e) { console.error('sitemap', m[1], e.message); }
}
console.log(`sitemap URLs: ${sitemapUrls.size}`);

const seen = new Map(); const queue = ['/']; const inlinks = new Map(); const problems = { broken: [], redirectLinks: [], noCanonical: [], badCanonical: [], noH1: [], noJsonLd: [], noBreadcrumb: [], noTitle: [] };
const enqueue = (p, from) => { inlinks.set(p, (inlinks.get(p) ?? 0) + 1); if (!seen.has(p) && !queue.includes(p) && !skip(p)) queue.push(p); };

async function visit(p) {
  let res;
  try { res = await fetch(BASE + p, { redirect: 'manual', signal: AbortSignal.timeout(60000) }); } catch (e) { seen.set(p, { status: 0 }); problems.broken.push([p, 'fetch error']); return; }
  seen.set(p, { status: res.status });
  if (res.status >= 300 && res.status < 400) { problems.redirectLinks.push([p, `${res.status} -> ${res.headers.get('location')}`]); return; }
  if (res.status !== 200) { problems.broken.push([p, res.status]); return; }
  if (!(res.headers.get('content-type') ?? '').includes('html')) return;
  const html = await res.text();
  const canon = html.match(/<link[^>]+rel="canonical"[^>]+href="([^"]+)"/)?.[1] ?? html.match(/<link[^>]+href="([^"]+)"[^>]+rel="canonical"/)?.[1];
  if (!canon) problems.noCanonical.push(p); else if (new URL(canon, BASE).pathname.replace(/(.)\/$/, '$1') !== p) problems.badCanonical.push([p, canon]);
  if (!/<h1[\s>]/.test(html)) problems.noH1.push(p);
  if (!/<title>[^<]+/.test(html)) problems.noTitle.push(p);
  if (!/application\/ld\+json/.test(html)) problems.noJsonLd.push(p);
  if (p !== '/' && !/BreadcrumbList/.test(html)) problems.noBreadcrumb.push(p);
  for (const m of html.matchAll(/<a\s[^>]*href="([^"]+)"/g)) { const t = norm(m[1]); if (t && !skip(t)) enqueue(t, p); }
}

let active = 0; let done = 0;
await new Promise((resolve) => {
  const pump = () => {
    while (active < CONC && queue.length && seen.size + active < MAX) {
      const p = queue.shift(); if (seen.has(p)) continue; active++; seen.set(p, { status: -1 });
      visit(p).finally(() => { active--; done++; if (done % 100 === 0) console.log(`  crawled ${done}, queue ${queue.length}`); pump(); });
    }
    if (!active && (!queue.length || seen.size >= MAX)) resolve();
  };
  pump();
});

const shape = (p) => p.split('/').filter(Boolean).map((x, i) => (i === 1 ? ':slug' : i >= 2 ? ':loc' : x)).join('/');
const byShape = {}; for (const [p] of problems.broken) byShape[shape(p)] = (byShape[shape(p)] ?? 0) + 1;
if (problems.broken.length) console.log('broken by route shape:', JSON.stringify(byShape));
const orphans = [...sitemapUrls].filter((u) => !inlinks.has(u) && u !== '/');
const unreached = [...sitemapUrls].filter((u) => !seen.has(u));
console.log(`\ncrawled ${seen.size} pages (max ${MAX})`);
for (const [k, v] of Object.entries(problems)) console.log(`${k.padEnd(14)} ${v.length}${v.length ? '  e.g. ' + JSON.stringify(v.slice(0, 3)) : ''}`);
console.log(`sitemap URLs with zero inlinks (orphans): ${orphans.length}${orphans.length ? '  e.g. ' + orphans.slice(0, 5).join(' ') : ''}`);
console.log(`sitemap URLs not reached within crawl cap: ${unreached.length}`);
const hard = problems.broken.length + problems.redirectLinks.length + problems.badCanonical.length + orphans.length;
process.exit(hard ? 1 : 0);
