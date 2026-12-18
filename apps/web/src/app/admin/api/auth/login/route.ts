import { NextResponse } from 'next/server';
import { apiUrl, AT, cookieOpts, RT } from '@/lib/admin-server';

export async function POST(req: Request) {
  const body = await req.text();
  let res: Response;
  try {
    res = await fetch(apiUrl('/auth/login'), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, cache: 'no-store' });
  } catch {
    return NextResponse.json({ message: 'API unreachable' }, { status: 502 });
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) return NextResponse.json({ message: data.message ?? 'Invalid credentials' }, { status: res.status });
  const out = NextResponse.json({ user: data.user });
  out.cookies.set(AT, data.accessToken, cookieOpts(60 * 60 * 24));
  out.cookies.set(RT, data.refreshToken, cookieOpts(60 * 60 * 24 * 30));
  return out;
}
