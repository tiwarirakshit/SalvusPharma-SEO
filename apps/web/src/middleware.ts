import { NextResponse, type NextFetchEvent, type NextRequest } from 'next/server';

const API = process.env.API_URL ?? 'http://localhost:4000/api/v1';
const BOTS = /GPTBot|OAI-SearchBot|ChatGPT-User|ClaudeBot|Claude-Web|anthropic-ai|Google-Extended|PerplexityBot|Googlebot|Bingbot|CCBot|Bytespider|Applebot-Extended|cohere-ai/i;

interface Rule { from: string; to: string; status: number }
let cache: { at: number; map: Map<string, Rule> } = { at: 0, map: new Map() };
let inflight: Promise<void> | null = null;

async function refresh() {
  try {
    const res = await fetch(`${API}/seo/redirects`, { signal: AbortSignal.timeout(2000), cache: 'no-store' });
    if (res.ok) {
      const rules = (await res.json()) as Rule[];
      cache = { at: Date.now(), map: new Map(rules.map((r) => [r.from.replace(/\/$/, '') || '/', r])) };
      return;
    }
  } catch {}
  cache = { ...cache, at: Date.now() - 50_000 }; // retry in ~10s on failure
}
async function rules() {
  if (Date.now() - cache.at > 60_000) {
    inflight ??= refresh().finally(() => { inflight = null; });
    if (cache.at === 0) await inflight; // first load blocks, later refreshes are stale-while-revalidate
  }
  return cache.map;
}

export async function middleware(req: NextRequest, event: NextFetchEvent) {
  const { pathname, search } = req.nextUrl;
  const ua = req.headers.get('user-agent') ?? '';
  if (ua && BOTS.test(ua)) {
    event.waitUntil(fetch(`${API}/track/crawler`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ userAgent: ua, path: pathname }) }).catch(() => undefined));
  }
  if (pathname.startsWith('/admin')) {
    if (!pathname.startsWith('/admin/api') && pathname !== '/admin/login' && !req.cookies.get('salvus_at') && !req.cookies.get('salvus_rt')) {
      return NextResponse.redirect(new URL('/admin/login', req.url));
    }
    return NextResponse.next();
  }
  const key = pathname.replace(/\/$/, '') || '/';
  const rule = (await rules()).get(key);
  if (rule) {
    const target = new URL(rule.to, req.url);
    if (!rule.to.includes('?')) target.search = search;
    return NextResponse.redirect(target, rule.status === 302 ? 302 : 301);
  }
  return NextResponse.next();
}

export const config = { matcher: ['/((?!_next/static|_next/image|favicon.ico|icon.svg|og.svg).*)'] };
