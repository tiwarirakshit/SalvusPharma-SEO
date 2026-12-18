import { marked } from 'marked';
import { FilterXSS, getDefaultWhiteList } from 'xss';

export interface TocItem {
  id: string;
  text: string;
  level: number;
}

export function slugify(s: string): string {
  return (
    s
      .toLowerCase()
      .replace(/&/g, ' and ')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 90) || 'section'
  );
}

const stripTags = (s: string) => s.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"').trim();

const whiteList = {
  ...getDefaultWhiteList(),
  table: [],
  thead: [],
  tbody: [],
  tr: [],
  th: ['align'],
  td: ['align'],
  code: [],
  pre: [],
  hr: [],
};
const sanitizer = new FilterXSS({
  whiteList,
  stripIgnoreTag: true,
  stripIgnoreTagBody: ['script', 'style', 'iframe', 'object', 'embed'],
  onTagAttr: (_tag, name, value) => (name === 'id' && /^[a-z0-9-]+$/i.test(value) ? `id="${value}"` : undefined),
});

/** Render markdown to sanitized HTML with heading ids and a TOC (h2/h3). */
export function renderMarkdown(md: string): { html: string; toc: TocItem[] } {
  const raw = marked.parse(md || '', { async: false, gfm: true }) as string;
  const toc: TocItem[] = [];
  const used = new Set<string>();
  const withIds = raw.replace(/<h([1-6])>([\s\S]*?)<\/h\1>/g, (_m, lvl: string, inner: string) => {
    const text = stripTags(inner);
    let id = slugify(text);
    let n = 2;
    while (used.has(id)) id = `${slugify(text)}-${n++}`;
    used.add(id);
    const level = Number(lvl);
    if (level === 2 || level === 3) toc.push({ id, text, level });
    return `<h${lvl} id="${id}">${inner}</h${lvl}>`;
  });
  const html = sanitizer.process(withIds).replace(/<a href="(https?:\/\/[^"]+)"/g, (m, href: string) =>
    href.includes('salvuspharma.com') ? m : `<a rel="nofollow noopener" href="${href}"`,
  );
  return { html, toc };
}

export function readingMinutes(md: string): number {
  const words = (md || '').split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}
