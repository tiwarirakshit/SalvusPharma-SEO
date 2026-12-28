import Link from 'next/link';
import { api } from '@/lib/api';
import { abs } from '@/lib/site';
import { graph } from '@/lib/graph';
import { breadcrumbLd, buildMetadata, JsonLd } from '@/lib/seo';
import { PageHeader, Section } from '@/components/ui';
import { GuideGrid } from '@/components/Guides';

export const revalidate = 300;
export const metadata = buildMetadata({ title: 'हिंदी में फार्मा गाइड और दवाओं की जानकारी', description: 'पीसीडी फार्मा फ्रेंचाइज़ी, ड्रग लाइसेंस, PTR-PTS और दवाओं के उपयोग, साइड इफेक्ट और सावधानियों की जानकारी आसान हिंदी में पढ़ें।', path: '/hi', locale: 'hi_IN' });

export default async function HindiHub() {
  const [posts, idx, mols] = await Promise.all([api.posts({ lang: 'hi', limit: 100 }), graph.index(), api.molecules()]);
  const available = new Set(idx?.hindiMolecules ?? []);
  const list = mols.filter((m) => available.has(m.slug));
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'हिंदी', path: '/hi' }];
  return (
    <div lang="hi">
      <JsonLd data={[breadcrumbLd(crumbs), { '@type': 'CollectionPage', name: 'हिंदी गाइड', url: abs('/hi'), inLanguage: 'hi' }]} />
      <PageHeader crumbs={crumbs} title="हिंदी में *जानकारी*" lead="दवा कारोबार की गाइड और दवाओं की बुनियादी जानकारी, आसान हिंदी में।" />
      {(posts?.items.length ?? 0) > 0 && <Section title="कारोबार की *गाइड*"><GuideGrid items={posts!.items} /></Section>}
      {list.length > 0 && <Section tone="alt" title="दवाओं के *उपयोग*"><ul className="flex flex-wrap gap-2.5">{list.map((m) => <li key={m.slug}><Link href={`/hi/molecules/${m.slug}`} className="chip">{m.name} के उपयोग</Link></li>)}</ul></Section>}
    </div>
  );
}
