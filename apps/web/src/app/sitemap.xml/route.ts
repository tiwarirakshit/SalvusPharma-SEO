import { proxyText, indexFallback } from '@/lib/proxy';
export const revalidate = 300;
export const GET = () => proxyText('/seo/sitemap/index', indexFallback, 'application/xml; charset=utf-8');
