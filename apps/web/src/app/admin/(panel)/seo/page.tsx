'use client';
import { useState } from 'react';
import { adminFetch, useAdminData } from '@/lib/admin-client';
import { Alert, PageHead, Panel } from '@/admin/ui';
import { useToast } from '@/admin/Toast';

interface Ov { robotsTxt?: string | null; llmsTxt?: string | null }
export default function Seo() {
  const { data, error } = useAdminData<Ov>('admin/seo/overrides');
  const [edit, setEdit] = useState<Ov>({});
  const [msg, setMsg] = useState('');
  const toast = useToast();
  const v = { ...data, ...edit };
  async function save() { try { await adminFetch('admin/seo/overrides', { method: 'PUT', json: { robotsTxt: v.robotsTxt ?? '', llmsTxt: v.llmsTxt ?? '' } }); setMsg('Saved. Empty value restores the default.'); toast('ok', 'Overrides saved'); } catch (x) { setMsg((x as Error).message); toast('err', (x as Error).message); } }
  return (
    <>
      <PageHead title="robots.txt and llms.txt overrides" sub="Leave a field empty to use the generated default." />
      {error && <div className="mb-4 max-w-4xl"><Alert>{error}</Alert></div>}
      <Panel className="max-w-4xl"><div className="grid gap-6">
        <div><label className="label" htmlFor="rb">robots.txt</label><textarea id="rb" rows={10} className="input font-mono" value={v.robotsTxt ?? ''} onChange={(e) => setEdit((s) => ({ ...s, robotsTxt: e.target.value }))} /></div>
        <div><label className="label" htmlFor="ll">llms.txt</label><textarea id="ll" rows={10} className="input font-mono" value={v.llmsTxt ?? ''} onChange={(e) => setEdit((s) => ({ ...s, llmsTxt: e.target.value }))} /></div>
        {msg && <Alert kind="ok">{msg}</Alert>}
        <div><button className="btn btn-primary" onClick={save}>Save overrides</button></div>
      </div></Panel>
    </>
  );
}
