import { api } from '@/lib/api';

// A leading = + - @ would run as a formula when the file is opened in a spreadsheet.
const cell = (v: unknown) => {
  const s = String(v ?? '');
  return `"${(/^[=+\-@\t\r]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`;
};

export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const d = await api.division((await params).slug);
  if (!d) return new Response('Not found', { status: 404 });
  const rows = [['Product', 'Composition', 'Form', 'Pack', 'MRP (INR)'], ...d.products.map((p) => [p.name, p.composition, p.dosageForm.name, p.packing, p.mrp || ''])];
  return new Response('\ufeff' + rows.map((r) => r.map(cell).join(',')).join('\r\n'), {
    headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="${d.slug}-product-list.csv"`, 'X-Robots-Tag': 'noindex' },
  });
}
