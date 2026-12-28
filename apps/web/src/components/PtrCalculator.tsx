'use client';
import { useState } from 'react';
import { tradePrices } from '@/lib/margin';

const FIELDS = [['mrp', 'MRP (₹, including GST)'], ['gst', 'GST rate (%)'], ['retailer', 'Retailer margin (%)'], ['stockist', 'Stockist margin (%)'], ['net', 'Your net purchase rate (₹, excluding GST, optional)']] as const;
type Key = (typeof FIELDS)[number][0];
const rs = (n: number) => `₹${n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export function PtrCalculator() {
  const [v, setV] = useState<Record<Key, string>>({ mrp: '105', gst: '5', retailer: '20', stockist: '10', net: '' });
  const n = Object.fromEntries(FIELDS.map(([k]) => [k, Number(v[k])])) as Record<Key, number>;
  const valid = n.mrp > 0 && n.gst >= 0 && [n.retailer, n.stockist].every((x) => x >= 0 && x < 100) && FIELDS.every(([k]) => Number.isFinite(n[k])) && n.net >= 0;
  const r = valid ? tradePrices(n) : null;
  const rows = r ? [['Price before GST', rs(r.base)], ['PTR (price to retailer)', rs(r.ptr)], ['PTS (price to stockist)', rs(r.pts)], ...(r.margin !== null && r.marginPct !== null ? [['Your gross margin per unit', `${r.margin < 0 ? '-' : ''}${rs(Math.abs(r.margin))} (${r.marginPct.toFixed(1)}% of PTS)`]] : [])] : [];
  return (
    <div className="card grid gap-8 p-6 sm:p-8 lg:grid-cols-2">
      <form className="grid gap-4" onSubmit={(e) => e.preventDefault()}>
        {FIELDS.map(([k, label]) => (
          <div key={k}><label className="label" htmlFor={`c-${k}`}>{label}</label><input id={`c-${k}`} className="input" type="number" inputMode="decimal" min="0" step="any" value={v[k]} onChange={(e) => setV({ ...v, [k]: e.target.value })} /></div>
        ))}
      </form>
      <div aria-live="polite">
        {r ? <dl className="divide-y divide-border">{rows.map(([k, x]) => <div key={k} className="flex items-baseline justify-between gap-4 py-4"><dt className="text-ink-2">{k}</dt><dd className="num text-xl font-semibold text-ink">{x}</dd></div>)}</dl>
          : <p className="text-ink-2">Enter an MRP above zero and margins between 0 and 99%.</p>}
      </div>
    </div>
  );
}
