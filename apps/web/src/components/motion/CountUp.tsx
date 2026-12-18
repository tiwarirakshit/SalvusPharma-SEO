'use client';
import { useEffect, useRef } from 'react';

/** Final value is in the server-rendered text (SEO / no-JS). On first view it counts 0 -> value (easeOutExpo, 1.4s). */
export function CountUp({ value, prefix = '', suffix = '', duration = 1400, className }: {
  value: number; prefix?: string; suffix?: string; duration?: number; className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
    const fmt = (n: number) => `${prefix}${Math.round(n).toLocaleString('en-IN')}${suffix}`;
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const tick = (t: number) => {
        const p = Math.min(1, (t - t0) / duration);
        el.textContent = fmt(value * (p === 1 ? 1 : 1 - 2 ** (-10 * p)));
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      el.textContent = fmt(0);
      raf = requestAnimationFrame(tick);
    }, { threshold: 0.4 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [value, prefix, suffix, duration]);
  return <span ref={ref} className={`num ${className ?? ''}`}>{prefix}{value.toLocaleString('en-IN')}{suffix}</span>;
}
