import { proxyText, emptyUrlset } from '@/lib/proxy';
export const revalidate = 300;
export const GET = () => proxyText('/seo/sitemap/molecules', emptyUrlset, 'application/xml; charset=utf-8');
