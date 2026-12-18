'use client';
import { useState } from 'react';
import { AuroraBackground, MoleculeArt } from '@/components/ui';
import { ThemeToggle } from '@/components/ThemeToggle';

export default function Login() {
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true); setErr('');
    const f = new FormData(e.currentTarget);
    const res = await fetch('/admin/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: f.get('email'), password: f.get('password') }) });
    if (res.ok) { window.location.assign(window.location.origin + '/admin/dashboard'); return; }
    const d = await res.json().catch(() => ({}));
    setErr(d.message ?? 'Login failed'); setBusy(false);
  }
  return (
    <main className="grid min-h-screen lg:grid-cols-[1.1fr_1fr]">
      <section className="theme-dark relative isolate hidden overflow-hidden p-12 text-ink lg:flex lg:flex-col lg:justify-between" aria-hidden>
        <AuroraBackground />
        <p className="flex items-center gap-2.5 text-lg font-semibold tracking-[-0.02em]"><span className="grid h-9 w-9 place-items-center rounded-xl bg-lime text-lime-ink"><svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor"><path d="M12 2 4 5v6c0 5 3.400 9.300 8 11 4.600-1.700 8-6 8-11V5l-8-3Z" /></svg></span>Salvus Pharma</p>
        <MoleculeArt seed="admin-login" animate="spin" className="mx-auto h-[26rem] w-[26rem] text-ink drop-shadow-[0_0_40px_rgb(187_253_106/0.2)]" />
        <div><p className="t-h2 max-w-md">Run the catalog, leads and content <span className="serif">in one place</span>.</p><p className="mt-4 max-w-sm text-ink-2">Admin console for products, molecules, territories and AI content.</p></div>
      </section>
      <section className="relative grid place-items-center p-6">
        <div className="absolute right-4 top-4"><ThemeToggle /></div>
        <form onSubmit={submit} className="w-full max-w-sm space-y-5" aria-label="Admin login">
          <div><p className="eyebrow">Admin console</p><h1 className="mt-3 text-4xl font-semibold tracking-[-0.04em]">Sign in</h1><p className="mt-2 text-sm text-muted">Use your Salvus admin credentials.</p></div>
          <div><label className="label" htmlFor="email">Email</label><input id="email" name="email" type="email" required autoComplete="username" className="input" /></div>
          <div><label className="label" htmlFor="password">Password</label><input id="password" name="password" type="password" required autoComplete="current-password" className="input" /></div>
          {err && <p role="alert" className="rounded-xl border border-[color-mix(in_oklab,var(--danger)_35%,var(--border))] bg-[color-mix(in_oklab,var(--danger)_8%,transparent)] px-4 py-3 text-sm text-danger">{err}</p>}
          <button className="btn btn-primary btn-lg w-full" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
        </form>
      </section>
    </main>
  );
}
