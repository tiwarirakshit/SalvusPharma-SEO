import { Controller, Get, NotFoundException, Param, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { PostType } from '@prisma/client';
import { IsEnum, IsInt, IsOptional, Max, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { PrismaService } from '../core/prisma.service';
import { mapPostDetail, mapPostSummary } from '../core/mappers';

class PostsQuery {
  @IsOptional() @IsEnum(PostType) type?: PostType;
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
    const where = { status: 'PUBLISHED' as const, ...(q.type ? { type: q.type } : {}) };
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
    return mapPostDetail(p);
  }
}
