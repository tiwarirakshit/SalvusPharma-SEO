import { cookies } from 'next/headers';
import { NextResponse, type NextRequest } from 'next/server';
import { apiUrl, AT, cookieOpts, RT } from '@/lib/admin-server';

async function forward(req: NextRequest, path: string[], token: string | undefined, body: string | undefined) {
  const url = apiUrl(`/${path.join('/')}${req.nextUrl.search}`);
  return fetch(url, {
    method: req.method, body, cache: 'no-store',
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
  });
}

async function handler(req: NextRequest, ctx: { params: Promise<{ path: string[] }> }) {
  const { path } = await ctx.params;
  const jar = await cookies();
  let token = jar.get(AT)?.value;
  const body = ['GET', 'HEAD', 'DELETE'].includes(req.method) ? undefined : await req.text();
  let renewed: { accessToken: string; refreshToken?: string } | null = null;
  let res: Response;
  try {
    res = await forward(req, path, token, body);
    if (res.status === 401 && jar.get(RT)?.value) {
      const r = await fetch(apiUrl('/auth/refresh'), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ refreshToken: jar.get(RT)!.value }), cache: 'no-store' });
      if (r.ok) {
        renewed = await r.json();
        token = renewed!.accessToken;
        res = await forward(req, path, token, body);
      }
    }
  } catch {
    return NextResponse.json({ message: 'API unreachable' }, { status: 502 });
  }
  const out = new NextResponse(res.status === 204 ? null : await res.text(), { status: res.status, headers: { 'Content-Type': res.headers.get('content-type') ?? 'application/json' } });
  if (renewed) {
    out.cookies.set(AT, renewed.accessToken, cookieOpts(60 * 60 * 24));
    if (renewed.refreshToken) out.cookies.set(RT, renewed.refreshToken, cookieOpts(60 * 60 * 24 * 30));
  }
  return out;
}
export { handler as GET, handler as POST, handler as PUT, handler as PATCH, handler as DELETE };
