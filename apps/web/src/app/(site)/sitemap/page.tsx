import Link from 'next/link';
import { api } from '@/lib/api';
import { breadcrumbLd, buildMetadata, JsonLd } from '@/lib/seo';
import { PageHeader } from '@/components/ui';

import { graph } from '@/lib/graph';
import { TOPICS } from '@/lib/topics';
import forms from '@/content/manufacturing-forms.json';

export const revalidate = 300;
export const metadata = buildMetadata({ title: 'Sitemap', description: 'Browse all sections of the Salvus Pharma website: products, divisions, molecules, franchise locations and guides.', path: '/sitemap' });

export default async function HtmlSitemap() {
  const [divisions, states, molecules, posts, idx] = await Promise.all([api.divisions(), api.states(), api.molecules(), api.posts({ limit: 100 }), graph.index()]);
  const hindi = new Set(idx?.hindiMolecules ?? []);
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Sitemap', path: '/sitemap' }];
  const groups: [string, [string, string][]][] = [
    ['Company', [['/', 'Home'], ['/about', 'About'], ['/certifications', 'Certifications'], ['/contact', 'Contact'], ['/regulatory', 'Regulatory hub']]],
    ['Business', [['/pcd-pharma-franchise', 'PCD Pharma Franchise'], ['/third-party-manufacturing', 'Third-Party Manufacturing'], ['/products', 'Products']]],
    ['Divisions', divisions.map((d) => [`/divisions/${d.slug}`, d.name])],
    ['Franchise by state', states.map((s) => [`/pcd-pharma-franchise/${s.slug}`, s.name])],
    ['Molecules', molecules.map((m) => [`/molecules/${m.slug}`, m.name])],
    ['Third-party manufacturing', (forms as { slug: string; name: string }[]).map((f) => [`/third-party-manufacturing/${f.slug}`, f.name])],
    ['Tools and reference', [['/glossary', 'Pharma glossary'], ['/tools/ptr-pts-calculator', 'PTR and PTS calculator'], ['/hi', 'हिंदी गाइड'], ...TOPICS.map((t): [string, string] => [`/blog/topic/${t.slug}`, `${t.name} guides`])]],
    ['Medicine information in Hindi', molecules.filter((m) => hindi.has(m.slug)).map((m) => [`/hi/molecules/${m.slug}`, `${m.name} के उपयोग`])],
    ['Guides', (posts?.items ?? []).map((p) => [`/blog/${p.slug}`, p.title])],
  ];
  return (
    <>
      <JsonLd data={breadcrumbLd(crumbs)} />
      <PageHeader crumbs={crumbs} title="Site *map*" lead="Every section of the Salvus Pharma website in one place." />
      <div className="container-x grid gap-5 py-12 sm:py-16 md:grid-cols-2">
        {groups.map(([h, l]) => l.length > 0 && (
          <section key={h} className={`card p-6 ${l.length > 12 ? 'md:col-span-2' : ''}`}>
            <h2 className="flex items-baseline justify-between border-b border-border pb-3 text-xl font-semibold tracking-[-0.025em] text-ink">{h}<span className="num text-xs text-muted">{l.length}</span></h2>
            <ul className={`mt-4 grid gap-x-6 gap-y-1 ${l.length > 12 ? 'sm:grid-cols-2 lg:grid-cols-3' : ''}`}>{l.map(([href, t]) => <li key={href}><Link className="link-u block py-1 text-ink-2 hover:text-ink" href={href}>{t}</Link></li>)}</ul>
          </section>
        ))}
      </div>
    </>
  );
}
