import { Controller, Get, NotFoundException, Param, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { PostType } from '@prisma/client';
import { IsEnum, IsInt, IsOptional, Matches, Max, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { PrismaService } from '../core/prisma.service';
import { mapPostDetail, mapPostSummary } from '../core/mappers';

class PostsQuery {
  @IsOptional() @IsEnum(PostType) type?: PostType;
  @IsOptional() @Matches(/^[a-z0-9-]{1,60}$/) topic?: string;
  @IsOptional() @Matches(/^[a-z]{2}$/) lang?: string;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) page?: number = 1;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(100) limit?: number = 12;
}

@ApiTags('posts')
@Controller('posts')
export class PostsController {
  constructor(private prisma: PrismaService) {}

  @Get()
  async list(@Query() q: PostsQuery) {
    const page = q.page ?? 1;
    const limit = q.limit ?? 12;
    const where = { status: 'PUBLISHED' as const, ...(q.type ? { type: q.type } : {}), ...(q.topic ? { topic: q.topic } : {}), ...(q.lang ? { lang: q.lang } : {}) };
    const [total, rows] = await Promise.all([
      this.prisma.post.count({ where }),
      this.prisma.post.findMany({ where, orderBy: { publishedAt: 'desc' }, skip: (page - 1) * limit, take: limit }),
    ]);
    return { items: rows.map(mapPostSummary), total, page, limit };
  }

  @Get(':slug')
  async one(@Param('slug') slug: string) {
    const p = await this.prisma.post.findFirst({ where: { slug, status: 'PUBLISHED' } });
    if (!p) throw new NotFoundException('Post not found');
    // Same topic first, then fill with the newest posts in the same language so every article links onward.
    const base = { status: 'PUBLISHED' as const, lang: p.lang, NOT: { id: p.id } };
    const sameTopic = p.topic ? await this.prisma.post.findMany({ where: { ...base, topic: p.topic }, orderBy: { slug: 'asc' } }) : [];
    // Rotate by position so links spread across the whole cluster instead of always hitting the same few posts.
    const at = sameTopic.filter((x) => x.slug < p.slug).length;
    const related = [...sameTopic.slice(at), ...sameTopic.slice(0, at)].slice(0, 6);
    if (related.length < 4) {
      related.push(...(await this.prisma.post.findMany({ where: { ...base, id: { notIn: [p.id, ...related.map((r) => r.id)] } }, orderBy: { publishedAt: 'desc' }, take: 6 - related.length })));
    }
    const root = p.translationOf || p.slug;
    const translations = await this.prisma.post.findMany({
      where: { status: 'PUBLISHED', NOT: { id: p.id }, OR: [{ slug: root }, { translationOf: root }] },
      select: { slug: true, lang: true, title: true },
    });
    return { ...mapPostDetail(p), related: related.map(mapPostSummary), translations };
  }
}
