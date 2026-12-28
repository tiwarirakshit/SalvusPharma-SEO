import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../core/prisma.service';
import { CacheService } from '../core/cache.service';
import { slugify } from '../core/markdown.util';
import { parseCsv, rowsToObjects } from './csv.util';

export const MAX_ROWS = 20000;
export const TEMPLATE_HEADER = ['name', 'composition', 'division', 'dosage_form', 'molecules', 'therapeutic_category', 'strength', 'packing', 'mrp', 'indications', 'who_gmp_notes', 'image_url', 'meta_title', 'meta_description', 'featured', 'published', 'slug'];
export const TEMPLATE_CSV = `${TEMPLATE_HEADER.join(',')}\nAceclo-X 100,Aceclofenac 100 mg + Paracetamol 325 mg,Pain & Inflammation,Tablet,Aceclofenac|Paracetamol,Analgesics & Anti-inflammatories,100 mg + 325 mg,10x10 Alu-Alu,82,Pain and inflammation,,,,,false,true,\n`;

export interface ImportResult {
  dryRun: boolean; total: number; created: number; updated: number; failed: number;
  newDivisions: string[]; newDosageForms: string[]; newCategories: string[]; newMolecules: string[];
  errors: { row: number; name?: string; message: string }[];
  preview: { row: number; action: 'create' | 'update'; name: string; slug: string; division: string; dosageForm: string; category: string | null; molecules: string[] }[];
}

const bool = (v: string | undefined, d: boolean) => (v === undefined || v === '' ? d : /^(1|true|yes|y)$/i.test(v));
const STRENGTH = /\d+(?:\.\d+)?\s?(?:mg|mcg|g|ml|iu|%)(?:\s?\/\s?\d*\.?\d*\s?(?:ml|g))?/gi;

/** "Amoxicillin 500 mg + Clavulanic Acid 125 mg (SR)" -> ["Amoxicillin", "Clavulanic Acid"] */
export function deriveMolecules(composition: string): string[] {
  return composition.split(/\s\+\s|\s&\s|;|\n/).map((part) => part
    .replace(/\([^)]*\)/g, ' ').replace(STRENGTH, ' ').replace(/\b\d+(?:\.\d+)?\b/g, ' ')
    .replace(/\b(tablets?|capsules?|syrup|injection|ip|bp|usp|sr|er|xr|sustained release|dispersible|gastro-resistant)\b/gi, ' ')
    .replace(/\s+/g, ' ').trim()).filter((s) => s.length > 2).map((s) => s.replace(/\b\w/g, (c) => c.toUpperCase()));
}

@Injectable()
export class ImportService {
  constructor(private prisma: PrismaService, private cache: CacheService) {}

