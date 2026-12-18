import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Put, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { PostType, PublishMode } from '@prisma/client';
import { Type } from 'class-transformer';
import { ArrayMaxSize, IsArray, IsBoolean, IsEnum, IsIn, IsInt, IsOptional, IsString, Max, MaxLength, Min, MinLength, ValidateNested } from 'class-validator';
import { AuthUser, CurrentUser, JwtAuthGuard, Roles, RolesGuard } from '../auth/roles';
import { PrismaService } from '../core/prisma.service';
import { SeoService } from '../seo/seo.service';
import { AiSettingsService } from '../content/ai-settings.service';
import { ContentScheduler, isValidCron } from '../content/content.scheduler';
import { ContentService } from '../content/content.service';
import { CrudService } from './crud.service';
import { BadRequestException } from '@nestjs/common';

const guards = [JwtAuthGuard, RolesGuard];

@ApiTags('admin')
@ApiBearerAuth()
@UseGuards(...guards)
@Roles('SUPER_ADMIN', 'EDITOR', 'SEO_MANAGER')
@Controller('admin/dashboard')
export class DashboardController {
  constructor(private prisma: PrismaService, private seo: SeoService) {}

  @Get()
  async dashboard() {
    const [publishedPosts, draftPosts, leadsTotal, recentLeads, hits, recent, indexedUrls] = await Promise.all([
      this.prisma.post.count({ where: { status: 'PUBLISHED' } }),
      this.prisma.post.count({ where: { status: 'DRAFT' } }),
      this.prisma.lead.count(),
      this.prisma.lead.findMany({ orderBy: { createdAt: 'desc' }, take: 10 }),
      this.prisma.crawlerHit.groupBy({ by: ['bot'], _count: { bot: true }, orderBy: { _count: { bot: 'desc' } } }),
      this.prisma.crawlerHit.findMany({ orderBy: { createdAt: 'desc' }, take: 20, select: { bot: true, path: true, createdAt: true } }),
      this.seo.countIndexedUrls(),
    ]);
    return { publishedPosts, draftPosts, indexedUrls, leadsTotal, recentLeads, crawlerHits: hits.map((h) => ({ bot: h.bot, count: h._count.bot })), recentCrawlerHits: recent };
  }
}

class AiSettingsDto {
  @IsOptional() @IsString() apiKey?: string;
  @IsOptional() @IsString() @MaxLength(100) model?: string;
  @IsOptional() @IsString() @MaxLength(500) tone?: string;
  @IsOptional() @IsString() @MaxLength(2000) complianceDisclaimer?: string;
  @IsOptional() @IsString() @MaxLength(4000) guardrails?: string;
  @IsOptional() @IsEnum(PublishMode) publishMode?: PublishMode;
  @IsOptional() @IsString() cron?: string;
  @IsOptional() @IsBoolean() enabled?: boolean;
}

@ApiTags('admin')
@ApiBearerAuth()
@UseGuards(...guards)
@Roles('SUPER_ADMIN')
@Controller('admin/settings/ai')
export class AiSettingsController {
  constructor(private settings: AiSettingsService, private content: ContentService, private scheduler: ContentScheduler) {}

  @Get()
  get() {
    return this.settings.view();
  }

  @Put()
  async put(@Body() b: AiSettingsDto) {
    if (b.cron !== undefined && !isValidCron(b.cron)) throw new BadRequestException('Invalid cron expression');
    const v = await this.settings.update(b);
    await this.scheduler.reschedule().catch(() => undefined);
    return v;
  }

  @Post('test')
  @HttpCode(200)
  test() {
    return this.content.testConnection();
  }
}

class OverridesDto {
  @IsOptional() @IsString() @MaxLength(50000) robotsTxt?: string | null;
  @IsOptional() @IsString() @MaxLength(200000) llmsTxt?: string | null;
}

