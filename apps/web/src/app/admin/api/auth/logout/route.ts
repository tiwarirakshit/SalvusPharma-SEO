import { NextResponse } from 'next/server';
import { AT, cookieOpts, RT } from '@/lib/admin-server';

export async function POST() {
  const out = NextResponse.json({ ok: true });
  out.cookies.set(AT, '', cookieOpts(0));
  out.cookies.set(RT, '', cookieOpts(0));
  return out;
}
