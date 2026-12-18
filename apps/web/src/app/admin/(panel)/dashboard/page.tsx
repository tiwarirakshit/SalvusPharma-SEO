'use client';
import Link from 'next/link';
import { useAdminData } from '@/lib/admin-client';
import { Alert, I, Ico, PageHead, Panel, Pill } from '@/admin/ui';

interface Dash {
  publishedPosts: number; draftPosts: number; indexedUrls: number; leadsTotal: number;
  recentLeads: { id: string; name: string; type: string; createdAt?: string }[];
  crawlerHits: { bot: string; count: number }[]; recentCrawlerHits: { bot: string; path: string; createdAt: string }[];
}
export default function Dashboard() {
  const { data, error, loading } = useAdminData<Dash>('admin/dashboard');
  const stats: [string, number | undefined, string][] = [['Published posts', data?.publishedPosts, I.doc], ['Draft posts', data?.draftPosts, I.edit], ['Indexed URLs', data?.indexedUrls, I.globe], ['Leads', data?.leadsTotal, I.users]];
  const max = Math.max(1, ...(data?.crawlerHits.map((c) => c.count) ?? [1]));
  return (
    <>
      <PageHead title="Dashboard" sub="Content, SEO reach and inbound leads at a glance.">
        <Link href="/admin/studio" className="btn btn-primary btn-sm"><Ico d={I.spark} className="h-4 w-4" />New AI post</Link>
        <Link href="/admin/r/leads" className="btn btn-ghost btn-sm">Open leads</Link>
      </PageHead>
      {error && <Alert>{error}</Alert>}
      <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map(([l, v, ic]) => (
          <div key={l} className="stat card p-5">
            <div className="flex items-center justify-between"><dt className="text-sm text-muted">{l}</dt><span className="grid h-9 w-9 place-items-center rounded-xl bg-primary-soft text-primary"><Ico d={ic} className="h-4.5 w-4.5" /></span></div>
            <dd className="num mt-4 text-4xl font-medium text-ink">{loading ? <span className="skeleton inline-block h-9 w-16 align-middle" /> : (v ?? '-')}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Panel title="AI crawler hits" sub="Requests by bot">
          <ul className="space-y-3 text-sm">
            {data?.crawlerHits.map((c) => (
              <li key={c.bot} className="grid grid-cols-[8rem_1fr_3rem] items-center gap-3"><span className="truncate text-ink-2">{c.bot}</span><span className="h-2 overflow-hidden rounded-full bg-surface-2"><span className="block h-full rounded-full bg-[linear-gradient(90deg,var(--accent),var(--lime))]" style={{ width: `${(c.count / max) * 100}%` }} /></span><span className="num text-right text-ink">{c.count}</span></li>
            ))}
            {!loading && !data?.crawlerHits.length && <li className="py-6 text-center text-muted">No crawler activity yet.</li>}
            {loading && [0, 1, 2].map((i) => <li key={i}><div className="skeleton h-4" /></li>)}
          </ul>
        </Panel>
        <Panel title="Recent leads" sub="Latest inquiries" pad={false}>
          <ul className="divide-y divide-border text-sm">
            {data?.recentLeads.map((l) => <li key={l.id} className="flex items-center justify-between gap-3 px-5 py-3"><span className="flex items-center gap-3"><span className="grid h-8 w-8 place-items-center rounded-full bg-primary-soft text-xs font-semibold text-primary">{l.name.charAt(0).toUpperCase()}</span><span className="font-medium text-ink">{l.name}</span></span><Pill value={l.type} /></li>)}
            {!loading && !data?.recentLeads.length && <li className="px-5 py-10 text-center text-muted">No leads yet.</li>}
            {loading && [0, 1, 2].map((i) => <li key={i} className="px-5 py-3"><div className="skeleton h-5" /></li>)}
          </ul>
        </Panel>
        <Panel title="Recent crawler requests" className="lg:col-span-2" pad={false}>
          <div className="overflow-x-auto"><table className="a-table"><thead><tr><th>Bot</th><th>Path</th><th>When</th></tr></thead>
            <tbody>
              {data?.recentCrawlerHits.map((c, i) => <tr key={i}><td className="font-medium text-ink">{c.bot}</td><td className="num max-w-xs truncate text-ink-2">{c.path}</td><td className="num whitespace-nowrap text-muted">{new Date(c.createdAt).toLocaleString()}</td></tr>)}
              {!loading && !data?.recentCrawlerHits.length && <tr><td colSpan={3} className="!py-10 text-center text-muted">No requests recorded.</td></tr>}
            </tbody></table></div>
        </Panel>
      </div>
    </>
  );
}