@ApiTags('admin')
@ApiBearerAuth()
@UseGuards(...guards)
@Roles('SUPER_ADMIN', 'SEO_MANAGER')
@Controller('admin/seo/overrides')
export class SeoOverridesController {
  constructor(private seo: SeoService) {}
  @Get() get() {
    return this.seo.getOverrides();
  }
  @Put() put(@Body() b: OverridesDto) {
    return this.seo.setOverrides(b);
  }
}

class GenerateDto {
  @IsString() @MinLength(2) @MaxLength(200) keyword: string;
  @IsEnum(PostType) type: PostType;
  @IsIn(['DRAFT', 'PUBLISH']) mode: 'DRAFT' | 'PUBLISH';
}
class TopicDto {
  @IsString() @MinLength(2) @MaxLength(200) keyword: string;
  @IsEnum(PostType) type: PostType;
}
class BulkDto {
  @IsArray() @ArrayMaxSize(200) @ValidateNested({ each: true }) @Type(() => TopicDto) topics: TopicDto[];
  @IsOptional() @IsIn(['DRAFT', 'PUBLISH']) mode?: 'DRAFT' | 'PUBLISH';
}

@ApiTags('admin')
@ApiBearerAuth()
@UseGuards(...guards)
@Roles('SUPER_ADMIN', 'EDITOR', 'SEO_MANAGER')
@Controller('admin/content')
export class ContentController {
  constructor(private content: ContentService) {}

  @Post('generate')
  @HttpCode(201)
  generate(@Body() b: GenerateDto) {
    return this.content.generate(b.keyword, b.type, b.mode);
  }

  @Post('bulk')
  @HttpCode(201)
  bulk(@Body() b: BulkDto) {
    return this.content.enqueue(b.topics, b.mode);
  }

  @Get('queue')
  queue() {
    return this.content.queue();
  }

  @Post('queue/run')
  @HttpCode(200)
  run() {
    return this.content.processQueue(3);
  }

  @Post(':postId/publish')
  @HttpCode(200)
  publish(@Param('postId') id: string) {
    return this.content.publish(id);
  }

  @Post(':postId/optimize')
  @HttpCode(200)
  optimize(@Param('postId') id: string) {
    return this.content.optimize(id);
  }

  @Post(':postId/interlink')
  @HttpCode(200)
  interlink(@Param('postId') id: string) {
    return this.content.interlinkPost(id);
  }

  @Get(':postId/preview')
  preview(@Param('postId') id: string) {
    return this.content.preview(id);
  }
}

class ListQuery {
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) page?: number = 1;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(200) limit?: number = 20;
  @IsOptional() @IsString() q?: string;
}

/** Must be registered LAST: its `:resource` params would shadow static admin routes. */
@ApiTags('admin')
@ApiBearerAuth()
@UseGuards(...guards)
@Roles('SUPER_ADMIN', 'EDITOR', 'SEO_MANAGER')
@Controller('admin')
export class CrudController {
  constructor(private crud: CrudService) {}

  @Get(':resource')
  list(@Param('resource') r: string, @Query() q: ListQuery, @CurrentUser() u: AuthUser) {
    return this.crud.list(r, u.role, q.page ?? 1, q.limit ?? 20, q.q);
  }
  @Get(':resource/:id')
  one(@Param('resource') r: string, @Param('id') id: string, @CurrentUser() u: AuthUser) {
    return this.crud.get(r, u.role, id);
  }
  @Post(':resource')
  @HttpCode(201)
  create(@Param('resource') r: string, @Body() b: Record<string, unknown>, @CurrentUser() u: AuthUser) {
    return this.crud.create(r, u.role, b);
  }
  @Patch(':resource/:id')
  patch(@Param('resource') r: string, @Param('id') id: string, @Body() b: Record<string, unknown>, @CurrentUser() u: AuthUser) {
    return this.crud.update(r, u.role, id, b);
  }
  @Delete(':resource/:id')
  remove(@Param('resource') r: string, @Param('id') id: string, @CurrentUser() u: AuthUser) {
    return this.crud.remove(r, u.role, id);
  }
}
