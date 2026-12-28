import { PrismaClient } from '@prisma/client';

// Therapeutic categories (usage-based navigation). Names/slugs mirror industry-standard therapeutic areas.
// `match` is tested against Molecule.therapeuticClass / name to auto-assign a category.
export const CATEGORIES: { slug: string; name: string; aliases: string[]; match: RegExp }[] = [
  { slug: 'analgesics-nsaids', name: 'Analgesics & Anti-inflammatories', aliases: ['pain killer', 'painkiller', 'NSAID'], match: /nsaid|analgesic|antipyretic/i },
  { slug: 'antibacterials-antibiotics', name: 'Antibacterials & Antibiotics', aliases: ['antibiotic', 'anti-infective'], match: /antibiotic|penicillin|macrolide|cephalosporin|quinolone|tetracycline/i },
  { slug: 'antifungals', name: 'Antifungals', aliases: ['antifungal'], match: /antifungal|triazole/i },
  { slug: 'anthelmintics', name: 'Anthelmintics', aliases: ['deworming'], match: /anthelmintic/i },
  { slug: 'antihistamines-anti-allergics', name: 'Antihistamines & Anti-allergics', aliases: ['allergy', 'antihistamine'], match: /antihistamine|leukotriene/i },
  { slug: 'respiratory-cold-cough', name: 'Respiratory, Cold & Cough', aliases: ['cough', 'respiratory', 'asthma'], match: /mucolytic|decongestant|bronch/i },
  { slug: 'gastroenterology-antacids', name: 'Gastroenterology & Antacids', aliases: ['gastro', 'PPI', 'acidity'], match: /proton pump|prokinetic|antiemetic|5-ht3|bile acid/i },
  { slug: 'cardiovascular-hypertension', name: 'Cardiovascular & Hypertension', aliases: ['cardiac', 'blood pressure', 'BP'], match: /calcium channel|angiotensin|statin|hmg|antiplatelet|anticoagulant/i },
  { slug: 'antidiabetics', name: 'Antidiabetics', aliases: ['diabetes', 'diabetic'], match: /sulfonylurea|biguanide|glucosidase|diabet/i },
  { slug: 'neurology-neuropathic-pain', name: 'Neurology & Neuropathic Pain', aliases: ['neuro', 'neuropathy'], match: /anticonvulsant|neuropath|vitamin b12/i },
  { slug: 'vitamins-minerals-nutraceuticals', name: 'Vitamins, Minerals & Nutraceuticals', aliases: ['multivitamin', 'nutraceutical', 'supplement'], match: /supplement|vitamin|mineral|iron/i },
  { slug: 'dermatology', name: 'Dermatology', aliases: ['skin', 'derma'], match: /dermat|topical/i },
  { slug: 'gynaecology', name: 'Gynaecology & Fertility', aliases: ['gynae', 'gynecology', 'women health'], match: /gynae|hormon|estrogen|progest/i },
  { slug: 'pediatrics', name: 'Pediatrics', aliases: ['paediatric', 'child'], match: /paediatric|pediatric/i },
  { slug: 'orthopedics', name: 'Orthopedics', aliases: ['ortho', 'bone', 'joint'], match: /muscle relaxant|bone/i },
  { slug: 'psychiatry', name: 'Psychiatry', aliases: ['psychiatric', 'mental health'], match: /antidepressant|antipsychotic|ssri|snri/i },
  { slug: 'ophthalmology', name: 'Ophthalmology & Eye Care', aliases: ['eye care', 'ophthalmic'], match: /ophthalm|prostaglandin analogue/i },
  { slug: 'urology-nephrology', name: 'Urology & Nephrology', aliases: ['urology', 'kidney', 'prostate'], match: /urolog|alpha-1 blocker|5-alpha|phosphate binder/i },
  { slug: 'oncology', name: 'Oncology', aliases: ['cancer care', 'anticancer'], match: /kinase inhibitor|aromatase|antineoplastic|anticancer/i },
  { slug: 'immunology-rheumatology', name: 'Immunology & Rheumatology', aliases: ['rheumatology', 'immunosuppressant'], match: /immunosuppress|jak inhibitor|corticosteroid|xanthine oxidase/i },
  { slug: 'antivirals-antimalarials', name: 'Antivirals & Antimalarials', aliases: ['antiviral', 'antimalarial'], match: /antiviral|antimalarial/i },
  { slug: 'endocrinology-hormones', name: 'Endocrinology & Hormones', aliases: ['thyroid', 'endocrine'], match: /thyroid|endocrin/i },
];

