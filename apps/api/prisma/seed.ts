import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { DIVISIONS, DOSAGE_FORMS, MOLECULES, PRODUCTS, STATES } from './seed-data';
import { POSTS } from './seed-posts';
import { DISTRICT_ALIASES, EXTRA_DISTRICTS, STATE_META } from './seed-geo';
import { seedTaxonomy } from './seed-taxonomy';
import { seedContent } from './seed-content';
import { buildPostJsonLd } from '../src/core/jsonld.util';
import { readingMinutes, slugify } from '../src/core/markdown.util';
import { env } from '../src/core/env';

const prisma = new PrismaClient();

const AVAIL = ['AVAILABLE', 'AVAILABLE', 'LIMITED', 'AVAILABLE', 'TAKEN'] as const;

function hash(s: string): number {
  return [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
}
const pick = <T>(arr: T[], seed: number, off = 0): T => arr[(seed + off) % arr.length];

function stateIntro(name: string, districts: string[]): string {
  const s = hash(name);
  const openers = [
    `Salvus Pharma is inviting pharma entrepreneurs across ${name} to join its PCD franchise network.`,
    `Looking for a PCD pharma franchise in ${name}? Salvus Pharma offers exclusive district-level rights with a WHO-GMP certified range.`,
    `${name} is one of the priority territories for Salvus Pharma's PCD expansion, with district-wise exclusivity.`,
  ];
  const mids = [
    `We are currently onboarding partners in ${districts.slice(0, 3).join(', ')} and more districts.`,
    `Open territories include ${districts.join(', ')}, subject to current availability.`,
    `Partners can apply for districts such as ${districts.slice(0, 2).join(' and ')}, with additional districts opening in phases.`,
  ];
  return `${pick(openers, s)} ${pick(mids, s, 1)} Every partner receives a full product range across ${pick(['gastro, pain and antibiotic', 'cardio-diabetic, gastro and nutraceutical', 'general, respiratory and derma'], s, 2)} segments, marketing inputs and a dedicated relationship manager.`;
}

function districtCopy(state: string, district: string, cities: string[], availability: string) {
  const s = hash(`${state}/${district}`);
  const hooks = [
    `${district} has a dense network of clinics, nursing homes and chemists, making it a strong market for branded generics.`,
    `With steady demand from both urban and surrounding rural areas, ${district} offers consistent prescription volumes for PCD partners.`,
    `${district}, in ${state}, is a growing healthcare hub where doctors increasingly prescribe quality-assured generics.`,
    `Pharma distributors in ${district} benefit from good road connectivity across ${state}, which keeps secondary logistics efficient.`,
  ];
  const offers = [
    `Salvus Pharma offers an exclusive PCD franchise for ${district} covering ${cities.join(', ')} and nearby towns.`,
    `A partner in ${district} receives territory rights for ${cities.slice(0, 2).join(' and ')} and surrounding blocks, with the full product catalogue.`,
    `Our ${district} franchise includes a complete portfolio, promotional material and field-support guidance for ${cities[0]} and its catchment area.`,
  ];
  const status: Record<string, string> = {
    AVAILABLE: `Franchise rights for ${district} are currently open.`,
    LIMITED: `Only limited rights remain in ${district}. Early enquiries are prioritised.`,
    TAKEN: `${district} is currently allotted, but you can join the waiting list or explore neighbouring districts in ${state}.`,
  };
  const intro = `${pick(hooks, s)} ${pick(offers, s, 1)} ${status[availability]}`;
  const faq = [
    { q: `Is a PCD pharma franchise available in ${district}?`, a: status[availability] },
    { q: `Which licences do I need for a PCD franchise in ${district}, ${state}?`, a: `You need a wholesale drug licence (Form 20B and 21B) from the ${state} drug control department and GST registration.` },
    { q: `Which areas of ${district} are covered?`, a: `Coverage typically includes ${cities.join(', ')} and nearby areas. Exact boundaries are confirmed in the franchise agreement.` },
    { q: `What products can I sell in ${district}?`, a: pick(
      [
        'You can market the full range across gastro, pain, antibiotic, cardio-diabetic, respiratory and nutraceutical segments.',
        'The territory includes all divisions, with priority support for fast-moving gastro, pain and vitamin products.',
      ], s, 3) },
  ];
  return { intro, faq };
}

function moleculeFaq(name: string, cls: string, use: string) {
  return [
    { q: `What is ${name}?`, a: `${name} is a ${cls.toLowerCase()} used for ${use}. It is used as directed by a registered medical practitioner.` },
    { q: `Which dosage forms of ${name} does Salvus Pharma offer?`, a: `See the products listed on this page for available strengths, packing and MRP. Contact us for the full price list.` },
    { q: `Is ${name} available for PCD franchise and third-party manufacturing?`, a: `Yes. ${name} formulations can be sourced through our PCD franchise or manufactured under your brand as a contract order, subject to MOQ.` },
  ];
}

async function main() {
  console.log('Seeding...');
  // Users
  await prisma.user.upsert({
    where: { email: 'admin@salvuspharma.com' },
    update: {},
    create: { email: 'admin@salvuspharma.com', passwordHash: await bcrypt.hash('ChangeMe!2026', 10), role: 'SUPER_ADMIN' },
  });

  // AI settings & SEO overrides rows
  await prisma.aiSettings.upsert({ where: { id: 'default' }, update: {}, create: { id: 'default' } });
  await prisma.seoSetting.upsert({ where: { id: 'default' }, update: {}, create: { id: 'default' } });

  // Divisions & forms
  for (const [i, d] of DIVISIONS.entries()) {
    await prisma.division.upsert({ where: { slug: d.slug }, update: { ...d, sortOrder: i }, create: { ...d, sortOrder: i } });
  }
  for (const f of DOSAGE_FORMS) await prisma.dosageForm.upsert({ where: { slug: f.slug }, update: f, create: f });

  // Molecules
  const molIds = new Map<string, string>();
  for (const [name, cls, use] of MOLECULES) {
    const slug = slugify(name);
    const data = {
      slug,
      name,
      letter: name.charAt(0).toUpperCase(),
      therapeuticClass: cls,
      description: `${name} is classified as a ${cls.toLowerCase()}. It is generally indicated for ${use}. Salvus Pharma manufactures ${name}-based formulations in WHO-GMP certified facilities with batch-wise quality testing, available for PCD franchise and third-party manufacturing.`,
      faq: moleculeFaq(name, cls, use),
    };
    const m = await prisma.molecule.upsert({ where: { slug }, update: data, create: data });
    molIds.set(name, m.id);
  }

  // Products
  const divs = new Map((await prisma.division.findMany()).map((d) => [d.slug, d.id]));
  const forms = new Map((await prisma.dosageForm.findMany()).map((f) => [f.slug, f.id]));
  for (const [name, composition, form, division, packing, mrp, mols] of PRODUCTS) {
    const slug = slugify(name);
    const formName = DOSAGE_FORMS.find((f) => f.slug === form)!.name.toLowerCase();
    const data = {
      slug,
      name,
      composition,
      packing,
      mrp,
      indications: `${composition}: ${mols.map((m) => MOLECULES.find((x) => x[0] === m)![2]).join('; ')}. Use as directed by a registered medical practitioner.`,
      whoGmpNotes: `Manufactured at a WHO-GMP certified facility in compliance with Schedule M. Batch-wise Certificate of Analysis available on request. Packing: ${packing}.`,
      imageUrl: `/images/products/${slug}.webp`,
      metaTitle: `${name} - ${composition} ${formName} | Salvus Pharma`,
      metaDescription: `${name} (${composition}) ${formName}, ${packing}. WHO-GMP manufactured by Salvus Pharma. Available for PCD franchise and third-party manufacturing.`,
      published: true,
      divisionId: divs.get(division)!,
      dosageFormId: forms.get(form)!,
    };
    const molecules = { set: mols.map((m) => ({ id: molIds.get(m)! })) };
    await prisma.product.upsert({ where: { slug }, update: { ...data, molecules }, create: { ...data, molecules: { connect: molecules.set } } });
  }

  // Locations (curated STATES + EXTRA_DISTRICTS merge; all states/UTs covered)
  const parseDistricts = (csv: string) => csv.split(/,\s*(?![^()]*\))/).map((x) => x.trim()).filter(Boolean).map((raw) => {
    const m = raw.match(/^(.*?)\s*\((.*)\)$/);
    return { name: m ? m[1].trim() : raw, extraAlias: m ? [m[2].trim()] : [] };
  });
  const merged = STATES.map((s) => ({ ...s, districts: s.districts.map((d) => ({ ...d, extraAlias: [] as string[] })) }));
  for (const [stName, csv] of Object.entries(EXTRA_DISTRICTS)) {
    let st = merged.find((x) => x.name === stName);
    if (!st) { st = { name: stName, districts: [] }; merged.push(st); }
    for (const d of parseDistricts(csv)) {
      if (!st.districts.some((x) => slugify(x.name) === slugify(d.name))) st.districts.push({ name: d.name, cities: [d.name], extraAlias: d.extraAlias });
    }
  }
  for (const st of merged) {
    const slug = slugify(st.name);
    const intro = stateIntro(st.name, st.districts.map((d) => d.name));
    const meta = STATE_META[st.name] ?? { abbr: '', aliases: [] };
    const sdata = { name: st.name, intro, abbr: meta.abbr, aliases: meta.aliases };
    const state = await prisma.state.upsert({ where: { slug }, update: sdata, create: { slug, ...sdata } });
    for (const [i, d] of st.districts.entries()) {
      const dslug = slugify(d.name);
      const availability = AVAIL[(hash(st.name + d.name) + i) % AVAIL.length];
      const copy = districtCopy(st.name, d.name, d.cities, availability);
      const dist = await prisma.district.upsert({
        where: { stateId_slug: { stateId: state.id, slug: dslug } },
        update: { name: d.name, intro: copy.intro, faq: copy.faq, availability, aliases: [...(DISTRICT_ALIASES[d.name] ?? []), ...d.extraAlias] },
        create: { stateId: state.id, slug: dslug, name: d.name, intro: copy.intro, faq: copy.faq, availability, aliases: [...(DISTRICT_ALIASES[d.name] ?? []), ...d.extraAlias] },
      });
      for (const c of d.cities) {
        const cslug = slugify(c);
        await prisma.city.upsert({ where: { districtId_slug: { districtId: dist.id, slug: cslug } }, update: { name: c }, create: { districtId: dist.id, slug: cslug, name: c } });
      }
    }
  }

  await seedTaxonomy(prisma);

  // Posts
  for (const p of POSTS) {
    const published = new Date(Date.now() - p.daysAgo * 86400000);
    const mol = p.molecule ? await prisma.molecule.findUnique({ where: { slug: slugify(p.molecule) } }) : null;
    const base = {
      slug: p.slug,
      title: p.title,
      excerpt: p.excerpt,
      type: p.type,
      status: 'PUBLISHED' as const,
      keyword: p.keyword,
      answerSummary: p.answerSummary,
      bodyMarkdown: p.bodyMarkdown,
      faq: p.faq,
      metaTitle: p.metaTitle,
      metaDescription: p.metaDescription,
      canonicalUrl: `${env.siteUrl}/blog/${p.slug}`,
      ogImage: `${env.siteUrl}/og/${p.slug}.png`,
      readingMinutes: Math.max(3, readingMinutes(p.bodyMarkdown) + 2),
      publishedAt: published,
      moleculeId: mol?.id ?? null,
      jsonLd: buildPostJsonLd({
        slug: p.slug,
        title: p.title,
        excerpt: p.excerpt,
        type: p.type,
        metaDescription: p.metaDescription,
        ogImage: `${env.siteUrl}/og/${p.slug}.png`,
        faq: p.faq,
        publishedAt: published,
        updatedAt: published,
        moleculeName: mol?.name,
        therapeuticClass: mol?.therapeuticClass,
      }) as object[],
    };
    await prisma.post.upsert({ where: { slug: p.slug }, update: base, create: base });
  }

  // Editorial guides, molecule monographs and category copy (prisma/content)
  await seedContent(prisma, true);

  // A couple of starter redirects
  for (const r of [{ from: '/pcd-franchise', to: '/pcd-pharma-franchise', status: 301 }, { from: '/contact-us', to: '/contact', status: 301 }]) {
    await prisma.redirect.upsert({ where: { from: r.from }, update: r, create: r });
  }

  const counts = {
    divisions: await prisma.division.count(),
    forms: await prisma.dosageForm.count(),
    products: await prisma.product.count(),
    molecules: await prisma.molecule.count(),
    states: await prisma.state.count(),
    districts: await prisma.district.count(),
    posts: await prisma.post.count(),
  };
  console.log('Seed complete', counts);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
