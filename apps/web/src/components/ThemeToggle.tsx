'use client';

/** Toggles light/dark. Initial theme is resolved pre-paint by the inline script in layout.tsx. */
export function ThemeToggle({ className = '' }: { className?: string }) {
  const toggle = () => {
    const root = document.documentElement;
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    const apply = () => { root.dataset.theme = next; };
    try { localStorage.setItem('theme', next); } catch {}
    const vt = (document as Document & { startViewTransition?: (cb: () => void) => unknown }).startViewTransition;
    if (vt && !matchMedia('(prefers-reduced-motion: reduce)').matches) vt.call(document, apply); else apply();
  };
  return (
    <button type="button" onClick={toggle} className={`btn btn-ghost !min-h-10 !px-3 ${className}`} aria-label="Toggle light or dark theme">
      <svg className="theme-moon h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M12 3a9 9 0 1 0 9 9 7 7 0 0 1-9-9Z" /></svg>
      <svg className="theme-sun h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
    </button>
  );
}
