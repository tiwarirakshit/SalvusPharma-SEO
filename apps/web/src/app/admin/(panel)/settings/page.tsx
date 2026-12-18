'use client';
import { useState } from 'react';
import { adminFetch, useAdminData } from '@/lib/admin-client';
import { Alert, PageHead, Panel } from '@/admin/ui';
import { useToast } from '@/admin/Toast';

interface Ai { apiKeySet?: boolean; last4?: string; model: string; tone: string; complianceDisclaimer: string; guardrails: string; publishMode: 'DRAFT' | 'AUTO_PUBLISH'; cron: string; enabled: boolean }
const MODELS = ['claude-sonnet-4-5', 'claude-opus-4-5', 'claude-haiku-4-5', 'claude-sonnet-4-20250514'];

export default function Settings() {
  const { data, error } = useAdminData<Ai>('admin/settings/ai');
  const [edit, setEdit] = useState<Partial<Ai> & { apiKey?: string }>({});
  const [msg, setMsg] = useState('');
  const toast = useToast();
  const v = { ...data, ...edit } as Ai & { apiKey?: string };
  const set = (k: string, val: unknown) => setEdit((s) => ({ ...s, [k]: val }));
  async function save(e: React.FormEvent) {
    e.preventDefault();
    try { await adminFetch('admin/settings/ai', { method: 'PUT', json: { ...edit } }); setMsg('Saved'); toast('ok', 'Settings saved'); setEdit((s) => ({ ...s, apiKey: '' })); } catch (x) { setMsg((x as Error).message); toast('err', (x as Error).message); }
  }
  async function test() {
    try { const r = await adminFetch<{ ok: boolean; message: string }>('admin/settings/ai/test', { method: 'POST', json: {} }); setMsg(`${r.ok ? 'OK' : 'Failed'}: ${r.message}`); toast(r.ok ? 'ok' : 'err', `${r.ok ? 'Connection OK' : 'Connection failed'}: ${r.message}`); } catch (x) { setMsg((x as Error).message); toast('err', (x as Error).message); }
  }
  return (
    <>
      <PageHead title="Claude API settings" sub="Model, tone and guardrails for AI-generated content." />
      {error && <div className="mb-4 max-w-2xl"><Alert>{error}</Alert></div>}
      <Panel className="max-w-2xl"><form onSubmit={save} className="space-y-5">
        <div><label className="label" htmlFor="k">API key {data?.apiKeySet && <span className="text-muted">(set, ends in {data.last4})</span>}</label>
          <input id="k" type="password" autoComplete="off" className="input" placeholder="sk-ant-… (write-only)" value={edit.apiKey ?? ''} onChange={(e) => set('apiKey', e.target.value)} /></div>
        <div><label className="label" htmlFor="m">Model</label>
          <input id="m" list="models" className="input" value={v.model ?? ''} onChange={(e) => set('model', e.target.value)} /><datalist id="models">{MODELS.map((m) => <option key={m} value={m} />)}</datalist></div>
        <div><label className="label" htmlFor="t">Tone</label><input id="t" className="input" value={v.tone ?? ''} onChange={(e) => set('tone', e.target.value)} /></div>
        <div><label className="label" htmlFor="c">Compliance disclaimer</label><textarea id="c" rows={3} className="input" value={v.complianceDisclaimer ?? ''} onChange={(e) => set('complianceDisclaimer', e.target.value)} /></div>
        <div><label className="label" htmlFor="g">Guardrails / compliance rules</label><textarea id="g" rows={4} className="input" value={v.guardrails ?? ''} onChange={(e) => set('guardrails', e.target.value)} /></div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className="label" htmlFor="pm">Publish mode</label><select id="pm" className="input" value={v.publishMode ?? 'DRAFT'} onChange={(e) => set('publishMode', e.target.value)}><option value="DRAFT">Draft</option><option value="AUTO_PUBLISH">Auto publish</option></select></div>
          <div><label className="label" htmlFor="cr">Cadence (cron)</label><input id="cr" className="input font-mono" placeholder="0 6 * * *" value={v.cron ?? ''} onChange={(e) => set('cron', e.target.value)} /></div>
        </div>
        <label className="flex items-center gap-2.5 text-sm font-medium text-ink-2"><input type="checkbox" checked={Boolean(v.enabled)} onChange={(e) => set('enabled', e.target.checked)} /> Scheduled generation enabled</label>
        {msg && <Alert kind="ok">{msg}</Alert>}
        <div className="flex gap-2"><button className="btn btn-primary">Save</button><button type="button" className="btn btn-ghost" onClick={test}>Test connection</button></div>
      </form></Panel>
    </>
  );
}
