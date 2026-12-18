'use client';
import { useMemo, useState } from 'react';
import { adminFetch, useAdminData } from '@/lib/admin-client';
import type { Field, ResourceConfig } from './resources';
import { Alert, I, Ico, isStatus, PageHead, Pill, SkeletonRows } from './ui';
import { useToast } from './Toast';

type Row = Record<string, unknown> & { id: string };
interface ListRes { items: Row[]; total: number; page: number; limit: number }
interface Opt { id: string; name?: string; title?: string }

const show = (v: unknown) => (v === null || v === undefined ? '' : typeof v === 'object' ? JSON.stringify(v).slice(0, 60) : String(v));

function Options({ from, children }: { from: string; children: (o: Opt[]) => React.ReactNode }) {
  const { data } = useAdminData<ListRes | Opt[]>(`${from}?limit=500`);
  const list = Array.isArray(data) ? data : data?.items ?? [];
  return <>{children(list)}</>;
}

function FieldInput({ f, value, onChange }: { f: Field; value: unknown; onChange: (v: unknown) => void }) {
  const id = `f-${f.name}`;
  const common = { id, name: f.name, disabled: f.readOnly, required: f.required, className: 'input' };
  switch (f.type) {
    case 'textarea': return <textarea {...common} rows={4} value={show(value)} onChange={(e) => onChange(e.target.value)} />;
    case 'json': return <textarea {...common} rows={5} className="input font-mono" value={typeof value === 'string' ? value : JSON.stringify(value ?? [], null, 2)} onChange={(e) => onChange(e.target.value)} />;
    case 'number': return <input {...common} type="number" step="any" value={show(value)} onChange={(e) => onChange(e.target.value)} />;
    case 'checkbox': return <input id={id} type="checkbox" checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} />;
    case 'select':
      if (f.optionsFrom) return <Options from={f.optionsFrom}>{(o) => (
        <select {...common} value={show(value)} onChange={(e) => onChange(e.target.value)}><option value="">-</option>{o.map((x) => <option key={x.id} value={x.id}>{x.name ?? x.title}</option>)}</select>)}</Options>;
      return <select {...common} value={show(value)} onChange={(e) => onChange(e.target.value)}><option value="">-</option>{f.options?.map((x) => <option key={x}>{x}</option>)}</select>;
    case 'multiselect': return <Options from={f.optionsFrom!}>{(o) => (
      <select {...common} multiple size={6} value={(Array.isArray(value) ? value : []).map(String)} onChange={(e) => onChange([...e.target.selectedOptions].map((x) => x.value))}>{o.map((x) => <option key={x.id} value={x.id}>{x.name ?? x.title}</option>)}</select>)}</Options>;
    default: return <input {...common} value={show(value)} onChange={(e) => onChange(e.target.value)} />;
  }
}

/** Convert API row to form state (relations -> ids). */
function toForm(cfg: ResourceConfig, row: Row): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const f of cfg.fields) {
    let v = row[f.name];
    if (f.name === 'moleculeIds' && Array.isArray(row.molecules)) v = (row.molecules as { id: string }[]).map((m) => m.id);
    out[f.name] = v ?? (f.type === 'multiselect' ? [] : '');
  }
  return out;
}

function toBody(cfg: ResourceConfig, form: Record<string, unknown>) {
  const body: Record<string, unknown> = {};
  for (const f of cfg.fields) {
    if (f.readOnly) continue;
    let v = form[f.name];
    if (v === '' || v === undefined) { if (!f.required) continue; }
    if (f.type === 'number' && v !== '') v = Number(v);
    if (f.type === 'json' && typeof v === 'string') v = v ? JSON.parse(v) : [];
    if (f.name === 'status' && cfg.path.endsWith('redirects')) v = Number(v);
    body[f.name] = v;
  }
  return body;
}

