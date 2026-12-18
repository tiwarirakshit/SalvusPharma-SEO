import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { CoreModule } from './core/core.module';
import { AuthModule } from './auth/auth.module';
import { CatalogModule } from './catalog/catalog.module';
import { GeoModule } from './geo/geo.module';
import { LeadsModule } from './leads/leads.module';
import { PostsModule } from './posts/posts.module';
import { SeoModule } from './seo/seo.module';
import { TrackModule } from './track/track.module';
import { AdminModule } from './admin/admin.module';
import { CrawlerMiddleware } from './track/crawler.middleware';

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
    LeadsModule,
    PostsModule,
    AdminModule,
  ],
  providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(CrawlerMiddleware).forRoutes('*path');
  }
}