  async importProducts(input: { csv?: string; rows?: Record<string, string>[]; dryRun?: boolean }): Promise<ImportResult> {
    const rows = input.rows ?? (input.csv ? rowsToObjects(parseCsv(input.csv)) : []);
    if (!rows.length) throw new BadRequestException('No data rows found');
    if (rows.length > MAX_ROWS) throw new BadRequestException(`Too many rows (max ${MAX_ROWS} per import)`);
    const dryRun = input.dryRun !== false;
    const res: ImportResult = { dryRun, total: rows.length, created: 0, updated: 0, failed: 0, newDivisions: [], newDosageForms: [], newCategories: [], newMolecules: [], errors: [], preview: [] };

    const [divs, forms, cats, mols, existing] = await Promise.all([
      this.prisma.division.findMany(), this.prisma.dosageForm.findMany(), this.prisma.therapeuticCategory.findMany(), this.prisma.molecule.findMany(),
      this.prisma.product.findMany({ select: { slug: true } }),
    ]);
    const key = (s: string) => slugify(s);
    const mapBy = <T extends { slug: string; name: string }>(a: T[]) => new Map(a.flatMap((x) => [[x.slug, x], [key(x.name), x]] as const));
    const dMap = mapBy(divs), fMap = mapBy(forms), cMap = mapBy(cats), mMap = mapBy(mols);
    const aliasF = new Map(forms.flatMap((f) => f.aliases.map((a) => [key(a), f] as const)));
    const aliasM = new Map(mols.flatMap((m) => m.aliases.map((a) => [key(a), m] as const)));
    const slugs = new Set(existing.map((e) => e.slug));
    const seenSlugs = new Set<string>();
    const fresh = { d: new Map<string, string>(), f: new Map<string, string>(), c: new Map<string, string>(), m: new Map<string, string>() };

    const ensure = async <T extends { id: string; slug: string; name: string }>(
      name: string, map: Map<string, T>, bag: Map<string, string>, log: string[], create: (name: string, slug: string) => Promise<T>, alias?: Map<string, T>,
    ): Promise<string> => {
      const k = key(name);
      const hit = map.get(k) ?? alias?.get(k);
      if (hit) return hit.id;
      if (bag.has(k)) return bag.get(k)!;
      log.push(name);
      if (dryRun) { bag.set(k, `dry:${k}`); return `dry:${k}`; }
      const row = await create(name, k);
      map.set(k, row); bag.set(k, row.id);
      return row.id;
    };

    for (const [i, r] of rows.entries()) {
      const rowNo = i + 2; // header is row 1
      const name = r.name?.trim();
      try {
        if (!name) throw new Error('name is required');
        if (!r.composition) throw new Error('composition is required');
        if (!r.division) throw new Error('division is required');
        if (!r.dosage_form) throw new Error('dosage_form is required');
        const slug = slugify(r.slug || name);
        if (!slug) throw new Error('could not build a slug');
        if (seenSlugs.has(slug)) throw new Error(`duplicate slug "${slug}" earlier in this file`);
        seenSlugs.add(slug);
        const mrp = r.mrp ? Number(r.mrp.replace(/[^0-9.]/g, '')) : 0;
        if (Number.isNaN(mrp)) throw new Error('mrp must be a number');

        const molNames = (r.molecules ? r.molecules.split(/[|;]/) : deriveMolecules(r.composition)).map((s) => s.trim()).filter(Boolean);
        const divisionId = await ensure(r.division, dMap, fresh.d, res.newDivisions, (n, s) => this.prisma.division.create({ data: { name: n, slug: s, description: '' } }));
        const dosageFormId = await ensure(r.dosage_form, fMap, fresh.f, res.newDosageForms, (n, s) => this.prisma.dosageForm.create({ data: { name: n, slug: s } }), aliasF);
        const moleculeIds: string[] = [];
        for (const mn of [...new Set(molNames)]) moleculeIds.push(await ensure(mn, mMap, fresh.m, res.newMolecules, (n, s) => this.prisma.molecule.create({ data: { name: n, slug: s, letter: n.charAt(0).toUpperCase() } }), aliasM));
        let therapeuticCategoryId: string | null = null;
        if (r.therapeutic_category) therapeuticCategoryId = await ensure(r.therapeutic_category, cMap, fresh.c, res.newCategories, (n, s) => this.prisma.therapeuticCategory.create({ data: { name: n, slug: s } }));
        else {
          const firstMol = moleculeIds.map((id) => mols.find((m) => m.id === id)).find((m) => m?.therapeuticCategoryId);
          therapeuticCategoryId = firstMol?.therapeuticCategoryId ?? null;
        }
        const action = slugs.has(slug) ? 'update' : 'create';
        const strength = r.strength || (r.composition.match(STRENGTH) ?? []).join(' + ');
        const form = forms.find((f) => f.id === dosageFormId)?.name ?? r.dosage_form;
        const data = {
          name, composition: r.composition, strength, packing: r.packing ?? '', mrp, indications: r.indications ?? '',
          whoGmpNotes: r.who_gmp_notes ?? '', imageUrl: r.image_url ?? '', metaTitle: r.meta_title ?? '', metaDescription: r.meta_description ?? '',
          featured: bool(r.featured, false), published: bool(r.published, true),
        };
        if (res.preview.length < 25) res.preview.push({ row: rowNo, action, name, slug, division: r.division, dosageForm: form, category: r.therapeutic_category || (therapeuticCategoryId && !String(therapeuticCategoryId).startsWith('dry:') ? cats.find((c) => c.id === therapeuticCategoryId)?.name ?? null : null), molecules: molNames });
        if (!dryRun) {
          const rel = { divisionId, dosageFormId, therapeuticCategoryId };
          const moleculesSet = moleculeIds.map((id) => ({ id }));
          await this.prisma.product.upsert({
            where: { slug },
            update: { ...data, ...rel, molecules: { set: moleculesSet } },
            create: { slug, ...data, ...rel, molecules: { connect: moleculesSet } },
          });
          slugs.add(slug);
        }
        if (action === 'create') res.created++; else res.updated++;
      } catch (e) {
        res.failed++;
        res.errors.push({ row: rowNo, name, message: e instanceof Error ? e.message : String(e) });
      }
    }
    if (!dryRun) await this.cache.invalidateSeo();
    return res;
  }
}