export function ResourceManager({ config }: { config: ResourceConfig }) {
  const [page, setPage] = useState(1);
  const [q, setQ] = useState('');
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<Row | 'new' | null>(null);
  const [form, setForm] = useState<Record<string, unknown>>({});
  const [msg, setMsg] = useState('');
  const toast = useToast();
  const path = `${config.path}?page=${page}&limit=20${search ? `&q=${encodeURIComponent(search)}` : ''}`;
  const { data, error, loading, reload } = useAdminData<ListRes>(path);
  const cols = useMemo(() => config.fields.filter((f) => f.list), [config]);

  async function open(id: string | 'new') {
    setMsg('');
    if (id === 'new') { setForm(toForm(config, { id: '' })); setEditing('new'); return; }
    try {
      const row = await adminFetch<Row>(`${config.path}/${id}`);
      setForm(toForm(config, row)); setEditing(row);
    } catch (e) { setMsg((e as Error).message); }
  }
  async function save(e: React.FormEvent) {
    e.preventDefault();
    try {
      const body = toBody(config, form);
      if (editing === 'new') await adminFetch(config.path, { method: 'POST', json: body });
      else if (editing) await adminFetch(`${config.path}/${editing.id}`, { method: 'PATCH', json: body });
      setEditing(null); reload(); toast('ok', `${config.title} saved`);
    } catch (x) { setMsg((x as Error).message); toast('err', (x as Error).message); }
  }
  async function remove(id: string) {
    if (!confirm('Delete this record?')) return;
    try { await adminFetch(`${config.path}/${id}`, { method: 'DELETE' }); reload(); toast('ok', 'Record deleted'); } catch (x) { setMsg((x as Error).message); toast('err', (x as Error).message); }
  }

  const renderCell = (c: Field, v: unknown) => (isStatus(c.name) && v !== null && v !== '' && v !== undefined ? <Pill value={String(v)} /> : show(v));
  return (
    <section aria-label={config.title}>
      <PageHead title={config.title} sub={data ? `${data.total} ${data.total === 1 ? 'record' : 'records'}` : undefined}>
        {!config.noCreate && <button className="btn btn-primary" onClick={() => open('new')}><Ico d="M12 5v14M5 12h14" className="h-4 w-4" />New</button>}
      </PageHead>
      <form className="mb-4 flex gap-2" role="search" onSubmit={(e) => { e.preventDefault(); setPage(1); setSearch(q); }}>
        <div className="relative w-full max-w-sm">
          <label className="sr-only" htmlFor="rm-q">Search</label>
          <svg className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden><circle cx="11" cy="11" r="7" /><path d="m20 20-3.500-3.500" /></svg>
          <input id="rm-q" className="input !pl-10" placeholder="Search…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <button className="btn btn-ghost">Search</button>
        {search && <button type="button" className="btn btn-ghost" onClick={() => { setQ(''); setSearch(''); setPage(1); }}>Clear</button>}
      </form>
      {msg && !editing && <div className="mb-4"><Alert>{msg}</Alert></div>}
      {error && <div className="mb-4"><Alert>{error}</Alert></div>}
      <div className="card max-h-[70vh] overflow-auto">
        <table className="a-table">
          <thead><tr>{cols.map((c) => <th key={c.name}>{c.label ?? c.name}</th>)}<th className="text-right"><span className="sr-only">Actions</span></th></tr></thead>
          <tbody aria-busy={loading}>
            {loading && !data && <SkeletonRows cols={cols.length + 1} />}
            {data?.items.map((r) => (
              <tr key={r.id}>
                {cols.map((c) => <td key={c.name} className="max-w-xs truncate">{renderCell(c, r[c.name])}</td>)}
                <td className="whitespace-nowrap text-right">
                  <button className="btn btn-ghost btn-sm" onClick={() => open(r.id)} aria-label={`${config.readOnly ? 'View' : 'Edit'} ${show(r[cols[0]?.name]) || 'record'}`}><Ico d={config.readOnly ? I.eye : I.edit} className="h-3.5 w-3.5" />{config.readOnly ? 'View' : 'Edit'}</button>
                  {!config.noDelete && <button className="btn btn-ghost btn-sm ml-1.5 !text-danger" onClick={() => remove(r.id)} aria-label={`Delete ${show(r[cols[0]?.name]) || 'record'}`}><Ico d={I.trash} className="h-3.5 w-3.5" />Delete</button>}
                </td>
              </tr>
            ))}
            {!loading && !data?.items.length && <tr><td className="!py-14 text-center text-muted" colSpan={cols.length + 1}>{search ? 'No records match your search.' : 'No records yet.'}</td></tr>}
          </tbody>
        </table>
      </div>
      {data && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm">
          <span className="num text-muted">Page {data.page} of {Math.max(1, Math.ceil(data.total / data.limit))} · {data.total} total</span>
          <span className="flex gap-2"><button className="btn btn-ghost btn-sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>Prev</button><button className="btn btn-ghost btn-sm" disabled={page * data.limit >= data.total} onClick={() => setPage(page + 1)}>Next</button></span>
        </div>
      )}
      {editing && (
        <dialog open className="sheet m-0 h-full w-full max-w-none border-0 bg-transparent p-0" aria-label={`Edit ${config.title}`} onKeyDown={(e) => { if (e.key === 'Escape') setEditing(null); }} onClick={(e) => { if (e.target === e.currentTarget) setEditing(null); }}>
          <form onSubmit={save} className="flex flex-col" onClick={(e) => e.stopPropagation()}>
            <header className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-surface px-6 py-4">
              <h2 className="text-lg font-semibold tracking-[-0.02em]">{editing === 'new' ? 'Create' : config.readOnly ? 'View' : 'Edit'} {config.title.toLowerCase()}</h2>
              <button type="button" className="btn btn-ghost btn-sm !px-2.5" onClick={() => setEditing(null)} aria-label="Close"><Ico d="M6 6l12 12M18 6 6 18" className="h-4 w-4" /></button>
            </header>
            <div className="flex-1 space-y-4 p-6">
              {config.fields.filter((f) => !f.hideInForm).map((f) => (
                <div key={f.name}><label className="label" htmlFor={`f-${f.name}`}>{f.label ?? f.name}{f.required && ' *'}</label>
                  <FieldInput f={f} value={form[f.name]} onChange={(v) => setForm((st) => ({ ...st, [f.name]: v }))} /></div>
              ))}
              {msg && <Alert>{msg}</Alert>}
            </div>
            <footer className="sticky bottom-0 flex gap-2 border-t border-border bg-surface px-6 py-4"><button className="btn btn-primary">Save</button><button type="button" className="btn btn-ghost" onClick={() => setEditing(null)}>Cancel</button></footer>
          </form>
        </dialog>
      )}
    </section>
  );
}
