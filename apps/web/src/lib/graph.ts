import { apiGet } from './api';
import type { Faq, Product } from './types';

export type Ref = { slug: string; name: string };
export type CountRef = Ref & { count: number };
export type StateRef = Ref & { abbr?: string };

export interface ProductGraph {
  product: Product & { therapeuticCategory?: Ref | null; strength?: string; faq?: Faq[] };
  sameMolecule: Product[]; otherForms: Product[]; sameDosageForm: Product[]; sameDivision: Product[]; sameCategory: Product[]; featured: Product[];
  states: StateRef[];
}
export interface MoleculeGraph {
  id: string; slug: string; name: string; letter: string; description: string; aliases: string[]; therapeuticClass?: string; metaTitle: string; metaDescription: string;
  faq: Faq[]; category: Ref | null; divisions: CountRef[]; dosageForms: CountRef[]; relatedMolecules: Ref[]; components: Ref[]; combinations: Ref[]; sameLetter: Ref[]; featured: Product[]; states: StateRef[];
}
export interface DivisionGraph {
  id: string; slug: string; name: string; description: string; aliases: string[]; metaTitle: string; metaDescription: string; faq: Faq[];
  molecules: CountRef[]; dosageForms: CountRef[]; categories: CountRef[]; products: Product[]; featured: Product[]; states: StateRef[]; productCount: number;
}
export interface CategoryGraph {
  id: string; slug: string; name: string; description: string; aliases: string[]; metaTitle: string; metaDescription: string; faq: Faq[];
  molecules: CountRef[]; divisions: CountRef[]; dosageForms: CountRef[]; products: Product[]; states: StateRef[]; otherCategories: Ref[]; productCount: number;
}
export interface FormGraph {
  id: string; slug: string; name: string; description: string; aliases: string[]; metaTitle: string; metaDescription: string; faq: Faq[];
  molecules: CountRef[]; divisions: CountRef[]; categories: CountRef[]; products: Product[]; states: StateRef[]; otherForms: Ref[]; productCount: number;
}
export interface CategorySummary { id: string; slug: string; name: string; description: string; productCount: number; moleculeCount: number }
export interface LocationGraph {
  state: { slug: string; name: string; abbr: string; aliases: string[]; intro: string; metaTitle: string; metaDescription: string; faq: Faq[] };
  districts: Ref[];
  district: null | { slug: string; name: string; aliases: string[]; intro: string; availability: 'AVAILABLE' | 'LIMITED' | 'TAKEN'; faq: Faq[]; cities: Ref[] };
  siblingDistricts: Ref[]; divisions: CountRef[]; categories: CountRef[]; dosageForms: CountRef[]; topMolecules: CountRef[]; featured: Product[]; otherStates: Ref[];
}
export type CityGraph = LocationGraph & { city: { slug: string; name: string; aliases: string[]; intro: string }; siblingCities: Ref[] };
export type ScopeType = 'molecule' | 'product' | 'division' | 'therapeutic' | 'dosage-form';
export interface ScopeGraph {
  type: ScopeType;
  entity: { slug: string; name: string; description?: string; path: string; label: string };
  location: { state: LocationGraph['state']; district: LocationGraph['district']; districts: Ref[]; siblingDistricts: Ref[]; otherStates: Ref[] };
  products: Product[]; divisions: CountRef[]; dosageForms: CountRef[]; categories: CountRef[]; molecules: CountRef[];
}
export interface IndexGraph { states: { slug: string; districts: { slug: string }[] }[]; molecules: string[]; products: string[]; divisions: string[]; categories: string[]; forms: string[]; hindiMolecules?: string[] }

const e = encodeURIComponent;
export const graph = {
  product: (s: string) => apiGet<ProductGraph>(`/graph/product/${e(s)}`),
  molecule: (s: string) => apiGet<MoleculeGraph>(`/graph/molecule/${e(s)}`),
  division: (s: string) => apiGet<DivisionGraph>(`/graph/division/${e(s)}`),
  category: (s: string) => apiGet<CategoryGraph>(`/graph/therapeutic/${e(s)}`),
  form: (s: string) => apiGet<FormGraph>(`/graph/dosage-form/${e(s)}`),
  categories: async () => (await apiGet<CategorySummary[]>('/therapeutics')) ?? [],
  city: (st: string, d: string, c: string) => apiGet<CityGraph>(`/graph/city/${e(st)}/${e(d)}/${e(c)}`),
  location: (st: string, d?: string) => apiGet<LocationGraph>(`/graph/location/${e(st)}${d ? `/${e(d)}` : ''}`),
  scope: (type: ScopeType, slug: string, st: string, d?: string) => apiGet<ScopeGraph>(`/graph/scope/${type}/${e(slug)}/${e(st)}${d ? `/${e(d)}` : ''}`),
  resolve: (q: string) => apiGet<{ type: string; path: string }>(`/resolve?q=${e(q)}`),
  index: () => apiGet<IndexGraph>('/graph/index', 3600),
};

/** URL builders: single source of truth for canonical paths. */
export const paths = {
  product: (s: string) => `/products/${s}`,
  molecule: (s: string) => `/molecules/${s}`,
  division: (s: string) => `/divisions/${s}`,
  category: (s: string) => `/therapeutics/${s}`,
  form: (s: string) => `/dosage-forms/${s}`,
  state: (s: string) => `/pcd-pharma-franchise/${s}`,
  district: (s: string, d: string) => `/pcd-pharma-franchise/${s}/${d}`,
  city: (s: string, d: string, c: string) => `/pcd-pharma-franchise/${s}/${d}/${c}`,
  scope: (base: string, st: string, d?: string) => `${base}/${st}${d ? `/${d}` : ''}`,
};
