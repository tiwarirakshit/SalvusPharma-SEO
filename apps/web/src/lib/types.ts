export interface Division { id: string; slug: string; name: string; description: string; icon?: string | null; tagline?: string; color?: string; productCount: number }
export interface DivisionDetail extends Division {
  overview: string; highlights: string[]; faq: Faq[]; metaTitle: string; metaDescription: string; updatedAt: string;
  products: Product[]; molecules: { slug: string; name: string; category: { slug: string; name: string } | null }[];
}
export interface GalleryImage { id: string; title: string; imageUrl: string; alt: string; category: string }
export interface JobOpening { id: string; title: string; location: string; employmentType: string; description: string; createdAt: string }
export interface SearchResult {
  q: string; products: { slug: string; name: string; composition: string }[]; molecules: { slug: string; name: string }[];
  posts: { slug: string; title: string; excerpt: string }[]; divisions: { slug: string; name: string }[];
}
export interface DosageForm { id: string; slug: string; name: string }
export interface Product {
  id: string; slug: string; name: string; composition: string; packing?: string | null; mrp?: number | string | null;
  indications?: string | null; whoGmpNotes?: string | null; imageUrl?: string | null; metaTitle?: string | null; metaDescription?: string | null;
  division: { slug: string; name: string }; dosageForm: { slug: string; name: string };
  molecules: { slug: string; name: string }[]; updatedAt: string;
}
export type ProductDetail = Product & { related: Product[] };
export interface Paged<T> { items: T[]; total: number; page: number; limit: number }
export interface MoleculeSummary { id: string; slug: string; name: string; letter: string; productCount: number }
export interface Faq { q: string; a: string }
export type PostType = 'ARTICLE' | 'MOLECULE_GUIDE' | 'REGULATORY_FAQ';
export interface PostSummary { id: string; slug: string; title: string; excerpt: string; type: PostType; topic: string; lang: string; publishedAt: string; readingMinutes: number }
export interface Source { title: string; url: string }
export interface Monograph {
  schedule: string; mechanism: string; uses: string[]; sideEffects: { common: string[]; serious: string[] }; precautions: string[];
  forms: string; storage: string; tradeNote: string; sources: Source[]; regulatoryNote?: string; components?: string[];
  hi: { name: string; title: string; description: string; uses: string[]; howItWorks: string; sideEffects: string[]; precautions: string[]; faq: Faq[] };
}
export interface Molecule {
  id: string; slug: string; name: string; letter: string; description: string; therapeuticClass?: string | null;
  faq: Faq[]; products: Product[]; relatedPosts: PostSummary[]; monograph?: Monograph | null; updatedAt: string;
}
export interface StateSummary { id: string; slug: string; name: string; districtCount: number }
export interface StateDetail { id: string; slug: string; name: string; intro: string; districts: { id: string; slug: string; name: string }[] }
export type Availability = 'AVAILABLE' | 'LIMITED' | 'TAKEN';
export interface DistrictDetail {
  state: { slug: string; name: string };
  district: { id: string; slug: string; name: string; intro: string; availability: Availability; faq: Faq[]; cities: { slug: string; name: string }[] };
  featuredProducts: Product[];
}
export interface Post extends PostSummary {
  answerSummary: string; bodyMarkdown: string; bodyHtml: string; toc: { id: string; text: string; level: number }[]; faq: Faq[];
  metaTitle?: string | null; metaDescription?: string | null; canonicalUrl?: string | null; ogImage?: string | null;
  jsonLd: Record<string, unknown>[]; updatedAt: string; sources: Source[]; related: PostSummary[]; translations: { slug: string; lang: string; title: string }[];
}
export type LeadType = 'FRANCHISE' | 'PRICE_LIST' | 'WHATSAPP' | 'CONTACT';
export interface LeadInput {
  type: LeadType; name: string; phone: string; email?: string; company?: string; state?: string; district?: string;
  message?: string; productSlug?: string; sourcePath?: string;
}
export interface RedirectRule { from: string; to: string; status: 301 | 302 }
