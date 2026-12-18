'use client';
import { useEffect } from 'react';

/** One delegated pointer listener drives [data-spotlight] (cursor glow) and [data-tilt] (max 4deg). Fine pointers only. */
export function PointerFX() {
  useEffect(() => {
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0, last: HTMLElement | null = null, ev: PointerEvent | null = null;
    const reset = (el: HTMLElement | null) => { if (el) { el.style.removeProperty('--rx'); el.style.removeProperty('--ry'); el.removeAttribute('data-tilting'); } };
    const frame = () => {
      raf = 0; if (!ev) return;
      const t = ev.target instanceof Element ? ev.target : null;
      const sp = t?.closest<HTMLElement>('[data-spotlight]');
      if (sp) { const r = sp.getBoundingClientRect(); sp.style.setProperty('--mx', `${ev.clientX - r.left}px`); sp.style.setProperty('--my', `${ev.clientY - r.top}px`); }
      const ti = t?.closest<HTMLElement>('[data-tilt]') ?? null;
      if (last && last !== ti) reset(last);
      if (ti) {
        const r = ti.getBoundingClientRect();
        ti.setAttribute('data-tilting', '');
        ti.style.setProperty('--ry', `${(((ev.clientX - r.left) / r.width) - 0.5) * 8}deg`);
        ti.style.setProperty('--rx', `${-(((ev.clientY - r.top) / r.height) - 0.5) * 8}deg`);
      }
      last = ti;
    };
    const move = (e: PointerEvent) => { ev = e; if (!raf) raf = requestAnimationFrame(frame); };
    document.addEventListener('pointermove', move, { passive: true });
    return () => { document.removeEventListener('pointermove', move); cancelAnimationFrame(raf); };
  }, []);
  return null;
}
