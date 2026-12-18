import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import Redis from 'ioredis';
import { env } from './env';

/** Redis cache with silent in-memory fallback when Redis is unreachable. */
@Injectable()
export class CacheService implements OnModuleDestroy {
  private readonly log = new Logger('Cache');
  private redis?: Redis;
  private mem = new Map<string, { v: string; exp: number }>();
  private down = false;

  constructor() {
    if (process.env.REDIS_DISABLED === '1') {
      this.down = true;
      return;
    }
    this.redis = new Redis(env.redisUrl, {
      lazyConnect: true,
      maxRetriesPerRequest: 1,
      enableOfflineQueue: false,
      retryStrategy: (n) => (n > 3 ? null : 500),
    });
    this.redis.on('error', () => {
      if (!this.down) this.log.warn('Redis unavailable, using in-memory cache');
      this.down = true;
    });
    this.redis.on('ready', () => (this.down = false));
    this.redis.connect().catch(() => (this.down = true));
  }

  async get(key: string): Promise<string | null> {
    if (this.redis && !this.down) {
      try {
        return await this.redis.get(key);
      } catch {
        /* fallthrough */
      }
    }
    const m = this.mem.get(key);
    if (!m) return null;
    if (m.exp < Date.now()) {
      this.mem.delete(key);
      return null;
    }
    return m.v;
  }

  async set(key: string, value: string, ttlSec = 3600): Promise<void> {
    this.mem.set(key, { v: value, exp: Date.now() + ttlSec * 1000 });
    if (this.redis && !this.down) {
      try {
        await this.redis.set(key, value, 'EX', ttlSec);
      } catch {
        /* ignore */
      }
    }
  }

  async wrap(key: string, ttlSec: number, fn: () => Promise<string>): Promise<string> {
    const hit = await this.get(key);
    if (hit !== null) return hit;
    const v = await fn();
    await this.set(key, v, ttlSec);
    return v;
  }

  async delByPrefix(prefix: string): Promise<void> {
    for (const k of [...this.mem.keys()]) if (k.startsWith(prefix)) this.mem.delete(k);
    if (this.redis && !this.down) {
      try {
        const keys = await this.redis.keys(`${prefix}*`);
        if (keys.length) await this.redis.del(...keys);
      } catch {
        /* ignore */
      }
    }
  }

  /** Invalidate SEO artefacts (sitemaps, llms, robots, redirects). */
  async invalidateSeo(): Promise<void> {
    await this.delByPrefix('seo:');
  }

  async onModuleDestroy() {
    try {
      this.redis?.disconnect();
    } catch {
      /* ignore */
    }
  }
}
