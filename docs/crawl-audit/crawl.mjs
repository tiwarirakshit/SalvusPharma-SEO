import * as cheerio from 'cheerio';
import fs from 'node:fs';
const UA = 'SalvusAuditBot/1.0', CAP = 3000, CONC = 4, DELAY = 200, TMO = 10000;
const SITES = [
  { name: 'cafoli', root: 'https://cafoli.in/', hosts: ['cafoli.in', 'www.cafoli.in'], out: 'cafoli-map.json' },
  { name: 'trumac', root: 'https://trumachealthcare.net/', hosts: ['trumachealthcare.net', 'www.trumachealthcare.net'], out: 'trumac-map.json' },
];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const ASSET = /\.(jpe?g|png|gif|webp|svg|ico|pdf|zip|rar|docx?|xlsx?|pptx?|mp4|mp3|css|js|woff2?|ttf|xml|json|txt)(\?|$)/i;

async function get(url, readBody = true) {
  const chain = []; let cur = url;
  for (let i = 0; i < 10; i++) {
    const ac = new AbortController(); const t = setTimeout(() => ac.abort(), TMO);
    let res;
    try { res = await fetch(cur, { redirect: 'manual', signal: ac.signal, headers: { 'user-agent': UA, accept: 'text/html,application/xml,*/*' } }); }
    catch (e) { clearTimeout(t); return { chain, error: String(e.cause?.code || e.message), final: cur }; }
    if (res.status >= 300 && res.status < 400 && res.headers.get('location')) {
      const loc = new URL(res.headers.get('location'), cur).href;
      chain.push({ url: cur, status: res.status, to: loc }); res.body?.cancel().catch(() => {}); clearTimeout(t); cur = loc; continue;
    }
    const ct = res.headers.get('content-type') || '';
    let body = null;
    try { if (readBody && /html|xml|text|json/.test(ct)) body = await res.text(); else res.body?.cancel().catch(() => {}); } catch (e) { }
    clearTimeout(t);
    return { chain, status: res.status, final: cur, ct, body };
  }
  return { chain, error: 'redirect-loop', final: cur };
}

