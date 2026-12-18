'use client';
import Link from 'next/link';
import { useState, type ReactNode } from 'react';
import { MAP_H, MAP_W } from './india';

export interface MapState { slug: string; name: string; districts: number; x: number; y: number }

/** Dotted India with pulsing state markers. Dots are server-rendered children; this island handles hover/focus/select. */
export function TerritoryMap({ states, children }: { states: MapState[]; children: ReactNode }) {
  const [sel, setSel] = useState<string | null>(states[0]?.slug ?? null);
  const active = states.find((s) => s.slug === sel);
  return (
    <div className="grid items-center gap-8 lg:grid-cols-[1.1fr_1fr]">
      <div className="relative mx-auto w-full max-w-md">
        <svg viewBox={`0 0 ${MAP_W} ${MAP_H}`} className="h-auto w-full" role="group" aria-label="Map of India with open franchise territories">
          <g className="text-muted" opacity=".45">{children}</g>
          {states.map((s, i) => {
            const on = s.slug === sel;
            return (
              <g key={s.slug} transform={`translate(${s.x} ${s.y})`} tabIndex={0} role="button" aria-label={`${s.name}, ${s.districts} districts`} aria-pressed={on} className="cursor-pointer outline-offset-4"
                onMouseEnter={() => setSel(s.slug)} onFocus={() => setSel(s.slug)} onClick={() => setSel(s.slug)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSel(s.slug); } }}>
                <circle r="9" className="pulse-ring" style={{ '--pd': `${i * 0.35}s` } as React.CSSProperties} fill="var(--lime)" />
                <circle r="22" fill="transparent" />
                <circle r={on ? 9 : 6.5} fill={on ? 'var(--lime)' : 'var(--accent)'} stroke="var(--bg)" strokeWidth="2" style={{ transition: 'r 300ms var(--ease)' }} />
              </g>
            );
          })}
        </svg>
      </div>
      <div>
        <div className="card min-h-44 p-6" aria-live="polite">
          {active ? (
            <>
              <p className="eyebrow">Territory open</p>
              <p className="mt-3 text-3xl font-semibold tracking-[-0.03em] text-ink">{active.name}</p>
              <p className="mt-1 text-sm text-ink-2"><span className="num font-semibold text-ink">{active.districts}</span> districts with exclusive PCD rights available.</p>
              <Link href={`/pcd-pharma-franchise/${active.slug}`} className="btn btn-primary mt-5">Check {active.name} districts</Link>
            </>
          ) : <p className="text-muted">Territory data will appear here shortly.</p>}
        </div>
        <ul className="mt-5 flex flex-wrap gap-2" aria-label="All open states">
          {states.map((s) => (
            <li key={s.slug}><Link href={`/pcd-pharma-franchise/${s.slug}`} onMouseEnter={() => setSel(s.slug)} className={`badge ${s.slug === sel ? 'badge-lime' : 'badge-outline'}`}>{s.name}</Link></li>
          ))}
        </ul>
      </div>
    </div>
  );
}
