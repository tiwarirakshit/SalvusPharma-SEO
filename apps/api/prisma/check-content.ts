/** Validates prisma/content: shape, lengths, internal links, style rules. Exits 1 on any error. */
import { existsSync, readFileSync } from 'fs';
import { join } from 'path';
import { CATEGORIES, EXTRA_FORMS } from './seed-taxonomy';
import { DIVISIONS, DOSAGE_FORMS, MOLECULES, STATES } from './seed-data';
import { STATE_META } from './seed-geo';
import { POSTS } from './seed-posts';
import { slugify } from '../src/core/markdown.util';
import { TOPICS } from '../src/core/topics';
import { Faq, loadMolecules, loadPosts, loadTaxonomy, Source } from './content';

const errors: string[] = [];
const err = (where: string, msg: string) => errors.push(`${where}: ${msg}`);
const posts = loadPosts();
const mols = loadMolecules();
const tax = loadTaxonomy();
const WEB = join(__dirname, '../../web/src/content');
const webJson = (f: string) => (existsSync(join(WEB, f)) ? JSON.parse(readFileSync(join(WEB, f), 'utf8')) : []);
const forms = webJson('manufacturing-forms.json');
const glossary = webJson('glossary.json');

const ok = new Set<string>([
  '/', '/products', '/molecules', '/divisions', '/therapeutics', '/dosage-forms', '/pcd-pharma-franchise', '/third-party-manufacturing', '/regulatory', '/glossary', '/tools/ptr-pts-calculator', '/contact', '/blog', '/about', '/certifications', '/hi',
  ...posts.map((p) => `/blog/${p.slug}`), ...POSTS.map((p) => `/blog/${p.slug}`), ...TOPICS.map((t) => `/blog/topic/${t.slug}`),
  ...MOLECULES.map(([n]) => `/molecules/${slugify(n)}`), ...mols.map((m) => `/molecules/${m.slug}`), ...mols.map((m) => `/hi/molecules/${m.slug}`),
  ...CATEGORIES.map((c) => `/therapeutics/${c.slug}`), ...[...DOSAGE_FORMS, ...EXTRA_FORMS].map((f) => `/dosage-forms/${f.slug}`), ...DIVISIONS.map((d) => `/divisions/${d.slug}`),
  ...[...STATES.map((s) => s.name), ...Object.keys(STATE_META)].map((s) => `/pcd-pharma-franchise/${slugify(s)}`),
  ...forms.map((f: { slug: string }) => `/third-party-manufacturing/${f.slug}`),
]);
// --plan: also accept slugs that are planned but not written yet (while several writers work in parallel)
if (process.argv.includes('--plan')) {
  const plan = JSON.parse(readFileSync(join(__dirname, '../../../docs/content-plan/phase2-plan.json'), 'utf8'));
  for (const m of Object.values(plan.molecules).flat()) ok.add(`/molecules/${m}`);
  for (const x of Object.values(plan.posts).flat() as { slug: string }[]) ok.add(`/blog/${x.slug}`);
}
const links = (md: string) => [...md.matchAll(/\]\((\/[^)\s#]*)/g)].map((m) => m[1]);
const faqs = (w: string, f: Faq[] | undefined, min: number) => { if (!f || f.length < min || f.some((x) => !x.q || !x.a)) err(w, `needs ${min}+ complete FAQs`); };
const srcs = (w: string, s: Source[] | undefined, min: number) => { if (!s || s.length < min || s.some((x) => !x.title || !/^https?:\/\//.test(x.url))) err(w, `needs ${min}+ sources with URLs`); };
const len = (w: string, k: string, v: string | undefined, lo: number, hi: number) => { const l = [...(v ?? '')].length; if (l < lo || l > hi) err(w, `${k} is ${l} chars, want ${lo}-${hi}`); };
const BANNED = /\[PLACEHOLDER|lorem ipsum|—|\bNo\.? ?1 (?:pharma|company)|guaranteed (?:income|profit|returns)|medically reviewed/i;

const seen = new Set<string>();
for (const p of posts) {
  const w = `posts/${p.slug}`;
  if (seen.has(p.slug)) err(w, 'duplicate slug'); seen.add(p.slug);
  if (!TOPICS.some((t) => t.slug === p.topic)) err(w, `unknown topic ${p.topic}`);
  if (!['en', 'hi'].includes(p.lang)) err(w, `unknown lang ${p.lang}`);
  if (p.translationOf && !posts.some((x) => x.slug === p.translationOf)) err(w, `translationOf ${p.translationOf} not found`);
  len(w, 'metaTitle', p.metaTitle, 20, 65); len(w, 'metaDescription', p.metaDescription, 90, 165); len(w, 'title', p.title, 15, 100);
  const words = p.bodyMarkdown.split(/\s+/).length;
  if (words < 650) err(w, `body is thin (${words} words)`);
  const a = p.answerSummary.split(/\s+/).length;
  if (a < 30 || a > 90) err(w, `answerSummary is ${a} words`);
  if (/^# /m.test(p.bodyMarkdown)) err(w, 'body has an H1');
  const l = links(p.bodyMarkdown);
  if (l.length < 3) err(w, `only ${l.length} internal links`);
  for (const h of l) if (!ok.has(h.replace(/\/$/, '') || '/')) err(w, `broken internal link ${h}`);
  faqs(w, p.faq, 4); srcs(w, p.sources, 1);
  const hit = JSON.stringify(p).match(BANNED); if (hit) err(w, `banned text "${hit[0]}"`);
}
for (const m of mols) {
  const w = `molecules/${m.slug}`;
  if (!MOLECULES.some(([n]) => slugify(n) === m.slug)) {
    if (!m.name || !m.therapeuticClass) err(w, 'not in seed-data, so it needs name and therapeuticClass');
    if (!CATEGORIES.some((c) => c.slug === m.category)) err(w, `unknown category ${m.category}`);
    len(w, 'metaTitle', m.metaTitle, 20, 65); len(w, 'metaDescription', m.metaDescription, 90, 165);
  }
  for (const k of ['description', 'mechanism', 'forms', 'storage', 'tradeNote'] as const) if (!m[k]) err(w, `missing ${k}`);
  if (!m.uses?.length || !m.precautions?.length || !m.sideEffects?.common?.length || !m.sideEffects?.serious?.length) err(w, 'missing clinical lists');
  for (const c of m.components ?? []) if (!ok.has(`/molecules/${c}`)) err(w, `unknown component ${c}`);
  faqs(w, m.faq, 4); srcs(w, m.sources, 2); faqs(`${w} (hi)`, m.hi?.faq, 4);
  if (!/[\u0900-\u097F]/.test(m.hi?.description ?? '') || !m.hi.uses?.length || !m.hi.precautions?.length || !m.hi.sideEffects?.length) err(w, 'Hindi block incomplete');
  const hit = JSON.stringify(m).match(BANNED); if (hit) err(w, `banned text "${hit[0]}"`);
}
if (tax) {
  for (const c of CATEGORIES) if (!tax.categories[c.slug]) err('taxonomy', `missing category ${c.slug}`);
  for (const f of [...DOSAGE_FORMS, ...EXTRA_FORMS]) if (!tax.dosageForms[f.slug]) err('taxonomy', `missing form ${f.slug}`);
  for (const [k, t] of [...Object.entries(tax.categories), ...Object.entries(tax.dosageForms)]) { faqs(`taxonomy/${k}`, t.faq, 3); if (!t.description) err(`taxonomy/${k}`, 'missing description'); }
}
for (const g of glossary) if (g.link && !ok.has(g.link)) err(`glossary/${g.slug}`, `broken link ${g.link}`);
if (new Set(glossary.map((g: { slug: string }) => g.slug)).size !== glossary.length) err('glossary', 'duplicate slugs');
for (const f of forms) { faqs(`manufacturing/${f.slug}`, f.faq, 4); for (const s of f.relatedPosts ?? []) if (!ok.has(`/blog/${s}`)) err(`manufacturing/${f.slug}`, `unknown post ${s}`); }

console.log(`${posts.length} posts, ${mols.length} molecules, ${glossary.length} glossary terms, ${forms.length} manufacturing pages`);
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log('Content OK');
