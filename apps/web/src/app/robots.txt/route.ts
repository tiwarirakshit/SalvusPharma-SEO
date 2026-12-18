import { proxyText, ROBOTS_FALLBACK } from '@/lib/proxy';
export const revalidate = 300;
export const GET = () => proxyText('/seo/robots.txt', ROBOTS_FALLBACK, 'text/plain; charset=utf-8');
