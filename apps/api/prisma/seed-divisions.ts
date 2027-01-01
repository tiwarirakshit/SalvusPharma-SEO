import { readFileSync } from 'fs';
import { join } from 'path';
import type { PrismaClient } from '@prisma/client';

/** Adds missing divisions and fills empty fields; admin edits are kept unless `force`. */
export async function seedDivisions(prisma: PrismaClient, force = false) {
  const rows = JSON.parse(readFileSync(join(__dirname, 'content/data/divisions.json'), 'utf8')) as Record<string, any>[];
  for (const d of rows) {
    const old = await prisma.division.findUnique({ where: { slug: d.slug } });
    if (!old) {
      await prisma.division.create({ data: d as any });
      continue;
    }
    const empty = (v: unknown) => v === '' || v === null || (Array.isArray(v) && v.length === 0);
    // A row that has never had a tagline still carries the placeholder catalogue copy.
    const fresh = force || !old.tagline;
    const data = Object.fromEntries(Object.entries(d).filter(([k]) => k !== 'slug' && (fresh || empty((old as any)[k]))));
    if (Object.keys(data).length) await prisma.division.update({ where: { slug: d.slug }, data });
  }
  console.log('Divisions:', await prisma.division.count());
}