async function crawl(S) {
  const seen = new Map(); // url -> node
  const edges = [], externals = new Map(), q = [];
  const hostOK = (u) => S.hosts.includes(u.hostname);
  const norm = (h, base) => { try { const u = new URL(h, base); if (!/^https?:$/.test(u.protocol)) return null; u.hash = ''; return u; } catch { return null; } };
  const enqueue = (href, from, depth, inSitemap) => {
    const u = norm(href, from || S.root); if (!u) return;
    if (!hostOK(u)) { if (from) { const k = u.href; (externals.get(k) || externals.set(k, new Set()).get(k)).add(from); } return; }
    const k = u.href;
    if (from) edges.push([from, k]);
    let n = seen.get(k);
    if (!n) { n = { url: k, depth, inlinks: 0, inSitemap: !!inSitemap }; seen.set(k, n); if (!ASSET.test(u.pathname + u.search)) q.push(n); else n.asset = true; }
    if (from) n.inlinks++;
    if (inSitemap) n.inSitemap = true;
  };
  const out = { site: S.root, crawledAt: new Date().toISOString(), robots: null, sitemaps: [], nodes: [], edges: [], redirects: [], canonicals: {}, schemaTypes: {}, externalLinks: [], stats: {} };
  // robots
  const base = new URL(S.root).origin;
  const rb = await get(base + '/robots.txt');
  out.robots = { status: rb.status ?? null, error: rb.error, chain: rb.chain, body: rb.body?.slice(0, 20000) ?? null };
  const smSet = new Set([base + '/sitemap.xml', base + '/sitemap_index.xml']);
  (rb.body || '').split('\n').forEach((l) => { const m = l.match(/^\s*sitemap:\s*(\S+)/i); if (m) smSet.add(m[1]); });
  const smQ = [...smSet], smSeen = new Set(smQ), smUrls = [];
  while (smQ.length) {
    const u = smQ.shift(); await sleep(DELAY);
    const r = await get(u); const rec = { url: u, status: r.status ?? null, error: r.error, chain: r.chain, children: 0, urls: 0 };
    out.sitemaps.push(rec);
    if (r.status === 200 && r.body && /<(urlset|sitemapindex)/.test(r.body)) {
      const $ = cheerio.load(r.body, { xmlMode: true });
      $('sitemap > loc').each((_, e) => { const c = $(e).text().trim(); rec.children++; if (!smSeen.has(c)) { smSeen.add(c); smQ.push(c); } });
      $('url > loc').each((_, e) => { rec.urls++; smUrls.push($(e).text().trim()); });
    } else if (r.status === 200) rec.note = 'not valid sitemap xml (likely HTML fallback)';
  }
  enqueue(S.root, null, 0, false);
  for (const u of smUrls) enqueue(u, null, 1, true);
  let fetched = 0, capped = false, active = 0;
  const worker = async () => {
    while (true) {
      if (fetched >= CAP) { if (q.length) capped = true; return; }
      const n = q.shift();
      if (!n) { if (active === 0) return; await sleep(100); continue; }
      active++; fetched++;
      try {
        await sleep(DELAY);
        const r = await get(n.url);
        n.status = r.status ?? null; n.error = r.error; n.finalUrl = r.final; n.redirectChain = r.chain; n.contentType = r.ct;
        if (r.chain.length) out.redirects.push({ from: n.url, hops: r.chain, final: r.final, finalStatus: r.status ?? null, length: r.chain.length });
        if (r.body && /html/.test(r.ct || '')) {
          const $ = cheerio.load(r.body);
          const fu = new URL(r.final);
          n.title = $('title').first().text().trim() || null;
          n.metaDescription = $('meta[name=description]').attr('content')?.trim() || null;
          n.robotsMeta = $('meta[name=robots]').attr('content') || null;
          n.canonical = $('link[rel=canonical]').attr('href') || null;
          n.hreflang = $('link[rel=alternate][hreflang]').map((_, e) => ({ lang: $(e).attr('hreflang'), href: $(e).attr('href') })).get();
          n.og = {}; $('meta[property^="og:"]').each((_, e) => { n.og[$(e).attr('property')] = $(e).attr('content'); });
          n.h1 = $('h1').map((_, e) => $(e).text().replace(/\s+/g, ' ').trim()).get();
          n.jsonLdTypes = [];
          $('script[type="application/ld+json"]').each((_, e) => {
            try { const walk = (o) => { if (Array.isArray(o)) return o.forEach(walk); if (o && typeof o === 'object') { if (o['@type']) [].concat(o['@type']).forEach((t) => n.jsonLdTypes.push(t)); Object.values(o).forEach(walk); } }; walk(JSON.parse($(e).text())); } catch { n.jsonLdBad = true; }
          });
          n.jsonLdTypes = [...new Set(n.jsonLdTypes)];
          n.linkCount = 0;
          $('a[href]').each((_, e) => { const h = $(e).attr('href'); if (/^(mailto:|tel:|javascript:|#)/i.test(h)) return; n.linkCount++; enqueue(h, r.final, n.depth + 1); });
          n.htmlBytes = r.body.length;
          if (n.linkCount < 3 && n.htmlBytes < 3000) n.jsHint = true;
        }
        if (fetched % 100 === 0) console.log(S.name, 'fetched', fetched, 'queue', q.length);
      } catch (e) { n.error = String(e.message); }
      active--;
    }
  };
  await Promise.all(Array.from({ length: CONC }, worker));
  // fix edges: edges recorded from final url; fine
  out.nodes = [...seen.values()];
  out.edges = edges;
  for (const n of out.nodes) {
    if (n.canonical) out.canonicals[n.url] = n.canonical;
    for (const t of n.jsonLdTypes || []) out.schemaTypes[t] = (out.schemaTypes[t] || 0) + 1;
  }
  out.externalLinks = [...externals].map(([url, from]) => ({ url, from: [...from].slice(0, 5), count: from.size }));
  const html = out.nodes.filter((n) => n.title !== undefined);
  const inSm = new Set(smUrls);
  const status = {}; out.nodes.forEach((n) => { const k = n.status ?? n.error ?? (n.asset ? 'asset-notfetched' : 'unfetched'); status[k] = (status[k] || 0) + 1; });
  out.stats = {
    pagesDiscovered: out.nodes.length, pagesFetched: fetched, capped, cap: CAP, unfetchedInQueue: q.length,
    htmlPages: html.length, statusCounts: status, redirectingUrls: out.redirects.length,
    redirectChainsGt1: out.redirects.filter((r) => r.length > 1).length,
    maxDepth: Math.max(0, ...out.nodes.map((n) => n.depth)),
    sitemapUrlCount: smUrls.length, sitemapUrlsUnique: inSm.size,
    missingTitle: html.filter((n) => !n.title).length, missingMeta: html.filter((n) => !n.metaDescription).length,
    missingCanonical: html.filter((n) => !n.canonical).length, missingH1: html.filter((n) => !n.h1?.length).length,
    multiH1: html.filter((n) => n.h1?.length > 1).length, noJsonLd: html.filter((n) => !n.jsonLdTypes?.length).length,
    canonicalMismatch: html.filter((n) => n.canonical && new URL(n.canonical, n.url).href !== n.finalUrl && new URL(n.canonical, n.url).href !== n.url).length,
    jsHintPages: out.nodes.filter((n) => n.jsHint).length, externalLinkTargets: out.externalLinks.length,
  };
  fs.writeFileSync(S.out, JSON.stringify(out));
  console.log(S.name, JSON.stringify(out.stats));
}
const only = process.argv[2];
for (const S of SITES) if (!only || only === S.name) await crawl(S).catch((e) => { console.error(S.name, 'FAILED', e); fs.writeFileSync(S.out, JSON.stringify({ site: S.root, crawledAt: new Date().toISOString(), error: String(e) })); });
