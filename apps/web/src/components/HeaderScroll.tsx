'use client';
import { useEffect } from 'react';

/** Marks the sticky header `data-scrolled` after 24px so the pill can shrink 72px -> 56px. */
export function HeaderScroll() {
  useEffect(() => {
    const el = document.querySelector<HTMLElement>('.site-header'); if (!el) return;
    const on = () => { if (window.scrollY > 24) el.setAttribute('data-scrolled', ''); else el.removeAttribute('data-scrolled'); };
    on(); window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  return null;
}
