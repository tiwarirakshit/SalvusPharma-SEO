'use client';
import { useState } from 'react';
import { adminFetch, useAdminData } from '@/lib/admin-client';
import { Alert, PageHead, Pill, SkeletonRows } from '@/admin/ui';
import { useToast } from '@/admin/Toast';

interface PostLite { id: string; title: string; slug: string; status?: string }
interface Preview { serp: { title: string; url: string; description: string }; jsonLd: unknown; markdown: string; llmView: string }
interface Job { id: string; keyword: string; type: string; status: string; postId?: string; error?: string; scheduledAt?: string }
const TYPES = ['ARTICLE', 'MOLECULE_GUIDE', 'REGULATORY_FAQ'];

export default function Studio() {
  const [keyword, setKeyword] = useState('');
  const [type, setType] = useState(TYPES[0]);
  const [bulk, setBulk] = useState('');
  const [post, setPost] = useState<PostLite | null>(null);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [tab, setTab] = useState<'serp' | 'jsonLd' | 'markdown' | 'llmView'>('serp');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const queue = useAdminData<Job[]>('admin/content/queue');
  const toast = useToast();

  async function generate(mode: 'DRAFT' | 'PUBLISH') {
    setBusy(true); setMsg('Generating…');
    try {
      const p = await adminFetch<PostLite>('admin/content/generate', { method: 'POST', json: { keyword, type, mode } });
      setPost(p); setMsg(`Created "${p.title}"`); toast('ok', `Created "${p.title}"`);
      setPreview(await adminFetch<Preview>(`admin/content/${p.id}/preview`));
      queue.reload();
    } catch (x) { setMsg((x as Error).message); toast('err', (x as Error).message); } finally { setBusy(false); }
  }
  async function publish() {
    if (!post) return;
    try { await adminFetch(`admin/content/${post.id}/publish`, { method: 'POST', json: {} }); setMsg('Published'); toast('ok', 'Post published'); } catch (x) { setMsg((x as Error).message); toast('err', (x as Error).message); }
  }
  async function runBulk(mode: 'DRAFT' | 'PUBLISH') {
    const topics = bulk.split('\n').map((l) => l.trim()).filter(Boolean).map((l) => { const [k, t] = l.split('|').map((s) => s.trim()); return { keyword: k, type: TYPES.includes(t) ? t : 'ARTICLE' }; });
    try { const r = await adminFetch<{ queued: number }>('admin/content/bulk', { method: 'POST', json: { topics, mode } }); setMsg(`Queued ${r.queued}`); toast('ok', `Queued ${r.queued} topics`); queue.reload(); } catch (x) { setMsg((x as Error).message); toast('err', (x as Error).message); }
  }
  const pv = preview ? (tab === 'jsonLd' ? JSON.stringify(preview.jsonLd, null, 2) : tab === 'serp' ? `${preview.serp.title}\n${preview.serp.url}\n${preview.serp.description}` : preview[tab]) : '';
  return (
    <>
      <PageHead title="AI Content Studio" sub="Turn keywords into answer-first posts, one by one or in bulk." />
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="card space-y-4 p-5" aria-label="Generate">
          <h2 className="font-semibold tracking-[-0.015em]">Keyword to post</h2>
          <div><label className="label" htmlFor="kw">Keyword</label><input id="kw" className="input" value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="pcd pharma franchise in kerala" /></div>
          <div><label className="label" htmlFor="ty">Type</label><select id="ty" className="input" value={type} onChange={(e) => setType(e.target.value)}>{TYPES.map((t) => <option key={t}>{t}</option>)}</select></div>
          <div className="flex flex-wrap gap-2"><button className="btn btn-primary" disabled={busy || !keyword} onClick={() => generate('DRAFT')}>Generate draft</button><button className="btn btn-ghost" disabled={busy || !keyword} onClick={() => generate('PUBLISH')}>Generate and publish</button></div>
          {post && <button className="btn btn-ghost" onClick={publish}>Publish current draft</button>}
          {msg && <Alert kind="ok">{msg}</Alert>}
        </section>
        <section className="card space-y-4 p-5" aria-label="Bulk">
          <h2 className="font-semibold tracking-[-0.015em]">Bulk topic runner</h2>
          <label className="label" htmlFor="bk">One per line: keyword | TYPE</label>
          <textarea id="bk" rows={6} className="input font-mono" value={bulk} onChange={(e) => setBulk(e.target.value)} />
          <div className="flex gap-2"><button className="btn btn-primary" onClick={() => runBulk('DRAFT')}>Queue as drafts</button><button className="btn btn-ghost" onClick={() => runBulk('PUBLISH')}>Queue and publish</button></div>
        </section>
      </div>
      {preview && (
        <section className="card mt-6 p-5" aria-label="Preview">
          <div role="tablist" className="chips-row">{(['serp', 'jsonLd', 'markdown', 'llmView'] as const).map((t) => <button key={t} role="tab" aria-selected={tab === t} className="chip" onClick={() => setTab(t)}>{t === 'serp' ? 'SERP' : t === 'jsonLd' ? 'JSON-LD' : t === 'markdown' ? 'Markdown' : 'LLM view'}</button>)}</div>
          <pre className="num mt-4 max-h-96 overflow-auto whitespace-pre-wrap rounded-xl bg-surface-2 p-4 text-xs leading-relaxed">{pv}</pre>
        </section>
      )}
      <section className="card mt-6 overflow-hidden" aria-label="Queue">
        <header className="flex items-center justify-between border-b border-border px-5 py-4"><h2 className="font-semibold tracking-[-0.015em]">Queue</h2><button className="btn btn-ghost btn-sm" onClick={queue.reload}>Refresh</button></header>
        <div className="max-h-96 overflow-auto"><table className="a-table"><thead><tr><th>Keyword</th><th>Type</th><th>Status</th><th>Error</th></tr></thead>
          <tbody>
            {queue.loading && !queue.data && <SkeletonRows cols={4} rows={3} />}
            {queue.data?.map((j) => <tr key={j.id}><td className="font-medium text-ink">{j.keyword}</td><td className="num text-xs text-ink-2">{j.type}</td><td><Pill value={j.status} /></td><td className="text-danger">{j.error}</td></tr>)}
            {!queue.loading && !queue.data?.length && <tr><td colSpan={4} className="!py-10 text-center text-muted">Queue is empty.</td></tr>}
          </tbody></table></div>
      </section>
    </>
  );
}
