import Link from 'next/link';
import type { Product } from '@/lib/types';
import { formatMrp } from '@/lib/api';

export function ProductTable({ items, caption }: { items: Product[]; caption: string }) {
  return (
    <div className="card overflow-x-auto">
      <table className="w-full min-w-[40rem] text-left text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead><tr className="border-b border-border text-muted">
          {['Product', 'Composition', 'Form', 'Pack', 'MRP'].map((h) => <th key={h} scope="col" className="px-4 py-3 font-medium">{h}</th>)}
        </tr></thead>
        <tbody>
          {items.map((p) => (
            <tr key={p.id} className="border-b border-border last:border-0">
              <th scope="row" className="px-4 py-3 font-semibold text-ink"><Link href={`/products/${p.slug}`} className="link-u">{p.name}</Link></th>
              <td className="px-4 py-3 text-ink-2">{p.composition}</td>
              <td className="px-4 py-3 text-ink-2">{p.dosageForm.name}</td>
              <td className="px-4 py-3 text-ink-2">{p.packing || 'Ask'}</td>
              <td className="num px-4 py-3">{p.mrp ? formatMrp(p.mrp) : 'Ask'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
