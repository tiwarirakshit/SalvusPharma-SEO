'use client';
import { useRef, type ReactNode } from 'react';

/** Wrap a primary CTA: it drifts up to `strength`px toward the pointer, springs back. Fine pointers only. */
export function MagneticButton({ children, strength = 8, className }: { children: ReactNode; strength?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const ok = () => matchMedia('(hover: hover) and (pointer: fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  return (
    <span
      ref={ref}
      className={`inline-block ${className ?? ''}`}
      style={{ transition: 'transform 300ms var(--ease)' }}
      onPointerMove={(e) => {
        const el = ref.current; if (!el || !ok()) return;
        const r = el.getBoundingClientRect();
        const x = ((e.clientX - r.left) / r.width - 0.5) * 2, y = ((e.clientY - r.top) / r.height - 0.5) * 2;
        el.style.transition = 'transform 80ms linear';
        el.style.transform = `translate3d(${x * strength}px, ${y * strength}px, 0)`;
      }}
      onPointerLeave={() => { const el = ref.current; if (!el) return; el.style.transition = 'transform 300ms var(--ease)'; el.style.transform = ''; }}
    >{children}</span>
  );
}
