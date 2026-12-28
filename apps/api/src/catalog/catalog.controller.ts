import { Controller, Get, NotFoundException, Param, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Prisma } from '@prisma/client';
import { IsInt, IsOptional, IsString, Max, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { PrismaService } from '../core/prisma.service';
import { mapPostSummary, mapProduct, productInclude } from '../core/mappers';

export class ProductQuery {
  @IsOptional() @IsString() division?: string;
  @IsOptional() @IsString() form?: string;
  @IsOptional() @IsString() q?: string;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) page?: number = 1;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(100) limit?: number = 24;
}

export class MoleculeQuery {
  @IsOptional() @IsString() letter?: string;
}

@ApiTags('catalog')
@Controller()
export class CatalogController {
  constructor(private prisma: PrismaService) {}

  @Get('divisions')
  async divisions() {
    const rows = await this.prisma.division.findMany({
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
      include: { _count: { select: { products: { where: { published: true } } } } },
    });
    return rows.map((d) => ({ id: d.id, slug: d.slug, name: d.name, description: d.description, icon: d.icon, productCount: d._count.products }));
  }

  @Get('dosage-forms')
  async forms() {
    const rows = await this.prisma.dosageForm.findMany({ orderBy: { name: 'asc' } });
    return rows.map((f) => ({ id: f.id, slug: f.slug, name: f.name }));
  }

  @Get('products')
  async products(@Query() q: ProductQuery) {
    const page = q.page ?? 1;
    const limit = q.limit ?? 24;
    const where: Prisma.ProductWhereInput = { published: true };
    if (q.division) where.division = { slug: q.division };
    if (q.form) where.dosageForm = { slug: q.form };
    if (q.q) {
      where.OR = [
        { name: { contains: q.q, mode: 'insensitive' } },
        { composition: { contains: q.q, mode: 'insensitive' } },
        { molecules: { some: { name: { contains: q.q, mode: 'insensitive' } } } },
      ];
    }
    const [total, rows] = await Promise.all([
      this.prisma.product.count({ where }),
      this.prisma.product.findMany({ where, include: productInclude, orderBy: { name: 'asc' }, skip: (page - 1) * limit, take: limit }),
    ]);
    return { items: rows.map(mapProduct), total, page, limit };
  }

  @Get('products/:slug')
  async product(@Param('slug') slug: string) {
    const p = await this.prisma.product.findFirst({ where: { slug, published: true }, include: productInclude });
    if (!p) throw new NotFoundException('Product not found');
    const related = await this.prisma.product.findMany({
      where: {
        published: true,
        id: { not: p.id },
        OR: [{ divisionId: p.divisionId }, { molecules: { some: { slug: { in: p.molecules.map((m) => m.slug) } } } }],
      },
      include: productInclude,
      orderBy: { name: 'asc' },
      take: 4,
    });
    return { ...mapProduct(p), related: related.map(mapProduct) };
  }

  @Get('molecules')
  async molecules(@Query() q: MoleculeQuery) {
    const where: Prisma.MoleculeWhereInput = {};
    if (q.letter) where.letter = q.letter.toUpperCase().slice(0, 1);
    const rows = await this.prisma.molecule.findMany({
      where,
      orderBy: { name: 'asc' },
      include: { _count: { select: { products: { where: { published: true } } } } },
    });
    return rows.map((m) => ({ id: m.id, slug: m.slug, name: m.name, letter: m.letter, productCount: m._count.products }));
  }

  @Get('molecules/:slug')
  async molecule(@Param('slug') slug: string) {
    const m = await this.prisma.molecule.findUnique({
      where: { slug },
      include: { products: { where: { published: true }, include: productInclude, orderBy: { name: 'asc' } } },
    });
    if (!m) throw new NotFoundException('Molecule not found');
    const posts = await this.prisma.post.findMany({
      where: {
        status: 'PUBLISHED',
        OR: [{ moleculeId: m.id }, { title: { contains: m.name, mode: 'insensitive' } }, { keyword: { contains: m.name, mode: 'insensitive' } }],
      },
      orderBy: { publishedAt: 'desc' },
      take: 6,
    });
    return {
      id: m.id,
      slug: m.slug,
      name: m.name,
      letter: m.letter,
      description: m.description,
      therapeuticClass: m.therapeuticClass,
      monograph: m.monograph,
      updatedAt: m.updatedAt,
      faq: (m.faq as unknown as { q: string; a: string }[]) || [],
      products: m.products.map(mapProduct),
      relatedPosts: posts.map(mapPostSummary),
    };
  }
}
