import { notFound, permanentRedirect } from 'next/navigation';
import Link from 'next/link';
import { abs, SITE_NAME } from '@/lib/site';
import { buildMetadata, faqLd } from '@/lib/seo';
import { graph, paths, type ScopeType } from '@/lib/graph';
import { EntityHub } from '@/components/EntityHub';
import { LinkCloud } from '@/components/Links';
import { LeadForm } from '@/components/Inquiry';
import type { Faq } from '@/lib/types';

const AREA: Record<ScopeType, string> = { molecule: 'molecule', product: 'product', division: 'division', therapeutic: 'category', 'dosage-form': 'dosage form' };

async function load(type: ScopeType, slug: string, state: string, district?: string) {
  const r = await graph.scope(type, slug, state, district);
  if (r) return r;
  // alias support: /molecules/aceclofenac/mp/jubbulpore -> canonical
  const s = await graph.resolve(state.replace(/-/g, ' '));
  if (s?.type === 'state') {
    const canonicalState = s.path.split('/').pop()!;
    let canonicalDistrict = district;
    if (district) {
      const d = await graph.resolve(district.replace(/-/g, ' '));
      canonicalDistrict = d?.type === 'district' ? d.path.split('/').pop() : district;
    }
    if (canonicalState !== state || canonicalDistrict !== district) {
      const base = type === 'molecule' ? paths.molecule(slug) : type === 'product' ? paths.product(slug) : type === 'division' ? paths.division(slug) : type === 'therapeutic' ? paths.category(slug) : paths.form(slug);
      permanentRedirect(paths.scope(base, canonicalState, canonicalDistrict));
    }
  }
  return null;
}

function copy(type: ScopeType, name: string, place: string) {
  const head = type === 'product' ? `${name} PCD pharma franchise in ${place}` : `${name} PCD pharma franchise in ${place}`;
  const faq: Faq[] = [
    { q: `Is ${name} available for PCD franchise in ${place}?`, a: `Yes. ${SITE_NAME} offers ${name} for PCD pharma franchise partners in ${place}, subject to current territory availability. Send an enquiry to confirm.` },
    { q: `Can ${name} be manufactured under my brand for ${place}?`, a: `Yes. ${name} is available under third-party / contract manufacturing from a WHO-GMP certified plant, with your own brand name and packing.` },
    { q: `What are the licences required to sell ${name} in ${place}?`, a: `A wholesale drug licence (Form 20B/21B) and GST registration are required. We guide partners through the process.` },
  ];
  return { head, faq };
}

export function scopeMetadata(type: ScopeType) {
  return async (slug: string, state: string, district?: string) => {
    const r = await graph.scope(type, slug, state, district);
    if (!r) return { title: 'Not found', robots: { index: false } };
    const place = r.location.district ? `${r.location.district.name}, ${r.location.state.name}` : r.location.state.name;
    const base = r.entity.path;
    const meta = buildMetadata({
      title: `${r.entity.name} PCD Pharma Franchise in ${place}`,
      description: `${r.entity.name} PCD pharma franchise and third-party manufacturing in ${place}. ${r.products.length} WHO-GMP formulations, exclusive territory rights, low MOQ.`.slice(0, 158),
      path: paths.scope(base, r.location.state.slug, r.location.district?.slug),
    });
    // Entity x place pages are templated, so they stay out of search and the sitemap; links on them still count.
    return { ...meta, robots: { index: false, follow: true } };
  };
}

