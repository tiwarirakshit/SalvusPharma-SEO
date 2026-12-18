import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../core/prisma.service';
import { detectBot } from './bots';

@Injectable()
export class TrackService {
  private readonly log = new Logger('Track');
  constructor(private prisma: PrismaService) {}

  async record(userAgent: string, path: string, status?: number): Promise<boolean> {
    const bot = detectBot(userAgent);
    if (!bot) return false;
    try {
      await this.prisma.crawlerHit.create({ data: { bot, userAgent: userAgent.slice(0, 400), path: path.slice(0, 500), status: status ?? null } });
      return true;
    } catch (e) {
      this.log.warn(`crawler hit failed: ${(e as Error).message}`);
      return false;
    }
  }
}
