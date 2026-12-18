export interface Division { id: string; slug: string; name: string; description: string; icon?: string | null; productCount: number }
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
export interface PostSummary { id: string; slug: string; title: string; excerpt: string; type: PostType; publishedAt: string; readingMinutes: number }
export interface Molecule {
  id: string; slug: string; name: string; letter: string; description: string; therapeuticClass?: string | null;
  faq: Faq[]; products: Product[]; relatedPosts: PostSummary[];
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
  jsonLd: Record<string, unknown>[]; updatedAt: string;
}
export type LeadType = 'FRANCHISE' | 'PRICE_LIST' | 'WHATSAPP' | 'CONTACT';
export interface LeadInput {
  type: LeadType; name: string; phone: string; email?: string; company?: string; state?: string; district?: string;
  message?: string; productSlug?: string; sourcePath?: string;
}
export interface RedirectRule { from: string; to: string; status: 301 | 302 }
