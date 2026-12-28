import { existsSync, readdirSync, readFileSync } from 'fs';
import { join } from 'path';

export interface Faq { q: string; a: string }
export interface Source { title: string; url: string }
export interface PostFile {
  slug: string; title: string; metaTitle: string; metaDescription: string; excerpt: string; keyword: string;
  type: 'ARTICLE' | 'MOLECULE_GUIDE' | 'REGULATORY_FAQ'; topic: string; lang: string; translationOf?: string;
  answerSummary: string; faq: Faq[]; sources: Source[]; bodyMarkdown: string;
}
export interface MoleculeFile {
  slug: string; description: string; schedule: string; mechanism: string; uses: string[];
  sideEffects: { common: string[]; serious: string[] }; precautions: string[]; forms: string; storage: string; tradeNote: string;
  faq: Faq[]; hi: { name: string; title: string; description: string; uses: string[]; howItWorks: string; sideEffects: string[]; precautions: string[]; faq: Faq[] };
  sources: Source[];
  /** Required when the molecule is not in seed-data MOLECULES: the seed creates the row from these. */
  /** Combination products: slugs of the active ingredients that have their own page. */
  components?: string[];
  /** Combinations and restricted drugs: Indian regulatory position, with the source in `sources`. */
  regulatoryNote?: string;
  name?: string; therapeuticClass?: string; category?: string; aliases?: string[]; metaTitle?: string; metaDescription?: string;
}
export interface TaxonomyEntry { description: string; metaTitle: string; metaDescription: string; faq: Faq[] }
export interface TaxonomyFile { categories: Record<string, TaxonomyEntry>; dosageForms: Record<string, TaxonomyEntry> }

const ROOT = join(__dirname, 'content');
const files = (dir: string, ext: string) => (existsSync(join(ROOT, dir)) ? readdirSync(join(ROOT, dir)).filter((f) => f.endsWith(ext)).sort() : []);

export function parsePost(file: string, raw: string): PostFile {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!m) throw new Error(`${file}: missing front matter`);
  return { ...JSON.parse(m[1]), bodyMarkdown: m[2].trim() };
}
export const loadPosts = (): PostFile[] => files('posts', '.md').map((f) => parsePost(f, readFileSync(join(ROOT, 'posts', f), 'utf8')));
export const loadMolecules = (): MoleculeFile[] => files('molecules', '.json').map((f) => JSON.parse(readFileSync(join(ROOT, 'molecules', f), 'utf8')));
export const loadTaxonomy = (): TaxonomyFile | null => {
  const p = join(ROOT, 'data', 'taxonomy.json');
  return existsSync(p) ? JSON.parse(readFileSync(p, 'utf8')) : null;
};
