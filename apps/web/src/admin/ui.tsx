import type { ReactNode } from 'react';

export function PageHead({ title, sub, children }: { title: string; sub?: string; children?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div><h1 className="text-2xl font-semibold tracking-[-0.03em] text-ink sm:text-3xl">{title}</h1>{sub && <p className="mt-1 text-sm text-muted">{sub}</p>}</div>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </div>
  );
}

export function Panel({ title, sub, children, className = '', pad = true }: { title?: string; sub?: string; children: ReactNode; className?: string; pad?: boolean }) {
  return (
    <section className={`card ${className}`}>
      {title && <header className="border-b border-border px-5 py-4"><h2 className="font-semibold tracking-[-0.015em] text-ink">{title}</h2>{sub && <p className="text-sm text-muted">{sub}</p>}</header>}
      <div className={pad ? 'p-5' : ''}>{children}</div>
    </section>
  );
}

export function Alert({ children, kind = 'err' }: { children: ReactNode; kind?: 'err' | 'ok' }) {
  return <p role={kind === 'err' ? 'alert' : 'status'} className={`rounded-xl border px-4 py-3 text-sm ${kind === 'err' ? 'border-[color-mix(in_oklab,var(--danger)_35%,var(--border))] bg-[color-mix(in_oklab,var(--danger)_8%,transparent)] text-danger' : 'border-border bg-primary-soft text-ink'}`}>{children}</p>;
}

const TONE: Record<string, string> = { PUBLISHED: 'ok', DONE: 'ok', COMPLETED: 'ok', AVAILABLE: 'ok', ACTIVE: 'ok', true: 'ok', DRAFT: 'warn', PENDING: 'warn', QUEUED: 'warn', LIMITED: 'warn', RUNNING: 'warn', FAILED: 'bad', ERROR: 'bad', TAKEN: 'bad', false: 'bad' };
export function Pill({ value }: { value: string }) {
  return <span className="pill" data-t={TONE[value.toUpperCase()] ?? TONE[value]}>{value}</span>;
}
export const isStatus = (name: string) => /^(status|availability|enabled|published|active)$/i.test(name);

export function SkeletonRows({ cols, rows = 6 }: { cols: number; rows?: number }) {
  return <>{Array.from({ length: rows }, (_, i) => <tr key={i} aria-hidden>{Array.from({ length: cols }, (_, j) => <td key={j}><div className="skeleton h-4" style={{ width: `${50 + ((i * 7 + j * 13) % 40)}%` }} /></td>)}</tr>)}</>;
}

export const I = {
  dash: 'M4 13h6V4H4zM14 20h6V11h-6zM4 20h6v-3H4zM14 8h6V4h-6z',
  spark: 'M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.500 2.500M15.500 15.500 18 18M18 6l-2.500 2.500M8.500 15.500 6 18',
  key: 'M14 10a4 4 0 1 0-3.500 4L20 14v3h-3v3h-3l-2-2.500',
  globe: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM3 12h18M12 3c2.500 2.700 3.800 5.700 3.800 9s-1.300 6.300-3.800 9c-2.500-2.700-3.800-5.700-3.800-9S9.500 5.700 12 3Z',
  box: 'M3 7.500 12 3l9 4.500v9L12 21l-9-4.500zM3 7.500l9 4.500 9-4.500M12 12v9',
  doc: 'M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6',
  users: 'M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7ZM2.500 20a6.500 6.500 0 0 1 13 0M16 4.500a3.500 3.500 0 0 1 0 6.500M18 14a6.500 6.500 0 0 1 3.500 6',
  pin: 'M12 21s7-5.600 7-11a7 7 0 1 0-14 0c0 5.400 7 11 7 11ZM12 12.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5Z',
  mail: 'M3 6h18v12H3zM3 7l9 6 9-6',
  link: 'M10 14a4 4 0 0 0 5.700 0l3-3a4 4 0 0 0-5.700-5.700l-1 1M14 10a4 4 0 0 0-5.700 0l-3 3a4 4 0 0 0 5.700 5.700l1-1',
  list: 'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01',
  out: 'M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4M10 8l-4 4 4 4M6 12h10',
  menu: 'M4 6h16M4 12h16M4 18h16',
  eye: 'M2 12s3.500-7 10-7 10 7 10 7-3.500 7-10 7S2 12 2 12ZM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z',
  edit: 'M4 20h4L19 9l-4-4L4 16zM13 7l4 4',
  trash: 'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3',
} as const;
export function Ico({ d, className = '' }: { d: string; className?: string }) {
  return <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={d} /></svg>;
}
