import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { ExecutionContext, Injectable } from '@nestjs/common';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { CoreModule } from './core/core.module';
import { AuthModule } from './auth/auth.module';
import { CatalogModule } from './catalog/catalog.module';
import { GeoModule } from './geo/geo.module';
import { GraphModule } from './graph/graph.module';
import { ImportModule } from './import/import.module';
import { LeadsModule } from './leads/leads.module';
import { PostsModule } from './posts/posts.module';
import { SeoModule } from './seo/seo.module';
import { TrackModule } from './track/track.module';
import { AdminModule } from './admin/admin.module';
import { CrawlerMiddleware } from './track/crawler.middleware';

/** Trusted server-side callers (the Next.js SSR layer) send x-internal-key and skip rate limiting. Disabled unless INTERNAL_API_KEY is set. */
@Injectable()
export class AppThrottlerGuard extends ThrottlerGuard {
  protected async shouldSkip(ctx: ExecutionContext): Promise<boolean> {
    const key = process.env.INTERNAL_API_KEY;
    if (!key) return false;
    const req = ctx.switchToHttp().getRequest();
    return req?.headers?.['x-internal-key'] === key;
  }
}

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, envFilePath: ['.env', '../../.env', '../../infra/.env'] }),
    ThrottlerModule.forRoot([{ ttl: 60000, limit: Number(process.env.THROTTLE_LIMIT || 600) }]),
    CoreModule,
    AuthModule,
    TrackModule,
    SeoModule,
    CatalogModule,
    GeoModule,
    GraphModule,
    ImportModule,
    LeadsModule,
    PostsModule,
    AdminModule,
  ],
  providers: [{ provide: APP_GUARD, useClass: AppThrottlerGuard }],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(CrawlerMiddleware).forRoutes('*path');
  }
}
