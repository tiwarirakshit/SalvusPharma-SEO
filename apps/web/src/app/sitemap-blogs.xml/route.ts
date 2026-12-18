import { proxyText, emptyUrlset } from '@/lib/proxy';
export const revalidate = 300;
export const GET = () => proxyText('/seo/sitemap/blogs', emptyUrlset, 'application/xml; charset=utf-8');
