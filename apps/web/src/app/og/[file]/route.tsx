import { ImageResponse } from 'next/og';
import { api } from '@/lib/api';
import { SITE_NAME } from '@/lib/site';
import { topicBySlug } from '@/lib/topics';

export const revalidate = 86400;

/** Share images: /og/{post-slug}.png, or /og/default.png for every other page. */
export async function GET(_: Request, { params }: { params: Promise<{ file: string }> }) {
  const slug = (await params).file.replace(/\.png$/, '');
  const post = slug === 'default' ? null : await api.post(slug);
  if (slug !== 'default' && !post) return new Response('Not found', { status: 404 });
  // The bundled font has no Devanagari glyphs, so Hindi posts use the topic name.
  const topic = topicBySlug(post?.topic);
  const title = post ? (post.lang === 'en' ? post.title : `${topic?.name ?? 'Pharma guide'} (Hindi guide)`) : 'PCD pharma franchise and third-party manufacturing';
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 72, background: '#04100d', color: '#f1f7f4' }}>
        <div style={{ display: 'flex', fontSize: 34, color: '#bbfd6a' }}>{topic?.name ?? 'Pharma, India'}</div>
        <div style={{ display: 'flex', fontSize: title.length > 60 ? 60 : 74, lineHeight: 1.12, letterSpacing: '-0.03em' }}>{title}</div>
        <div style={{ display: 'flex', fontSize: 36 }}>{SITE_NAME}</div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
