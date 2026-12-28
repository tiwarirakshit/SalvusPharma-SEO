import { permanentRedirect } from 'next/navigation';
import { graph, paths, type LocationGraph } from '@/lib/graph';
import { LinkCloud, ProductRail } from '@/components/Links';

/** If `state`/`district` is an alias (mp, bombay, vizag...), 308 to the canonical URL. Call before notFound(). */
export async function redirectAlias(state: string, district?: string, city?: string) {
  const s = await graph.resolve(state.replace(/-/g, ' '));
  if (s?.type !== 'state') return;
  const cs = s.path.split('/').pop()!;
  let cd = district;
  if (district) {
    const d = await graph.resolve(district.replace(/-/g, ' '));
    if (d?.type === 'district' && d.path.startsWith(`/pcd-pharma-franchise/${cs}/`)) cd = d.path.split('/').pop()!;
  }
  let cc = city;
  if (city && cd) {
    const c = await graph.resolve(city.replace(/-/g, ' '));
    if (c?.type === 'city' && c.path.startsWith(`/pcd-pharma-franchise/${cs}/${cd}/`)) cc = c.path.split('/').pop()!;
  }
  if (cs !== state || cd !== district || cc !== city) permanentRedirect(paths.state(cs) + (cd ? `/${cd}` : '') + (cc ? `/${cc}` : ''));
}

/** Everything sold / available in this place, each linking to the entity x place landing page. */
export function LocationHub({ g }: { g: LocationGraph }) {
  const sSlug = g.state.slug; const dSlug = g.district?.slug;
  const place = g.district ? `${g.district.name}, ${g.state.name}` : g.state.name;
  const to = (base: string) => paths.scope(base, sSlug, dSlug);
  return (
    <>
      <ProductRail eyebrow="Best sellers" title={`Featured products for *${place}*`} items={g.featured} />
      <LinkCloud tone="alt" eyebrow="Divisions" title={`Pharma divisions in *${place}*`} items={g.divisions} href={(x) => to(paths.division(x.slug))} suffix={`PCD franchise in ${place}`} all={{ href: '/divisions', label: 'All divisions' }} />
      <LinkCloud eyebrow="Usage" title={`Therapeutic categories in *${place}*`} items={g.categories} href={(x) => to(paths.category(x.slug))} suffix={`PCD franchise in ${place}`} all={{ href: '/therapeutics', label: 'All categories' }} />
      <LinkCloud tone="alt" eyebrow="Molecules" title={`Popular molecules in *${place}*`} items={g.topMolecules} href={(x) => to(paths.molecule(x.slug))} suffix={`PCD franchise in ${place}`} all={{ href: '/molecules', label: 'Molecule A-Z' }} />
      <LinkCloud eyebrow="Dosage forms" title={`Dosage forms in *${place}*`} items={g.dosageForms} href={(x) => to(paths.form(x.slug))} suffix={`PCD franchise in ${place}`} />
      {g.district
        ? <LinkCloud tone="alt" eyebrow={`More in ${g.state.name}`} title={`Other districts in *${g.state.name}*`} items={g.siblingDistricts} href={(x) => paths.district(sSlug, x.slug)} suffix="PCD franchise" all={{ href: paths.state(sSlug), label: `All ${g.state.name} districts` }} />
        : null}
      <LinkCloud eyebrow="Other states" title="PCD franchise in *other states*" items={g.otherStates} href={(x) => paths.state(x.slug)} suffix="PCD franchise" all={{ href: '/pcd-pharma-franchise', label: 'All states' }} />
    </>
  );
}
