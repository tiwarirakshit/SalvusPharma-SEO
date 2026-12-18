import { decrypt, encrypt } from './crypto.util';
import { readingMinutes, renderMarkdown, slugify } from './markdown.util';
import { buildPostJsonLd } from './jsonld.util';
import { interlink } from '../content/interlink.util';
import { parseLlmJson } from '../content/json.util';
import { detectBot } from '../track/bots';
import { isValidCron } from '../content/content.scheduler';

describe('crypto', () => {
  it('round-trips AES-256-GCM and randomises IV', () => {
    const a = encrypt('sk-ant-secret');
    expect(a).not.toContain('sk-ant');
    expect(decrypt(a)).toBe('sk-ant-secret');
    expect(encrypt('sk-ant-secret')).not.toBe(a);
  });
  it('rejects tampered ciphertext', () => {
    const [iv, tag, data] = encrypt('abc').split('.');
    expect(() => decrypt([iv, tag, Buffer.from('zzzz').toString('base64')].join('.'))).toThrow();
    expect(data).toBeTruthy();
  });
});

describe('markdown', () => {
  it('slugifies', () => expect(slugify('Hello & World! 2026')).toBe('hello-and-world-2026'));
  it('renders html with heading ids and toc, strips scripts', () => {
    const { html, toc } = renderMarkdown('# T\n\n## Alpha\n\ntext <script>alert(1)</script>\n\n### Beta\n\n## Alpha\n\n| a | b |\n|---|---|\n| 1 | 2 |');
    expect(html).toContain('<h2 id="alpha">');
    expect(html).toContain('id="alpha-2"');
    expect(html).not.toContain('<script');
    expect(html).toContain('<table>');
    expect(toc.map((t) => t.id)).toEqual(['alpha', 'beta', 'alpha-2']);
    expect(toc[1].level).toBe(3);
  });
  it('strips javascript: links', () => {
    expect(renderMarkdown('[x](javascript:alert(1))').html).not.toContain('javascript:');
  });
  it('reading minutes min 1', () => expect(readingMinutes('a b c')).toBe(1));
});

describe('jsonld', () => {
  it('builds Article/FAQPage/Drug/MedicalWebPage/Organization/Breadcrumb set', () => {
    const ld = buildPostJsonLd({ slug: 's', title: 'T', excerpt: 'e', type: 'MOLECULE_GUIDE', faq: [{ q: 'q', a: 'a' }], moleculeName: 'Pantoprazole' }) as { '@type': string }[];
    const types = ld.map((x) => x['@type']);
    expect(types).toEqual(expect.arrayContaining(['Organization', 'BreadcrumbList', 'Article', 'MedicalWebPage', 'Drug', 'FAQPage']));
    expect(JSON.stringify(ld)).toContain('https://salvuspharma.com/blog/s');
  });
  it('plain article has no Drug', () => {
    const types = (buildPostJsonLd({ slug: 's', title: 'T', excerpt: 'e', type: 'ARTICLE' }) as { '@type': string }[]).map((x) => x['@type']);
    expect(types).not.toContain('Drug');
    expect(types).not.toContain('FAQPage');
  });
});

describe('interlink', () => {
  const targets = [
    { name: 'Pantoprazole', url: '/molecules/pantoprazole' },
    { name: 'Pantosal 40', url: '/products/pantosal-40' },
  ];
  it('links first occurrence only, skips headings/tables/existing links', () => {
    const md = '# Pantoprazole\n\nPantoprazole helps. Pantoprazole again with Pantosal 40.\n\n| Pantoprazole |\n\n[Pantoprazole](/x) here';
    const r = interlink(md, targets);
    expect(r.markdown).toContain('[Pantoprazole](/molecules/pantoprazole) helps. Pantoprazole again');
    expect(r.markdown).toContain('[Pantosal 40](/products/pantosal-40)');
    expect(r.markdown.startsWith('# Pantoprazole\n')).toBe(true);
    expect(r.markdown).toContain('| Pantoprazole |');
    expect(r.added).toHaveLength(2);
  });
  it('is idempotent', () => {
    const once = interlink('Pantoprazole text', targets).markdown;
    expect(interlink(once, targets).markdown).toBe(once);
  });
  it('respects maxLinks', () => {
    expect(interlink('Pantoprazole\n\nPantosal 40', targets, 1).added).toHaveLength(1);
  });
});

describe('parseLlmJson', () => {
  it('parses fenced json with prose', () => {
    expect(parseLlmJson('Here:\n```json\n{"a":1,}\n```\nthanks')).toEqual({ a: 1 });
  });
  it('parses raw newlines inside strings', () => {
    expect(parseLlmJson('{"a":"line1\nline2"}')).toEqual({ a: 'line1\nline2' });
  });
  it('throws without json', () => expect(() => parseLlmJson('nope')).toThrow());
});

describe('bots & cron', () => {
  it.each([
    ['Mozilla/5.0 (compatible; GPTBot/1.1)', 'GPTBot'],
    ['OAI-SearchBot/1.0', 'OAI-SearchBot'],
    ['ClaudeBot/1.0', 'ClaudeBot'],
    ['anthropic-ai', 'anthropic-ai'],
    ['Google-Extended', 'Google-Extended'],
    ['PerplexityBot/1.0', 'PerplexityBot'],
    ['Mozilla/5.0 Googlebot/2.1', 'Googlebot'],
    ['Mozilla/5.0 (compatible; bingbot/2.0)', 'Bingbot'],
  ])('detects %s', (ua, bot) => expect(detectBot(ua)).toBe(bot));
  it('ignores humans', () => expect(detectBot('Mozilla/5.0 Chrome/120')).toBeNull());
  it('validates cron', () => {
    expect(isValidCron('0 */6 * * *')).toBe(true);
    expect(isValidCron('nonsense')).toBe(false);
  });
});
