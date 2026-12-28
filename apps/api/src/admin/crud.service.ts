import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, Role } from '@prisma/client';
import { PrismaService } from '../core/prisma.service';
import { CacheService } from '../core/cache.service';
import { env } from '../core/env';
import { readingMinutes, slugify } from '../core/markdown.util';
import { ContentService } from '../content/content.service';
import { RESOURCES, ResourceDef } from './resources';

type Body = Record<string, unknown>;

@Injectable()
export class CrudService {
  constructor(private prisma: PrismaService, private cache: CacheService, private content: ContentService) {}

  def(resource: string, role: Role): ResourceDef {
    const d = RESOURCES[resource];
    if (!d) throw new NotFoundException(`Unknown resource "${resource}"`);
    if (role !== 'SUPER_ADMIN' && !d.roles.includes(role)) throw new ForbiddenException('Insufficient role for this resource');
    return d;
  }

  private delegate(d: ResourceDef): any {
    return (this.prisma as any)[d.delegate];
  }

  private clean(d: ResourceDef, body: Body, creating: boolean): Body {
    if (!body || typeof body !== 'object') throw new BadRequestException('Body must be a JSON object');
    const data: Body = {};
    for (const f of d.fields) {
      if (body[f] === undefined) continue;
      let v = body[f];
      if (d.numbers?.includes(f)) {
        v = Number(v);
        if (Number.isNaN(v)) throw new BadRequestException(`${f} must be a number`);
      }
      if (d.booleans?.includes(f)) v = v === true || v === 'true';
      if (d.arrays?.includes(f)) v = (Array.isArray(v) ? v : String(v ?? '').split(',')).map((x) => String(x).trim()).filter(Boolean);
      if (d.nullable?.includes(f) && v === '') v = null;
      if (f === 'faq' && typeof v === 'string') { try { v = JSON.parse(v); } catch { throw new BadRequestException('faq must be valid JSON'); } }
      data[f] = v;
    }
    if (creating) {
      for (const r of d.required) if (data[r] === undefined || data[r] === null || data[r] === '') throw new BadRequestException(`${r} is required`);
      if (d.slugFrom && !data.slug) data.slug = slugify(String(data[d.slugFrom]));
    } else if (data.slug !== undefined) {
      data.slug = slugify(String(data.slug));
    }
    return data;
  }

  private wrapErr(e: unknown): never {
    if (e instanceof Prisma.PrismaClientKnownRequestError) {
      if (e.code === 'P2002') throw new ConflictException(`Duplicate value for unique field: ${(e.meta?.target as string[] | undefined)?.join(', ') ?? ''}`);
      if (e.code === 'P2025') throw new NotFoundException('Record not found');
      if (e.code === 'P2003') throw new BadRequestException('Invalid reference or record still in use');
    }
    if (e instanceof Prisma.PrismaClientValidationError) throw new BadRequestException('Invalid field value');
    throw e;
  }

  async list(resource: string, role: Role, page = 1, limit = 20, q?: string) {
    const d = this.def(resource, role);
    const where = q ? { OR: d.search.map((f) => ({ [f]: { contains: q, mode: 'insensitive' } })) } : {};
    const delegate = this.delegate(d);
    const [total, items] = await Promise.all([
      delegate.count({ where }),
      delegate.findMany({ where, orderBy: d.orderBy, skip: (page - 1) * limit, take: limit, ...(d.include ? { include: d.include } : {}) }),
    ]);
    return { items, total, page, limit };
  }

  async get(resource: string, role: Role, id: string) {
    const d = this.def(resource, role);
    const row = await this.delegate(d).findUnique({ where: { id }, ...(d.include ? { include: d.include } : {}) });
    if (!row) throw new NotFoundException('Record not found');
    return row;
  }

  private async post(resource: string, data: Body, body: Body, creating = false) {
    if (resource === 'products' && Array.isArray(body.moleculeIds)) {
      const ids = (body.moleculeIds as string[]).map((id) => ({ id }));
      data.molecules = creating ? { connect: ids } : { set: ids };
    }
    if (resource === 'molecules') {
      if (data.name && !data.letter) data.letter = String(data.name).trim().charAt(0).toUpperCase();
      if (data.letter) data.letter = String(data.letter).toUpperCase().charAt(0);
    }
    if (resource === 'redirects') {
      if (data.status !== undefined && ![301, 302, 307, 308].includes(data.status as number)) throw new BadRequestException('status must be 301, 302, 307 or 308');
      if (data.from === data.to) throw new BadRequestException('from and to must differ');
    }
    if (resource === 'posts') {
      if (data.bodyMarkdown !== undefined) data.readingMinutes = readingMinutes(String(data.bodyMarkdown));
      if (data.status === 'PUBLISHED' && data.publishedAt === undefined) data.publishedAt = new Date();
      if (typeof data.publishedAt === 'string') data.publishedAt = new Date(data.publishedAt);
    }
  }

  private async afterWrite(resource: string, row: any, explicitJsonLd = false) {
    if (resource === 'posts' && row.slug) {
      if (!row.canonicalUrl) {
        row = await this.prisma.post.update({ where: { id: row.id }, data: { canonicalUrl: `${env.siteUrl}/blog/${row.slug}` } });
      }
      if (!explicitJsonLd) await this.content.refreshJsonLd(row);
    }
    if (['products', 'molecules', 'divisions', 'dosage-forms', 'therapeutic-categories', 'states', 'districts', 'cities', 'redirects', 'posts'].includes(resource)) await this.cache.invalidateSeo();
  }

  async create(resource: string, role: Role, body: Body) {
    const d = this.def(resource, role);
    if (d.readOnlyCreate) throw new ForbiddenException('Create not allowed for this resource');
    const data = this.clean(d, body, true);
    await this.post(resource, data, body, true);
    try {
      const row = await this.delegate(d).create({ data, ...(d.include ? { include: d.include } : {}) });
      await this.afterWrite(resource, row, body.jsonLd !== undefined);
      return this.delegate(d).findUnique({ where: { id: row.id }, ...(d.include ? { include: d.include } : {}) });
    } catch (e) {
      this.wrapErr(e);
    }
  }

  async update(resource: string, role: Role, id: string, body: Body) {
    const d = this.def(resource, role);
    const data = this.clean(d, body, false);
    await this.post(resource, data, body);
    try {
      const row = await this.delegate(d).update({ where: { id }, data, ...(d.include ? { include: d.include } : {}) });
      await this.afterWrite(resource, row, body.jsonLd !== undefined);
      return this.delegate(d).findUnique({ where: { id }, ...(d.include ? { include: d.include } : {}) });
    } catch (e) {
      this.wrapErr(e);
    }
  }

  async remove(resource: string, role: Role, id: string) {
    const d = this.def(resource, role);
    if (d.readOnlyCreate) throw new ForbiddenException('Delete not allowed for this resource');
    try {
      await this.delegate(d).delete({ where: { id } });
    } catch (e) {
      this.wrapErr(e);
    }
    await this.afterWrite(resource, { id });
    return { ok: true };
  }
}
