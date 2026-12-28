'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, type ReactNode } from 'react';
import { ThemeToggle } from '@/components/ThemeToggle';
import { LogoutButton } from './LogoutButton';
import { RESOURCES } from './resources';
import { Ico, I } from './ui';
import { ToastProvider } from './Toast';

type Item = [href: string, label: string, icon: string];
const RICON: Record<string, string> = { products: I.box, molecules: I.spark, posts: I.doc, leads: I.users, divisions: I.list, states: I.pin, districts: I.pin, redirects: I.link, 'dosage-forms': I.box };
const GROUPS: { name: string; items: Item[] }[] = [
  { name: 'Overview', items: [['/admin/dashboard', 'Dashboard', I.dash]] },
  { name: 'Automation', items: [['/admin/studio', 'AI Content Studio', I.spark], ['/admin/settings', 'Claude API settings', I.key], ['/admin/seo', 'llms.txt / robots.txt', I.globe]] },
  { name: 'Data', items: [...Object.entries(RESOURCES).map(([k, r]) => [`/admin/r/${k}`, r.title, RICON[k] ?? I.list] as Item), ['/admin/import', 'Bulk import', I.box] as Item] },
];
const ALL = GROUPS.flatMap((g) => g.items);

function NavList({ onNav }: { onNav?: () => void }) {
  const path = usePathname();
  return (
    <nav aria-label="Admin" className="flex-1 overflow-y-auto px-2 pb-4">
      {GROUPS.map((g) => (
        <div key={g.name}>
          <p className="a-group">{g.name}</p>
          {g.items.map(([h, t, ic]) => <Link key={h} href={h} onClick={onNav} className="a-link" aria-current={path === h ? 'page' : undefined}><Ico d={ic} />{t}</Link>)}
        </div>
      ))}
    </nav>
  );
}

function Brand() {
  return (
    <Link href="/admin/dashboard" className="flex items-center gap-2.5 px-4 py-4">
      <span className="grid h-8 w-8 place-items-center rounded-xl bg-primary text-primary-ink"><svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="currentColor" aria-hidden><path d="M12 2 4 5v6c0 5 3.400 9.300 8 11 4.600-1.700 8-6 8-11V5l-8-3Z" /></svg></span>
      <span className="leading-tight"><span className="block text-[0.95rem] font-semibold tracking-[-0.02em] text-ink">Salvus</span><span className="eyebrow !text-[0.62rem] before:hidden">Admin console</span></span>
    </Link>
  );
}

export function AdminShell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const cur = ALL.find(([h]) => h === path)?.[1] ?? 'Admin';
  return (
    <ToastProvider>
      <div className="adm grid min-h-screen lg:grid-cols-[15rem_1fr]">
        <aside className="a-side hidden lg:flex"><Brand /><NavList /><div className="border-t border-border p-3"><LogoutButton /></div></aside>
        <div className="min-w-0">
          <header className="a-top">
            <button type="button" className="btn btn-ghost !min-h-10 !px-3 lg:hidden" aria-label="Open menu" aria-expanded={open} onClick={() => setOpen(true)}><Ico d={I.menu} className="h-4 w-4" /></button>
            <p className="min-w-0 flex-1 truncate text-sm text-muted"><span className="hidden sm:inline">Admin / </span><span className="font-medium text-ink">{cur}</span></p>
            <a href="/" target="_blank" rel="noopener" className="btn btn-ghost btn-sm hidden sm:inline-flex"><Ico d={I.eye} className="h-4 w-4" />View site</a>
            <ThemeToggle />
          </header>
          <main className="p-4 sm:p-8">{children}</main>
        </div>
        {open && (
          <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Admin menu">
            <button type="button" aria-label="Close menu" className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
            <aside className="a-side absolute inset-y-0 left-0 w-72 max-w-[85vw]" style={{ animation: 'sheet-in 200ms var(--ease) both', transform: 'none' }}><Brand /><NavList onNav={() => setOpen(false)} /><div className="border-t border-border p-3"><LogoutButton /></div></aside>
          </div>
        )}
      </div>
    </ToastProvider>
  );
}
