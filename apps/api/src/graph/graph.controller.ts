import { Controller, Get, NotFoundException, Param, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../core/prisma.service';
import { mapProduct, productInclude } from '../core/mappers';

const pub = { published: true } as const;
type Faq = { q: string; a: string }[];
const faq = (v: unknown) => ((v as Faq) || []) as Faq;
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

/**
 * Interlinking graph. Every entity page asks for ONE call that returns all its
 * outbound link blocks, so crawlers always get a complete neighbourhood.
 * Entities: product, molecule, division, therapeutic category, dosage form, state, district, city.
 */
@ApiTags('graph')
@Controller()
export class GraphController {
  constructor(private prisma: PrismaService) {}

  private cards(where: Prisma.ProductWhereInput, take = 8, orderBy: Prisma.ProductOrderByWithRelationInput[] = [{ featured: 'desc' }, { sortOrder: 'asc' }, { name: 'asc' }]) {
    return this.prisma.product.findMany({ where: { ...pub, ...where }, include: productInclude, orderBy, take }).then((r) => r.map(mapProduct));
  }

  private async facets(where: Prisma.ProductWhereInput) {
    const rows = await this.prisma.product.findMany({
      where: { ...pub, ...where },
      select: {
        division: { select: { slug: true, name: true } },
        dosageForm: { select: { slug: true, name: true } },
        therapeuticCategory: { select: { slug: true, name: true } },
        molecules: { select: { slug: true, name: true } },
      },
    });
    const count = <T extends { slug: string; name: string }>(items: (T | null | undefined)[]) => {
      const m = new Map<string, { slug: string; name: string; count: number }>();
      for (const i of items) if (i) m.set(i.slug, { slug: i.slug, name: i.name, count: (m.get(i.slug)?.count ?? 0) + 1 });
      return [...m.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
    };
    return {
      divisions: count(rows.map((r) => r.division)),
      dosageForms: count(rows.map((r) => r.dosageForm)),
      categories: count(rows.map((r) => r.therapeuticCategory)),
      molecules: count(rows.flatMap((r) => r.molecules)),
      total: rows.length,
    };
  }

  private allStates() {
    return this.prisma.state.findMany({ orderBy: { name: 'asc' }, select: { slug: true, name: true, abbr: true } });
  }

  // ---------- Resolve aliases (MP, M.P., Bombay, Vizag ...) ----------
  @Get('resolve')
  async resolve(@Query('q') q = '') {
    const n = norm(q);
    if (!n) throw new NotFoundException();
    const states = await this.prisma.state.findMany({ include: { districts: true } });
    for (const s of states) {
      if ([s.slug.replace(/-/g, ' '), norm(s.name), norm(s.abbr), ...s.aliases.map(norm)].includes(n)) return { type: 'state', path: `/pcd-pharma-franchise/${s.slug}` };
    }
    for (const s of states) for (const d of s.districts) {
      if ([d.slug.replace(/-/g, ' '), norm(d.name), ...d.aliases.map(norm)].includes(n)) return { type: 'district', path: `/pcd-pharma-franchise/${s.slug}/${d.slug}` };
    }
    const cities = await this.prisma.city.findMany({ include: { district: { include: { state: true } } } });
    const city = cities.find((c) => [c.slug.replace(/-/g, ' '), norm(c.name), ...c.aliases.map(norm)].includes(n));
    if (city) return { type: 'city', path: `/pcd-pharma-franchise/${city.district.state.slug}/${city.district.slug}/${city.slug}` };
    const mol = await this.prisma.molecule.findMany({ select: { slug: true, name: true, aliases: true } });
    const m = mol.find((x) => [x.slug.replace(/-/g, ' '), norm(x.name), ...x.aliases.map(norm)].includes(n));
    if (m) return { type: 'molecule', path: `/molecules/${m.slug}` };
    const cat = await this.prisma.therapeuticCategory.findMany({ select: { slug: true, name: true, aliases: true } });
    const c = cat.find((x) => [norm(x.name), ...x.aliases.map(norm)].includes(n));
    if (c) return { type: 'category', path: `/therapeutics/${c.slug}` };
    const dv = await this.prisma.division.findMany({ select: { slug: true, name: true, aliases: true } });
    const d = dv.find((x) => [norm(x.name), ...x.aliases.map(norm)].includes(n));
    if (d) return { type: 'division', path: `/divisions/${d.slug}` };
    throw new NotFoundException('No match');
  }

  // ---------- Product ----------
  @Get('graph/product/:slug')
  async product(@Param('slug') slug: string) {
    const p = await this.prisma.product.findFirst({ where: { slug, ...pub }, include: productInclude });
    if (!p) throw new NotFoundException('Product not found');
    const molSlugs = p.molecules.map((m) => m.slug);
    const notSelf = { id: { not: p.id } };
    const [sameMolecule, sameDosageForm, sameDivision, sameCategory, featured, otherForms, states] = await Promise.all([
      this.cards({ ...notSelf, molecules: { some: { slug: { in: molSlugs } } } }, 8),
      this.cards({ ...notSelf, dosageFormId: p.dosageFormId }, 8),
      this.cards({ ...notSelf, divisionId: p.divisionId }, 8),
      p.therapeuticCategoryId ? this.cards({ ...notSelf, therapeuticCategoryId: p.therapeuticCategoryId }, 8) : Promise.resolve([]),
      this.cards({ ...notSelf, featured: true }, 6),
      this.cards({ ...notSelf, molecules: { some: { slug: { in: molSlugs } } }, dosageFormId: { not: p.dosageFormId } }, 8),
      this.allStates(),
    ]);
    return { product: mapProduct(p), sameMolecule, otherForms, sameDosageForm, sameDivision, sameCategory, featured, states };
  }

  // ---------- Molecule ----------
  @Get('graph/molecule/:slug')
  async molecule(@Param('slug') slug: string) {
    const m = await this.prisma.molecule.findUnique({ where: { slug }, include: { therapeuticCategory: { select: { slug: true, name: true } } } });
    if (!m) throw new NotFoundException('Molecule not found');
    const where = { molecules: { some: { slug } } };
    const [facets, featured, states] = await Promise.all([this.facets(where), this.cards(where, 6, [{ featured: 'desc' }, { name: 'asc' }]), this.allStates()]);
    const relatedMolecules = m.therapeuticCategoryId
      ? await this.prisma.molecule.findMany({ where: { therapeuticCategoryId: m.therapeuticCategoryId, id: { not: m.id } }, select: { slug: true, name: true }, orderBy: { name: 'asc' }, take: 12 })
      : [];
    // Combination pages name their ingredients in monograph.components; link both ways.
    const parts = ((m.monograph as { components?: string[] } | null)?.components ?? []).filter((x) => x !== slug);
    const [components, combinations] = await Promise.all([
      parts.length ? this.prisma.molecule.findMany({ where: { slug: { in: parts } }, select: { slug: true, name: true }, orderBy: { name: 'asc' } }) : [],
      this.prisma.molecule.findMany({ where: { monograph: { path: ['components'], array_contains: [slug] } }, select: { slug: true, name: true }, orderBy: { name: 'asc' } }),
    ]);
    const neighbours = await this.prisma.molecule.findMany({ where: { letter: m.letter, id: { not: m.id } }, select: { slug: true, name: true }, orderBy: { name: 'asc' }, take: 8 });
    return {
      id: m.id, slug: m.slug, name: m.name, letter: m.letter, description: m.description, aliases: m.aliases, therapeuticClass: m.therapeuticClass,
      metaTitle: m.metaTitle, metaDescription: m.metaDescription, faq: faq(m.faq), category: m.therapeuticCategory,
      divisions: facets.divisions, dosageForms: facets.dosageForms, relatedMolecules, components, combinations, sameLetter: neighbours, featured, states: facets.total ? states : [],
    };
  }

  // ---------- Division ----------
  @Get('graph/division/:slug')
  async division(@Param('slug') slug: string) {
    const d = await this.prisma.division.findFirst({ where: { slug, published: true } });
    if (!d) throw new NotFoundException('Division not found');
    const where = { division: { slug } };
    const [facets, products, featured, states] = await Promise.all([this.facets(where), this.cards(where, 60, [{ name: 'asc' }]), this.cards(where, 6), this.allStates()]);
    return { id: d.id, slug: d.slug, name: d.name, description: d.description, aliases: d.aliases, metaTitle: d.metaTitle, metaDescription: d.metaDescription, faq: faq(d.faq),
      molecules: facets.molecules, dosageForms: facets.dosageForms, categories: facets.categories, products, featured, states: facets.total ? states : [], productCount: facets.total };
  }

  // ---------- Therapeutic categories ----------
  @Get('therapeutics')
  async categories() {
    const rows = await this.prisma.therapeuticCategory.findMany({ orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }], include: { _count: { select: { products: { where: pub }, molecules: true } } } });
    return rows.map((c) => ({ id: c.id, slug: c.slug, name: c.name, description: c.description, productCount: c._count.products, moleculeCount: c._count.molecules }));
  }

  @Get('graph/therapeutic/:slug')
  async category(@Param('slug') slug: string) {
    const c = await this.prisma.therapeuticCategory.findUnique({ where: { slug } });
    if (!c) throw new NotFoundException('Category not found');
    const where = { therapeuticCategory: { slug } };
    const [facets, products, states, others, inCategory] = await Promise.all([
      this.facets(where), this.cards(where, 60, [{ name: 'asc' }]), this.allStates(),
      this.prisma.therapeuticCategory.findMany({ where: { id: { not: c.id } }, orderBy: { sortOrder: 'asc' }, select: { slug: true, name: true } }),
      this.prisma.molecule.findMany({ where: { therapeuticCategoryId: c.id }, select: { slug: true, name: true }, orderBy: { name: 'asc' } }),
    ]);
    // Molecules with products first (they carry a count), then reference-only molecules.
    const molecules = [...facets.molecules, ...inCategory.filter((m) => !facets.molecules.some((x) => x.slug === m.slug))];
    return { id: c.id, slug: c.slug, name: c.name, description: c.description, aliases: c.aliases, metaTitle: c.metaTitle, metaDescription: c.metaDescription, faq: faq(c.faq),
      molecules, divisions: facets.divisions, dosageForms: facets.dosageForms, products, states: facets.total ? states : [], otherCategories: others, productCount: facets.total };
  }

  // ---------- Dosage forms ----------
  @Get('graph/dosage-form/:slug')
  async dosageForm(@Param('slug') slug: string) {
    const f = await this.prisma.dosageForm.findUnique({ where: { slug } });
    if (!f) throw new NotFoundException('Dosage form not found');
    const where = { dosageForm: { slug } };
    const [facets, products, states, others] = await Promise.all([
      this.facets(where), this.cards(where, 60, [{ name: 'asc' }]), this.allStates(),
      this.prisma.dosageForm.findMany({ where: { id: { not: f.id } }, orderBy: { name: 'asc' }, select: { slug: true, name: true } }),
    ]);
    return { id: f.id, slug: f.slug, name: f.name, description: f.description, aliases: f.aliases, metaTitle: f.metaTitle, metaDescription: f.metaDescription, faq: faq(f.faq),
      molecules: facets.molecules, divisions: facets.divisions, categories: facets.categories, products, states: facets.total ? states : [], otherForms: others, productCount: facets.total };
  }

  // ---------- City hub ----------
  @Get('graph/city/:state/:district/:city')
  async city(@Param('state') stateSlug: string, @Param('district') districtSlug: string, @Param('city') citySlug: string) {
    const loc = await this.location(stateSlug, districtSlug);
    const c = await this.prisma.city.findFirst({ where: { slug: citySlug, district: { slug: districtSlug, state: { slug: stateSlug } } } });
    if (!c) throw new NotFoundException('City not found');
    const siblings = await this.prisma.city.findMany({ where: { districtId: c.districtId, id: { not: c.id } }, orderBy: { name: 'asc' }, select: { slug: true, name: true } });
    return { ...loc, city: { slug: c.slug, name: c.name, aliases: c.aliases, intro: c.intro }, siblingCities: siblings };
  }

  // ---------- Location hubs: what is sold in this state / district ----------
  @Get(['graph/location/:state', 'graph/location/:state/:district'])
  async location(@Param('state') stateSlug: string, @Param('district') districtSlug?: string) {
    const state = await this.prisma.state.findUnique({ where: { slug: stateSlug }, include: { districts: { orderBy: { name: 'asc' }, select: { slug: true, name: true } } } });
    if (!state) throw new NotFoundException('State not found');
    const district = districtSlug ? await this.prisma.district.findFirst({ where: { slug: districtSlug, stateId: state.id }, include: { cities: { orderBy: { name: 'asc' } } } }) : null;
    if (districtSlug && !district) throw new NotFoundException('District not found');
    const [facets, featured, neighbourStates] = await Promise.all([
      this.facets({}), this.cards({}, 8), this.prisma.state.findMany({ where: { id: { not: state.id } }, orderBy: { name: 'asc' }, select: { slug: true, name: true } }),
    ]);
    return {
      state: { slug: state.slug, name: state.name, abbr: state.abbr, aliases: state.aliases, intro: state.intro, metaTitle: state.metaTitle, metaDescription: state.metaDescription, faq: faq(state.faq) },
      districts: state.districts,
      district: district && { slug: district.slug, name: district.name, aliases: district.aliases, intro: district.intro, availability: district.availability, faq: faq(district.faq), cities: district.cities.map((c) => ({ slug: c.slug, name: c.name })) },
      siblingDistricts: district ? state.districts.filter((d) => d.slug !== district.slug) : [],
      divisions: facets.divisions, categories: facets.categories, dosageForms: facets.dosageForms, topMolecules: facets.molecules.slice(0, 24), featured, otherStates: neighbourStates,
    };
  }

  // ---------- Entity x Location landing pages ----------
  // type: molecule | product | division | therapeutic | dosage-form
  @Get(['graph/scope/:type/:slug/:state', 'graph/scope/:type/:slug/:state/:district'])
  async scope(@Param('type') type: string, @Param('slug') slug: string, @Param('state') stateSlug: string, @Param('district') districtSlug?: string) {
    const loc = await this.location(stateSlug, districtSlug);
    const filters: Record<string, () => Promise<{ entity: { slug: string; name: string; description?: string; path: string; label: string }; where: Prisma.ProductWhereInput } | null>> = {
      molecule: async () => { const e = await this.prisma.molecule.findUnique({ where: { slug } }); return e && { entity: { slug, name: e.name, description: e.description, path: `/molecules/${slug}`, label: 'Molecule' }, where: { molecules: { some: { slug } } } }; },
      product: async () => { const e = await this.prisma.product.findFirst({ where: { slug, ...pub } }); return e && { entity: { slug, name: e.name, description: e.indications, path: `/products/${slug}`, label: 'Product' }, where: { slug } }; },
      division: async () => { const e = await this.prisma.division.findUnique({ where: { slug } }); return e && { entity: { slug, name: e.name, description: e.description, path: `/divisions/${slug}`, label: 'Division' }, where: { division: { slug } } }; },
      therapeutic: async () => { const e = await this.prisma.therapeuticCategory.findUnique({ where: { slug } }); return e && { entity: { slug, name: e.name, description: e.description, path: `/therapeutics/${slug}`, label: 'Therapeutic category' }, where: { therapeuticCategory: { slug } } }; },
      'dosage-form': async () => { const e = await this.prisma.dosageForm.findUnique({ where: { slug } }); return e && { entity: { slug, name: e.name, description: e.description, path: `/dosage-forms/${slug}`, label: 'Dosage form' }, where: { dosageForm: { slug } } }; },
    };
    const f = filters[type] ? await filters[type]() : null;
    if (!f) throw new NotFoundException('Entity not found');
    const [products, facets] = await Promise.all([this.cards(f.where, 48, [{ featured: 'desc' }, { name: 'asc' }]), this.facets(f.where)]);
    if (!products.length) throw new NotFoundException('No products');
    return {
      type, entity: f.entity, location: { state: loc.state, district: loc.district, districts: loc.districts, siblingDistricts: loc.siblingDistricts, otherStates: loc.otherStates },
      products, divisions: facets.divisions, dosageForms: facets.dosageForms, categories: facets.categories, molecules: facets.molecules,
    };
  }

  // ---------- Flat index of every indexable combination, used by sitemaps / llms / audit ----------
  @Get('graph/index')
  async index() {
    const [states, molecules, hindi, products, divisions, categories, forms] = await Promise.all([
      this.prisma.state.findMany({ select: { slug: true, districts: { select: { slug: true } } } }),
      this.prisma.molecule.findMany({ where: { products: { some: pub } }, select: { slug: true } }),
      this.prisma.molecule.findMany({ where: { NOT: { monograph: { equals: Prisma.AnyNull } } }, select: { slug: true, monograph: true }, orderBy: { name: 'asc' } }),
      this.prisma.product.findMany({ where: pub, select: { slug: true } }),
      this.prisma.division.findMany({ where: { products: { some: pub } }, select: { slug: true } }),
      this.prisma.therapeuticCategory.findMany({ where: { products: { some: pub } }, select: { slug: true } }),
      this.prisma.dosageForm.findMany({ where: { products: { some: pub } }, select: { slug: true } }),
    ]);
    return { states, hindiMolecules: hindi.filter((x) => (x.monograph as { hi?: unknown } | null)?.hi).map((x) => x.slug), molecules: molecules.map((x) => x.slug), products: products.map((x) => x.slug), divisions: divisions.map((x) => x.slug), categories: categories.map((x) => x.slug), forms: forms.map((x) => x.slug) };
  }
}
