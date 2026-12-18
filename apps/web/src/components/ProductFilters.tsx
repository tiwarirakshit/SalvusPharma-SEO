'use client';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { createContext, useContext, useEffect, useRef, useState, useTransition, type ReactNode } from 'react';
import type { Division, DosageForm } from '@/lib/types';

const Pending = createContext(false);

/**
 * Catalog shell: sticky glass filter bar (search with "/" shortcut, division chips, form select) wrapping the
 * server-rendered results. Filters update the URL in a transition so the old results stay visible (dimmed) until the new ones stream in.
 */
export function CatalogShell({ divisions, forms, total, children }: { divisions: Division[]; forms: DosageForm[]; total?: number; children: ReactNode }) {
  const router = useRouter();
  const path = usePathname();
  const sp = useSearchParams();
  const [pending, start] = useTransition();
  const [q, setQ] = useState(sp.get('q') ?? '');
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const input = useRef<HTMLInputElement>(null);
  const division = sp.get('division') ?? '';
  const form = sp.get('form') ?? '';
  const active = [division && divisions.find((d) => d.slug === division)?.name, form && forms.find((f) => f.slug === form)?.name, sp.get('q') && `"${sp.get('q')}"`].filter(Boolean) as string[];

  function update(k: string, v: string) {
    const next = new URLSearchParams(sp.toString());
    if (v) next.set(k, v); else next.delete(k);
    next.delete('page');
    start(() => router.replace(`${path}${next.size ? `?${next}` : ''}`, { scroll: false }));
  }
  function clear() { setQ(''); start(() => router.replace(path, { scroll: false })); }
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(t.tagName)) { e.preventDefault(); input.current?.focus(); }
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, []);

  return (
    <Pending.Provider value={pending}>
      <form role="search" aria-label="Filter products" aria-busy={pending} onSubmit={(e) => { e.preventDefault(); clearTimeout(timer.current); update('q', q); }}
        className="catalog-bar glass -mt-8 rounded-[1.4rem] p-3 shadow-[var(--shadow-md)] sm:p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative lg:w-80">
            <label className="sr-only" htmlFor="f-q">Search by name or composition</label>
            <svg className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden><circle cx="11" cy="11" r="7" /><path d="m20 20-3.500-3.500" /></svg>
            <input ref={input} id="f-q" type="search" className="input !pl-10 !pr-10" placeholder="Search name or composition" value={q}
              onChange={(e) => { setQ(e.target.value); clearTimeout(timer.current); const v = e.target.value; timer.current = setTimeout(() => update('q', v), 220); }} />
            <kbd className="num pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded-md border border-border px-1.5 text-[0.7rem] text-muted sm:block" aria-hidden>/</kbd>
          </div>
          <div className="chips-row min-w-0 flex-1" role="group" aria-label="Division">
            <button type="button" className="chip" aria-pressed={!division} onClick={() => update('division', '')}>All</button>
            {divisions.map((d) => <button key={d.id} type="button" className="chip" aria-pressed={division === d.slug} onClick={() => update('division', division === d.slug ? '' : d.slug)}>{d.name}</button>)}
          </div>
          <div className="lg:w-44">
            <label className="sr-only" htmlFor="f-form">Dosage form</label>
            <select id="f-form" className="input" value={form} onChange={(e) => update('form', e.target.value)}>
              <option value="">All forms</option>
              {forms.map((f) => <option key={f.id} value={f.slug}>{f.name}</option>)}
            </select>
          </div>
        </div>
      </form>
      <div className="mt-6 flex min-h-8 flex-wrap items-center gap-3">
        <p className="num text-sm text-muted" aria-live="polite" role="status">{pending ? 'Updating…' : total !== undefined ? `${total} products` : ''}</p>
        {active.map((a) => <span key={a} className="badge">{a}</span>)}
        {active.length > 0 && <button type="button" className="link-u text-sm text-ink-2 hover:text-ink" onClick={clear}>Clear all</button>}
      </div>
      <Results>{children}</Results>
    </Pending.Provider>
  );
}

function Results({ children }: { children: ReactNode }) {
  const pending = useContext(Pending);
  return <div className="results mt-4" data-pending={pending}>{children}</div>;
}
export const ProductFilters = CatalogShell;