export async function ScopePage({ type, slug, state, district }: { type: ScopeType; slug: string; state: string; district?: string }) {
  const r = await load(type, slug, state, district);
  if (!r) notFound();
  const { entity, location: loc } = r;
  const d = loc.district;
  const place = d ? `${d.name}, ${loc.state.name}` : loc.state.name;
  const path = paths.scope(entity.path, loc.state.slug, d?.slug);
  const crumbs = [
    { name: 'Home', path: '/' },
    { name: entity.name, path: entity.path },
    { name: loc.state.name, path: paths.scope(entity.path, loc.state.slug) },
    ...(d ? [{ name: d.name, path }] : []),
  ];
  const { head, faq } = copy(type, entity.name, place);
  const lead = `${head}. ${d?.intro || loc.state.intro || ''} Browse ${r.products.length} ${entity.name} formulations, with strengths, dosage forms and MRP, available for PCD franchise and third-party manufacturing in ${place}.`.trim();
  const allFaq = [...faq, ...(d?.faq ?? [])];
  return (
    <EntityHub crumbs={crumbs} path={path} title={`${entity.name} *PCD franchise* in ${place}`} lead={lead} badge={`${AREA[type]} · ${place}`} products={r.products} faq={allFaq} ldName={head}
      ctaTitle={`Start ${entity.name} PCD in *${d?.name ?? loc.state.name}*`}
      extra={[{ '@type': 'Service', serviceType: `${entity.name} PCD pharma franchise`, provider: { '@id': `${abs('/')}#org` }, areaServed: { '@type': d ? 'City' : 'State', name: d?.name ?? loc.state.name }, url: abs(path) }]}
      aside={<div className="card p-6"><h2 className="mb-4 text-xl font-semibold tracking-[-0.02em]">Claim {entity.name} in {d?.name ?? loc.state.name}</h2><LeadForm type="FRANCHISE" state={loc.state.name} district={d?.name} /></div>}>
      {/* up the hierarchy */}
      <LinkCloud tone="alt" eyebrow="Back to" title="Explore *this topic*" items={[
        { slug: 'entity', name: `All ${entity.name}` }, { slug: 'state', name: `PCD franchise in ${loc.state.name}` }, ...(d ? [{ slug: 'district', name: `PCD franchise in ${d.name}` }, { slug: 'state-scope', name: `${entity.name} in ${loc.state.name}` }] : []),
      ]} href={(i) => i.slug === 'entity' ? entity.path : i.slug === 'state' ? paths.state(loc.state.slug) : i.slug === 'district' ? paths.district(loc.state.slug, d!.slug) : paths.scope(entity.path, loc.state.slug)} />
      {/* sideways: districts of the same state (or cities) */}
      {!d && type !== 'product' && <LinkCloud eyebrow="Districts" title={`${entity.name} in *${loc.state.name}* districts`} items={loc.districts} href={(x) => paths.scope(entity.path, loc.state.slug, x.slug)} suffix={`${entity.name} PCD franchise`} />}
      {d && type !== 'product' && loc.siblingDistricts.length > 0 && <LinkCloud eyebrow="Nearby" title={`${entity.name} in other *${loc.state.name}* districts`} items={loc.siblingDistricts} href={(x) => paths.scope(entity.path, loc.state.slug, x.slug)} suffix={`${entity.name} PCD franchise`} />}
      <LinkCloud tone="alt" eyebrow="Other states" title={`${entity.name} PCD franchise in *other states*`} items={loc.otherStates} href={(x) => paths.scope(entity.path, x.slug)} suffix={`${entity.name} PCD franchise`} />
      {/* sideways across the product graph, within the same place */}
      {type !== 'molecule' && <LinkCloud eyebrow="Molecules" title={`Molecules in *${entity.name}* for ${place}`} items={r.molecules.slice(0, 24)} href={(m) => paths.scope(paths.molecule(m.slug), loc.state.slug, d?.slug)} suffix={`PCD franchise in ${place}`} />}
      {type !== 'division' && <LinkCloud tone="alt" eyebrow="Divisions" title={`Divisions for *${entity.name}* in ${place}`} items={r.divisions} href={(x) => paths.scope(paths.division(x.slug), loc.state.slug, d?.slug)} suffix={`PCD franchise in ${place}`} />}
      {type !== 'therapeutic' && <LinkCloud eyebrow="Usage" title={`Usage categories in *${place}*`} items={r.categories} href={(x) => paths.scope(paths.category(x.slug), loc.state.slug, d?.slug)} suffix={`PCD franchise in ${place}`} />}
      {type !== 'dosage-form' && <LinkCloud tone="alt" eyebrow="Dosage forms" title={`Dosage forms in *${place}*`} items={r.dosageForms} href={(x) => paths.scope(paths.form(x.slug), loc.state.slug, d?.slug)} suffix={`PCD franchise in ${place}`} />}
      <p className="container-x pb-10 text-sm text-muted">See also: <Link className="link-u" href="/third-party-manufacturing">Third-party manufacturing</Link> · <Link className="link-u" href="/contact">Contact</Link></p>
    </EntityHub>
  );
}
