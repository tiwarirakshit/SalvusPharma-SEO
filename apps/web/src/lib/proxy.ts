import { apiText } from './api';
import { SITE_URL } from './site';

const CACHE = 'public, s-maxage=300, stale-while-revalidate=3600';

export async function proxyText(path: string, fallback: string, contentType: string): Promise<Response> {
  const r = await apiText(path);
  return new Response(r?.body ?? fallback, { status: 200, headers: { 'Content-Type': contentType, 'Cache-Control': r ? CACHE : 'public, max-age=60' } });
}

export const ROBOTS_FALLBACK = [
  ...['GPTBot', 'OAI-SearchBot', 'ClaudeBot', 'anthropic-ai', 'Google-Extended', 'PerplexityBot', 'Googlebot', 'Bingbot'].map((b) => `User-agent: ${b}\nAllow: /\nDisallow: /admin\nDisallow: /api\n`),
  'User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api\n',
  `Sitemap: ${SITE_URL}/sitemap_index.xml\n`,
].join('\n');

export const LLMS_FALLBACK = `# Salvus Pharma\n\n> WHO-GMP certified pharma manufacturer: PCD franchise and third-party manufacturing in India.\n\n- [Products](${SITE_URL}/products)\n- [Molecules](${SITE_URL}/molecules)\n- [PCD Franchise](${SITE_URL}/pcd-pharma-franchise)\n- [Guides](${SITE_URL}/blog)\n`;

export const emptyUrlset = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>';
export const indexFallback = `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${['products', 'molecules', 'locations', 'blogs'].map((n) => `<sitemap><loc>${SITE_URL}/sitemap-${n}.xml</loc></sitemap>`).join('')}</sitemapindex>`;
