import Link from 'next/link';
import { api } from '@/lib/api';
import { breadcrumbLd, buildMetadata, JsonLd } from '@/lib/seo';
import { AlphaRail, Arrow, EmptyState, MoleculeArt, PageHeader, stagger } from '@/components/ui';
import { Reveal } from '@/components/motion';

export const revalidate = 300;
export const metadata = buildMetadata({
  title: 'Pharma Molecules A-Z: Composition & Therapeutic Class',
  description: 'Alphabetical directory of pharmaceutical molecules with therapeutic class, FAQs and the Salvus Pharma formulations that contain them.',
  path: '/molecules',
});

export default async function Molecules() {
  const all = await api.molecules();
  const groups = new Map<string, typeof all>();
  for (const m of all) { const l = (m.letter || m.name[0] || '#').toUpperCase(); groups.set(l, [...(groups.get(l) ?? []), m]); }
  const letters = [...groups.keys()].sort();
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Molecules', path: '/molecules' }];
  const ALL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  return (
    <>
      <JsonLd data={breadcrumbLd(crumbs)} />
      <PageHeader crumbs={crumbs} title="Molecules *A-Z*" lead="Browse active pharmaceutical ingredients and find the formulations that contain them." badge={`${all.length} molecules`} art="molecules-hero" />
      <div className="container-x py-12 sm:py-16 lg:grid lg:grid-cols-[3rem_1fr] lg:gap-12">
        <AlphaRail letters={letters} all={ALL} />
        <div className="mt-8 min-w-0 space-y-16 lg:mt-0">
          {letters.map((l) => (
            <section key={l} id={`l-${l}`} className="scroll-mt-32" aria-label={`Molecules starting with ${l}`}>
              <Reveal className="mb-6 flex items-end gap-5 border-b border-border pb-4">
                <span className="bigletter" aria-hidden>{l}</span>
                <h2 className="num pb-2 text-sm font-medium text-muted"><span className="sr-only">Molecules starting with </span>{l} <span aria-hidden>·</span> {groups.get(l)!.length} {groups.get(l)!.length === 1 ? 'molecule' : 'molecules'}</h2>
              </Reveal>
              <ul className="stagger grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {groups.get(l)!.map((m, i) => (
                  <li key={m.id} style={stagger(i)}><Link href={`/molecules/${m.slug}`} className="mrow card flex items-center gap-4 p-4">
                    <MoleculeArt seed={m.slug} className="glyph h-12 w-12 shrink-0 text-ink" />
                    <span className="min-w-0 flex-1"><span className="serif block truncate text-2xl leading-tight text-ink">{m.name}</span><span className="num text-xs text-muted">{m.productCount ? `${m.productCount} ${m.productCount === 1 ? 'product' : 'products'}` : 'Reference'}</span></span>
                    <Arrow />
                  </Link></li>
                ))}
              </ul>
            </section>
          ))}
          {!all.length && <EmptyState title="No molecules yet">The directory is being prepared.</EmptyState>}
        </div>
      </div>
    </>
  );
}
