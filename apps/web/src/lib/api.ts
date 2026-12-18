import { API_URL } from './site';
import type {
  Division, DosageForm, Molecule, MoleculeSummary, Paged, Post, PostSummary, Product, ProductDetail,
  StateDetail, StateSummary, DistrictDetail,
} from './types';

const REVALIDATE = 300;

/** Typed server fetch with ISR. Returns null on 404 or any failure (build-safe). */
export async function apiGet<T>(path: string, revalidate = REVALIDATE): Promise<T | null> {
  try {
    const res = await fetch(`${API_URL}${path}`, { next: { revalidate }, signal: AbortSignal.timeout(8000) });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export async function apiText(path: string, revalidate = REVALIDATE): Promise<{ body: string; type: string } | null> {
  try {
    const res = await fetch(`${API_URL}${path}`, { next: { revalidate }, signal: AbortSignal.timeout(8000) });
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
  dosageForms: async () => (await apiGet<DosageForm[]>('/dosage-forms')) ?? [],
  products: (q: { division?: string; form?: string; q?: string; page?: number; limit?: number } = {}) =>
    apiGet<Paged<Product>>(`/products${qs({ limit: 24, ...q })}`),
  product: (slug: string) => apiGet<ProductDetail>(`/products/${encodeURIComponent(slug)}`),
  molecules: async (letter?: string) => (await apiGet<MoleculeSummary[]>(`/molecules${qs({ letter })}`)) ?? [],
  molecule: (slug: string) => apiGet<Molecule>(`/molecules/${encodeURIComponent(slug)}`),
  states: async () => (await apiGet<StateSummary[]>('/locations/states')) ?? [],
  state: (s: string) => apiGet<StateDetail>(`/locations/states/${encodeURIComponent(s)}`),
  district: (s: string, d: string) => apiGet<DistrictDetail>(`/locations/${encodeURIComponent(s)}/${encodeURIComponent(d)}`),
  posts: (q: { type?: string; page?: number; limit?: number } = {}) => apiGet<Paged<PostSummary>>(`/posts${qs(q)}`),
  post: (slug: string) => apiGet<Post>(`/posts/${encodeURIComponent(slug)}`),
};

export const formatMrp = (m: Product['mrp']) => (m === null || m === undefined || m === '' ? null : `₹${m}`);
