import type { CSSProperties, ReactNode } from 'react';
import { AuroraBackground } from './AuroraBackground';
import { Reveal } from '../motion/Reveal';
import { SplitText } from '../motion/SplitText';
import { CountUp } from '../motion/CountUp';

/** Full-bleed dark closing band: serif-accent H2, lede, action buttons. */
export function CtaBand({ title, lede, children }: { title: string; lede?: string; children: ReactNode }) {
  return (
    <section className="container-x pb-16 sm:pb-24">
      <div className="theme-dark relative isolate overflow-hidden rounded-[2rem] border border-[var(--hair)] px-6 py-14 text-center text-ink sm:px-12 sm:py-20">
        <AuroraBackground />
        <SplitText as="h2" text={title} className="t-h2 mx-auto max-w-3xl" />
        {lede && <Reveal delay={150}><p className="t-lede mx-auto mt-5 max-w-xl">{lede}</p></Reveal>}
        <Reveal delay={250} className="mt-9 flex flex-wrap items-center justify-center gap-3">{children}</Reveal>
      </div>
    </section>
  );
}

/** Process timeline with a scroll-linked progress line (CSS scroll-timeline; static where unsupported). Server component. */
export function Steps({ steps }: { steps: { t: string; d: string }[] }) {
  return (
    <ol className="tl relative grid gap-8 sm:gap-10">
      <span className="tl-line" aria-hidden><span /></span>
      {steps.map((s, i) => (
        <Reveal as="li" key={s.t} variant="left" delay={i * 40} className="relative flex gap-5 sm:gap-8">
          <span className="num relative z-10 grid h-11 w-11 shrink-0 place-items-center rounded-full border border-border bg-lime text-sm font-semibold text-lime-ink shadow-[var(--shadow-md)]">{String(i + 1).padStart(2, '0')}</span>
          <div className="card flex-1 p-5 sm:p-6">
            <h3 className="text-xl font-semibold tracking-[-0.02em] text-ink">{s.t}</h3>
            <p className="mt-1.5 text-ink-2">{s.d}</p>
          </div>
        </Reveal>
      ))}
    </ol>
  );
}

export function StatRow({ items }: { items: { n: number; suffix?: string; label: string }[] }) {
  return (
    <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-[var(--radius-lg)] border border-border bg-border lg:grid-cols-4">
      {items.map((s) => (
        <div key={s.label} className="bg-surface px-5 py-7 sm:px-7">
          <dd className="num text-4xl font-medium text-ink sm:text-5xl"><CountUp value={s.n} suffix={s.suffix} /></dd>
          <dt className="mt-2 text-sm text-muted">{s.label}</dt>
        </div>
      ))}
    </dl>
  );
}

const ICONS = {
  shield: 'M12 2 4 5v6c0 5 3.4 9.3 8 11 4.6-1.7 8-6 8-11V5l-8-3ZM8.5 12l2.5 2.5 4.5-5',
  flask: 'M9 2h6M10 2v6L4.5 18a2 2 0 0 0 1.8 3h11.4a2 2 0 0 0 1.8-3L14 8V2M7 14h10',
  truck: 'M3 7h11v9H3zM14 10h4l3 3v3h-7M7 19.5a1.5 1.5 0 1 0 0-.01M17 19.5a1.5 1.5 0 1 0 0-.01',
  doc: 'M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6',
  globe: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.300 6.300-3.800 9c-2.500-2.700-3.800-5.700-3.800-9S9.500 5.700 12 3Z',
  pin: 'M12 21s7-5.600 7-11a7 7 0 1 0-14 0c0 5.400 7 11 7 11ZM12 12.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5Z',
  chat: 'M4 5h16v11H9l-5 4zM8 9h8M8 12h5',
  mail: 'M3 6h18v12H3zM3 7l9 6 9-6',
  phone: 'M5 4h4l2 5-2.500 1.500a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z',
  clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 7v5l3 2',
  spark: 'M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.500 2.500M15.500 15.500 18 18M18 6l-2.500 2.500M8.500 15.500 6 18',
  users: 'M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7ZM2.500 20a6.500 6.500 0 0 1 13 0M16 4.500a3.500 3.500 0 0 1 0 6.500M18 14a6.500 6.500 0 0 1 3.500 6',
} as const;
export type IconName = keyof typeof ICONS;

/** Duotone line icon (lime tint + stroke) on a surface-2 tile. */
export function IconTile({ name, className = '' }: { name: IconName; className?: string }) {
  return (
    <span className={`grid h-12 w-12 place-items-center rounded-2xl border border-border bg-surface-2 text-accent ${className}`} aria-hidden>
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d={ICONS[name]} stroke="currentColor" strokeWidth="1.5" />
        <path d={ICONS[name]} fill="var(--lime)" opacity=".18" stroke="none" />
      </svg>
    </span>
  );
}

/** Stagger helper for children: style={stagger(i)} */
export const stagger = (i: number) => ({ '--i': i }) as CSSProperties;

export function Prose({ children }: { children: ReactNode }) { return <div className="prose-s max-w-3xl">{children}</div>; }
