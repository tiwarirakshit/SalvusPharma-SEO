import { API_URL } from './site';
import type {
  Division, DosageForm, Molecule, MoleculeSummary, Paged, Post, PostSummary, Product, ProductDetail,
  StateDetail, StateSummary, DistrictDetail, DivisionDetail, GalleryImage, JobOpening, SearchResult,
} from './types';

const REVALIDATE = 300;

const INTERNAL = process.env.INTERNAL_API_KEY ? { 'x-internal-key': process.env.INTERNAL_API_KEY } : undefined;
const BUILDING = process.env.NEXT_PHASE === 'phase-production-build';

/**
 * Typed server fetch with ISR. Returns null ONLY for a genuine 404 (so the page can notFound()).
 * Any other failure (429, 5xx, network) throws, so Next never caches a transient API error as "not found".
 * During `next build` failures return null so a cold API cannot break the build.
 */
export async function apiGet<T>(path: string, revalidate = REVALIDATE): Promise<T | null> {
  try {
    const res = await fetch(`${API_URL}${path}`, { next: { revalidate }, headers: INTERNAL, signal: AbortSignal.timeout(8000) });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`API ${res.status} ${path}`);
    return (await res.json()) as T;
  } catch (e) {
    if (BUILDING) return null;
    throw e;
  }
}

export async function apiText(path: string, revalidate = REVALIDATE): Promise<{ body: string; type: string } | null> {
  try {
    const res = await fetch(`${API_URL}${path}`, { next: { revalidate }, headers: INTERNAL, signal: AbortSignal.timeout(8000) });
    if (!res.ok) return null;
    return { body: await res.text(), type: res.headers.get('content-type') ?? 'text/plain' };
  } catch {
    return null;
  }
}

const qs = (o: Record<string, string | number | undefined>) => {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(o)) if (v !== undefined && v !== '') p.set(k, String(v));
  const s = p.toString();
  return s ? `?${s}` : '';
};

export const api = {
  divisions: async () => (await apiGet<Division[]>('/divisions')) ?? [],
  division: (slug: string) => apiGet<DivisionDetail>(`/divisions/${encodeURIComponent(slug)}`),
  gallery: async () => (await apiGet<GalleryImage[]>('/gallery')) ?? [],
  careers: async () => (await apiGet<JobOpening[]>('/careers')) ?? [],
  search: (q: string) => apiGet<SearchResult>(`/search${qs({ q })}`, 60),
  /** Every published product, for the price list (the API caps a page at 100). */
  allProducts: async () => {
    const out: Product[] = [];
    for (let page = 1; page <= 200; page++) {
      const r = await apiGet<Paged<Product>>(`/products${qs({ page, limit: 100 })}`);
      out.push(...(r?.items ?? []));
      if (!r || out.length >= r.total || !r.items.length) break;
    }
    return out;
  },
  dosageForms: async () => (await apiGet<DosageForm[]>('/dosage-forms')) ?? [],
  products: (q: { division?: string; form?: string; q?: string; page?: number; limit?: number } = {}) =>
    apiGet<Paged<Product>>(`/products${qs({ limit: 24, ...q })}`),
  product: (slug: string) => apiGet<ProductDetail>(`/products/${encodeURIComponent(slug)}`),
  molecules: async (letter?: string) => (await apiGet<MoleculeSummary[]>(`/molecules${qs({ letter })}`)) ?? [],
  molecule: (slug: string) => apiGet<Molecule>(`/molecules/${encodeURIComponent(slug)}`),
  states: async () => (await apiGet<StateSummary[]>('/locations/states')) ?? [],
  state: (s: string) => apiGet<StateDetail>(`/locations/states/${encodeURIComponent(s)}`),
  district: (s: string, d: string) => apiGet<DistrictDetail>(`/locations/${encodeURIComponent(s)}/${encodeURIComponent(d)}`),
  posts: (q: { type?: string; topic?: string; lang?: string; page?: number; limit?: number } = {}) => apiGet<Paged<PostSummary>>(`/posts${qs(q)}`),
  post: (slug: string) => apiGet<Post>(`/posts/${encodeURIComponent(slug)}`),
};

export const formatMrp = (m: Product['mrp']) => (m === null || m === undefined || m === '' ? null : `₹${m}`);
