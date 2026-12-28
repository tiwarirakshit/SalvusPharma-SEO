'use client';
import { useState } from 'react';
import { adminFetch } from '@/lib/admin-client';
import { Alert, PageHead, Panel } from '@/admin/ui';
import { useToast } from '@/admin/Toast';

interface Result {
  dryRun: boolean; total: number; created: number; updated: number; failed: number;
  newDivisions: string[]; newDosageForms: string[]; newCategories: string[]; newMolecules: string[];
  errors: { row: number; name?: string; message: string }[];
  preview: { row: number; action: 'create' | 'update'; name: string; slug: string; division: string; dosageForm: string; category: string | null; molecules: string[] }[];
}
const HEADER = 'name,composition,division,dosage_form,molecules,therapeutic_category,strength,packing,mrp,indications,who_gmp_notes,image_url,meta_title,meta_description,featured,published,slug';
const SAMPLE = `${HEADER}\nAceclo-X 100,Aceclofenac 100 mg + Paracetamol 325 mg,Pain & Inflammation,Tablet,Aceclofenac|Paracetamol,Analgesics & Anti-inflammatories,100 mg + 325 mg,10x10 Alu-Alu,82,Pain and inflammation,,,,,false,true,\n`;

export default function ImportPage() {
  const [csv, setCsv] = useState('');
  const [file, setFile] = useState('');
  const [res, setRes] = useState<Result | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const toast = useToast();

  async function run(dryRun: boolean) {
    setBusy(true); setErr('');
    try {
      const r = await adminFetch<Result>('admin/import/products', { method: 'POST', json: { csv, dryRun } });
      setRes(r);
      if (!dryRun) toast('ok', `Imported: ${r.created} created, ${r.updated} updated, ${r.failed} failed`);
    } catch (e) { setErr((e as Error).message); setRes(null); } finally { setBusy(false); }
  }
  async function onFile(f?: File) {
    if (!f) return;
    setFile(f.name); setCsv(await f.text()); setRes(null);
  }
  function template() {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([SAMPLE], { type: 'text/csv' })); a.download = 'products-import-template.csv'; a.click();
  }
  const ready = !!res && res.dryRun && res.failed === 0 && res.total > 0;
  const newBits: [string, string[]][] = res ? [['Divisions', res.newDivisions], ['Dosage forms', res.newDosageForms], ['Categories', res.newCategories], ['Molecules', res.newMolecules]] : [];

  return (
    <>
      <PageHead title="Bulk product import" sub="Upload a CSV, validate it (nothing is saved), then import. Existing products with the same slug are updated." />
      <div className="grid max-w-5xl gap-6">
        <Panel>
          <div className="grid gap-4">
            <p className="text-sm text-ink-2">
              Required columns: <code>name, composition, division, dosage_form</code>. Optional: <code>molecules</code> (separate with |; derived from composition if empty), <code>therapeutic_category</code>, <code>strength</code>, <code>packing</code>, <code>mrp</code>, <code>indications</code>, <code>who_gmp_notes</code>, <code>image_url</code>, <code>meta_title</code>, <code>meta_description</code>, <code>featured</code>, <code>published</code>, <code>slug</code>.
              Unknown divisions, dosage forms, categories and molecules are created automatically. Max 20,000 rows.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <input type="file" accept=".csv,text/csv,.txt" onChange={(e) => onFile(e.target.files?.[0])} aria-label="CSV file" />
              {file && <span className="text-sm text-muted">{file}</span>}
              <button type="button" className="btn btn-ghost" onClick={template}>Download template</button>
            </div>
            <label className="label" htmlFor="csv">Or paste CSV</label>
            <textarea id="csv" rows={8} className="input font-mono" value={csv} onChange={(e) => { setCsv(e.target.value); setRes(null); }} placeholder={HEADER} />
            <div className="flex gap-3">
              <button className="btn btn-ghost" disabled={busy || !csv.trim()} onClick={() => run(true)}>{busy ? 'Working...' : 'Validate (dry run)'}</button>
              <button className="btn btn-primary" disabled={busy || !ready} onClick={() => run(false)}>Import {res?.total ?? ''} rows</button>
            </div>
            {err && <Alert>{err}</Alert>}
          </div>
        </Panel>
        {res && (
          <Panel title={res.dryRun ? 'Validation result (nothing saved)' : 'Import complete'}>
            <p className="num text-ink">{res.total} rows: {res.created} to create, {res.updated} to update, <span className={res.failed ? 'text-red-600' : ''}>{res.failed} failed</span></p>
            {newBits.some(([, v]) => v.length) && (
              <ul className="mt-3 space-y-1 text-sm text-ink-2">
                {newBits.filter(([, v]) => v.length).map(([k, v]) => <li key={k}><strong>New {k.toLowerCase()} ({v.length}):</strong> {v.slice(0, 40).join(', ')}{v.length > 40 ? ' ...' : ''}</li>)}
              </ul>
            )}
            {res.errors.length > 0 && (
              <div className="mt-4"><Alert>{res.errors.length} row(s) have errors. Fix them and validate again before importing.</Alert>
                <table className="mt-3 w-full text-sm"><thead><tr className="text-left text-muted"><th>Row</th><th>Name</th><th>Problem</th></tr></thead>
                  <tbody>{res.errors.slice(0, 100).map((e) => <tr key={e.row}><td className="num">{e.row}</td><td>{e.name ?? '-'}</td><td>{e.message}</td></tr>)}</tbody></table>
              </div>
            )}
            {res.preview.length > 0 && (
              <div className="mt-4 overflow-x-auto"><table className="w-full text-sm"><thead><tr className="text-left text-muted"><th>Row</th><th>Action</th><th>Product</th><th>Division</th><th>Form</th><th>Category</th><th>Molecules</th></tr></thead>
                <tbody>{res.preview.map((p) => <tr key={p.row}><td className="num">{p.row}</td><td>{p.action}</td><td>{p.name}</td><td>{p.division}</td><td>{p.dosageForm}</td><td>{p.category ?? '-'}</td><td>{p.molecules.join(', ')}</td></tr>)}</tbody></table>
                <p className="mt-2 text-xs text-muted">Showing first {res.preview.length} rows.</p></div>
            )}
          </Panel>
        )}
      </div>
    </>
  );
}
