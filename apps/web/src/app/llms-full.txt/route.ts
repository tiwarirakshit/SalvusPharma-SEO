import { proxyText, LLMS_FALLBACK } from '@/lib/proxy';
export const revalidate = 300;
export const GET = () => proxyText('/seo/llms-full.txt', LLMS_FALLBACK, 'text/plain; charset=utf-8');
