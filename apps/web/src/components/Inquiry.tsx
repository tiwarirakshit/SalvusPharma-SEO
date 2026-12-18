'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { PUBLIC_API_URL, waLink } from '@/lib/site';
import type { LeadInput, LeadType } from '@/lib/types';

interface OpenDetail { type: LeadType; productSlug?: string; productName?: string }

export function InquiryButton({ type, productSlug, productName, className, children }: OpenDetail & { className?: string; children: ReactNode }) {
  return (
    <button type="button" className={className} onClick={() => window.dispatchEvent(new CustomEvent<OpenDetail>('open-inquiry', { detail: { type, productSlug, productName } }))}>
      {children}
    </button>
  );
}

export async function submitLead(input: LeadInput): Promise<void> {
  const res = await fetch(`${PUBLIC_API_URL}/leads`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(input) });
  if (!res.ok) throw new Error('Could not submit. Please try again or WhatsApp us.');
}

export function LeadForm({ type, productSlug, productName, state, district, onDone }: OpenDetail & { state?: string; district?: string; onDone?: () => void }) {
  const path = usePathname();
  const [status, setStatus] = useState<'idle' | 'sending' | 'ok' | 'err'>('idle');
  const [err, setErr] = useState('');
  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const g = (k: string) => (String(f.get(k) ?? '').trim() || undefined);
    setStatus('sending');
    try {
      await submitLead({
        type, name: g('name') ?? '', phone: g('phone') ?? '', email: g('email'), company: g('company'),
        state: g('state') ?? state, district: g('district') ?? district, message: g('message'), productSlug, sourcePath: path,
      });
      setStatus('ok');
      onDone?.();
    } catch (x) {
      setErr(x instanceof Error ? x.message : 'Error');
      setStatus('err');
    }
  }
  if (status === 'ok') return (
    <div role="status" className="grid place-items-center gap-3 px-2 py-8 text-center">
      <svg className="check-draw h-16 w-16 text-accent" viewBox="0 0 52 52" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden><circle cx="26" cy="26" r="23" pathLength={1} /><path d="m15 27 8 8 15-17" pathLength={1} /></svg>
      <p className="text-xl font-semibold tracking-[-0.02em] text-ink">Thank you. We have your inquiry.</p>
      <p className="max-w-xs text-sm text-ink-2">Our team will contact you shortly, usually within one business day.</p>
    </div>
  );
  return (
    <form onSubmit={onSubmit} className="grid gap-4" aria-label="Inquiry form">
      {productName && <p className="flex items-center gap-2 rounded-xl bg-primary-soft px-3.5 py-2.5 text-sm text-ink-2"><span className="eyebrow !text-[0.65rem] before:hidden">Product</span><strong className="text-ink">{productName}</strong></p>}
      <div><label className="label" htmlFor="lf-name">Name *</label><input id="lf-name" name="name" required minLength={2} autoComplete="name" className="input" /></div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className="label" htmlFor="lf-phone">Phone / WhatsApp *</label><input id="lf-phone" name="phone" required inputMode="tel" pattern="[+0-9 ()-]{8,16}" autoComplete="tel" className="input" /></div>
        <div><label className="label" htmlFor="lf-email">Email</label><input id="lf-email" name="email" type="email" autoComplete="email" className="input" /></div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className="label" htmlFor="lf-company">Company</label><input id="lf-company" name="company" className="input" /></div>
        {!state && <div><label className="label" htmlFor="lf-state">State</label><input id="lf-state" name="state" className="input" /></div>}
      </div>
      <div><label className="label" htmlFor="lf-msg">Message</label><textarea id="lf-msg" name="message" rows={3} className="input" /></div>
      {status === 'err' && <p role="alert" className="text-sm text-danger">{err}</p>}
      <div className="flex flex-wrap gap-2">
        <button className="btn btn-primary btn-lg" disabled={status === 'sending'}>{status === 'sending' ? 'Sending…' : 'Send inquiry'}</button>
        <a className="btn btn-ghost btn-lg" href={waLink(productName ? `Hello, I want to enquire about ${productName}.` : undefined)} rel="noopener">Chat on WhatsApp</a>
      </div>
    </form>
  );
}

export function InquiryModal() {
  const ref = useRef<HTMLDialogElement>(null);
  const [detail, setDetail] = useState<OpenDetail>({ type: 'CONTACT' });
  const [n, setN] = useState(0);
  useEffect(() => {
    const h = (e: Event) => { setDetail((e as CustomEvent<OpenDetail>).detail); setN((x) => x + 1); ref.current?.showModal(); };
    window.addEventListener('open-inquiry', h);
    return () => window.removeEventListener('open-inquiry', h);
  }, []);
  const title = detail.type === 'FRANCHISE' ? 'PCD franchise inquiry' : detail.type === 'PRICE_LIST' ? 'Request price list' : 'Send an inquiry';
  return (
    <dialog ref={ref} className="sheet-dialog m-auto w-[min(94vw,560px)] max-h-[92dvh] overflow-y-auto rounded-[1.6rem] border border-border bg-surface p-0 text-ink shadow-[var(--shadow-lg)]" aria-label={title}
      onClick={(e) => { if (e.target === ref.current) ref.current?.close(); }}>
      <div className="theme-dark relative isolate overflow-hidden px-6 pb-7 pt-6 text-ink">
        <div aria-hidden className="aurora" style={{ position: 'absolute' }}><i /><i /><i /></div>
        <button type="button" className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full border border-[var(--hair)] bg-[rgb(255_255_255/0.05)] text-ink transition hover:bg-[rgb(255_255_255/0.12)]" onClick={() => ref.current?.close()} aria-label="Close">
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden><path d="M6 6l12 12M18 6 6 18" /></svg>
        </button>
        <p className="eyebrow">Salvus Pharma</p>
        <h2 className="mt-3 text-3xl font-semibold tracking-[-0.035em]">{title}</h2>
        <p className="mt-1.5 text-sm text-ink-2">Share your details. We respond within one business day.</p>
      </div>
      <div className="p-6"><LeadForm key={n} {...detail} /></div>
    </dialog>
  );
}
