'use client';
import Link from 'next/link';
import { createPortal } from 'react-dom';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { ThemeToggle } from './ThemeToggle';

export interface NavGroup { title: string; links: { href: string; label: string }[] }

/** Full-screen mobile drawer with staggered links. Locks scroll, closes on Esc / route change. */
export function MobileMenu({ groups, wa }: { groups: NavGroup[]; wa: string }) {
  const [open, setOpen] = useState(false);
  const mounted = useSyncExternalStore(() => () => {}, () => true, () => false);
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    if (!open) return;
    closeRef.current?.focus();
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', k);
    return () => { window.removeEventListener('keydown', k); document.body.style.overflow = ''; };
  }, [open]);
  let i = 0;
  return (
    <>
      <button type="button" className="btn btn-ghost !min-h-10 !px-3 lg:hidden" aria-label="Open menu" aria-expanded={open} aria-controls="mobile-drawer" onClick={() => setOpen(true)}>
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden><path d="M4 8h16M4 16h16" /></svg>
      </button>
      {mounted && createPortal(
      <div id="mobile-drawer" className="drawer lg:hidden" data-open={open || undefined} role="dialog" aria-modal="true" aria-label="Site menu" aria-hidden={!open}>
        <div className="container-x flex min-h-full flex-col pb-10 pt-4">
          <div className="flex items-center justify-between">
            <span className="text-lg font-semibold tracking-tight">Menu</span>
            <div className="flex gap-2">
              <ThemeToggle />
              <button ref={closeRef} type="button" className="btn btn-ghost !min-h-10 !px-3" aria-label="Close menu" onClick={() => setOpen(false)}>
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden><path d="M6 6l12 12M18 6 6 18" /></svg>
              </button>
            </div>
          </div>
          <nav aria-label="Mobile" className="mt-8 flex-1 space-y-8" onClick={(e) => { if ((e.target as HTMLElement).closest('a')) setOpen(false); }}>
            {groups.map((g) => (
              <div key={g.title}>
                <p className="eyebrow mb-2">{g.title}</p>
                {g.links.map((l) => <Link key={l.href} href={l.href} className="d-link text-ink" style={{ '--i': i++ } as React.CSSProperties} tabIndex={open ? 0 : -1}>{l.label}</Link>)}
              </div>
            ))}
          </nav>
          <a href={wa} rel="noopener" className="btn btn-lime btn-lg mt-8" tabIndex={open ? 0 : -1}>Chat on WhatsApp</a>
        </div>
      </div>,
        document.body,
      )}
    </>
  );
}
