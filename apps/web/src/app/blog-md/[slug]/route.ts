import { api } from '@/lib/api';
import { abs } from '@/lib/site';

export const revalidate = 300;
export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const p = await api.post((await params).slug);
  if (!p) return new Response('Not found', { status: 404, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  const faq = p.faq?.length ? `\n\n## FAQ\n\n${p.faq.map((f) => `### ${f.q}\n\n${f.a}`).join('\n\n')}` : '';
  const md = `# ${p.title}\n\n> ${p.answerSummary || p.excerpt}\n\nSource: ${abs(`/blog/${p.slug}`)}\nPublished: ${p.publishedAt}\nUpdated: ${p.updatedAt}\n\n${p.bodyMarkdown}${faq}\n`;
  return new Response(md, { headers: { 'Content-Type': 'text/markdown; charset=utf-8', 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=86400' } });
}