export const EXTRA_FORMS = [
  { slug: 'softgel-capsule', name: 'Softgel Capsule', aliases: ['softgel'] },
  { slug: 'eye-drops', name: 'Eye Drops', aliases: ['ophthalmic drops'] },
  { slug: 'ear-drops', name: 'Ear Drops', aliases: [] },
  { slug: 'oral-drops', name: 'Oral Drops', aliases: ['pediatric drops'] },
  { slug: 'gel', name: 'Gel', aliases: [] },
  { slug: 'lotion', name: 'Lotion', aliases: [] },
  { slug: 'suspension', name: 'Suspension', aliases: ['oral suspension'] },
  { slug: 'sachet-powder', name: 'Sachet / Powder', aliases: ['sachet'] },
  { slug: 'soap-bar', name: 'Soap / Bar', aliases: [] },
  { slug: 'inhaler-respule', name: 'Inhaler & Respule', aliases: ['respules', 'inhaler'] },
];

const FORM_ALIASES: Record<string, string[]> = {
  tablet: ['tablets', 'tab'],
  capsule: ['capsules', 'cap'],
  syrup: ['syrups', 'oral liquid'],
  injection: ['injectables', 'inj', 'vial'],
  'cream-ointment': ['cream', 'ointment'],
  'dry-syrup': ['dry suspension', 'ds'],
};
const MOLECULE_ALIASES: Record<string, string[]> = {
  paracetamol: ['acetaminophen'],
  'ferrous-ascorbate': ['iron'],
  'ursodeoxycholic-acid': ['udca'],
  'calcium-carbonate': ['calcium'],
  'zinc-sulphate': ['zinc'],
  'methylcobalamin': ['vitamin b12', 'mecobalamin'],
};

const slug = (s: string) => s.toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export async function seedTaxonomy(prisma: PrismaClient) {
  for (const [i, c] of CATEGORIES.entries()) {
    const data = {
      name: c.name,
      aliases: c.aliases,
      sortOrder: i,
      description: `${c.name} range for PCD pharma franchise and third-party manufacturing. [PLACEHOLDER: replace with category copy from admin]`,
      metaTitle: `${c.name} PCD Pharma Franchise & Products`,
      metaDescription: `Browse ${c.name.toLowerCase()} formulations by molecule, dosage form and division, with PCD franchise availability across India.`,
    };
    await prisma.therapeuticCategory.upsert({ where: { slug: c.slug }, update: data, create: { slug: c.slug, ...data } });
  }
  for (const f of EXTRA_FORMS) await prisma.dosageForm.upsert({ where: { slug: f.slug }, update: { name: f.name, aliases: f.aliases }, create: f });
  for (const [s, aliases] of Object.entries(FORM_ALIASES)) await prisma.dosageForm.updateMany({ where: { slug: s }, data: { aliases } });

  const cats = await prisma.therapeuticCategory.findMany();
  const catBySlug = new Map(cats.map((c) => [c.slug, c.id]));
  const pick = (text: string) => CATEGORIES.find((c) => c.match.test(text));

  // Molecule -> category (+ aliases)
  const mols = await prisma.molecule.findMany();
  for (const m of mols) {
    const c = pick(m.therapeuticClass) ?? pick(m.description);
    await prisma.molecule.update({
      where: { id: m.id },
      data: { therapeuticCategoryId: c ? catBySlug.get(c.slug) : null, aliases: MOLECULE_ALIASES[m.slug] ?? [],
        metaTitle: `${m.name}: Uses, Formulations & PCD Pharma Franchise`,
        metaDescription: `${m.name} (${m.therapeuticClass || 'active ingredient'}): available formulations, strengths, dosage forms and PCD franchise states.` },
    });
  }

  // Product -> category (from its first molecule), strength, featured
  const prods = await prisma.product.findMany({ include: { molecules: true }, orderBy: { name: 'asc' } });
  const molCat = new Map((await prisma.molecule.findMany()).map((m) => [m.id, m.therapeuticCategoryId]));
  for (const [i, p] of prods.entries()) {
    const catId = p.molecules.map((m) => molCat.get(m.id)).find(Boolean) ?? null;
    const strength = (p.composition.match(/\d+(?:\.\d+)?\s?(?:mg|mcg|g|ml|IU)(?:\/\d+\s?ml)?/gi) ?? []).join(' + ');
    await prisma.product.update({ where: { id: p.id }, data: { therapeuticCategoryId: catId, strength, featured: i % 5 === 0, sortOrder: i } });
  }
  // Division descriptions stay; add aliases for search terms
  const divAliases: Record<string, string[]> = {
    'gastro-hepatology': ['gastro', 'gastro division'],
    'derma-cosmetology': ['derma', 'skin care'],
    'cardio-diabetic': ['cardiac diabetic', 'cardio'],
    'pain-inflammation': ['ortho pain', 'pain'],
    'respiratory-pediatric': ['respiratory', 'pediatric'],
    'nutraceuticals-vitamins': ['nutraceutical', 'vitamins'],
  };
  for (const [s, aliases] of Object.entries(divAliases)) await prisma.division.updateMany({ where: { slug: s }, data: { aliases } });
  void slug;
  console.log('Taxonomy seeded:', await prisma.therapeuticCategory.count(), 'categories');
}
