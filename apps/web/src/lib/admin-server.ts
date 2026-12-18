import { API_URL } from './site';

export const AT = 'salvus_at';
export const RT = 'salvus_rt';
export const cookieOpts = (maxAge: number) => ({ httpOnly: true, secure: process.env.NODE_ENV === 'production' && process.env.INSECURE_COOKIES !== '1', sameSite: 'strict' as const, path: '/', maxAge });
export const apiUrl = (p: string) => `${API_URL}${p.startsWith('/') ? p : `/${p}`}`;
