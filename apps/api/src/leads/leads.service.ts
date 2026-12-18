import { Injectable, Logger } from '@nestjs/common';
import { Lead } from '@prisma/client';
import { PrismaService } from '../core/prisma.service';
import { env } from '../core/env';

@Injectable()
export class LeadsService {
  private readonly log = new Logger('Leads');
  constructor(private prisma: PrismaService) {}

  async create(data: Omit<Lead, 'id' | 'status' | 'notified' | 'createdAt' | 'updatedAt'>) {
    const lead = await this.prisma.lead.create({ data });
    void this.notify(lead);
    return { id: lead.id };
  }

  /** Notifier stub: webhook POST if WEBHOOK_URL set, otherwise log (email transport stub). */
  async notify(lead: Lead): Promise<void> {
    try {
      const url = env.webhookUrl;
      if (url) {
        const ctrl = new AbortController();
        const t = setTimeout(() => ctrl.abort(), 5000);
        await fetch(url, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ event: 'lead.created', lead }),
          signal: ctrl.signal,
        }).finally(() => clearTimeout(t));
      } else {
        this.log.log(`[email-stub] New ${lead.type} lead: ${lead.name} ${lead.phone}`);
      }
      await this.prisma.lead.update({ where: { id: lead.id }, data: { notified: true } });
    } catch (e) {
      this.log.warn(`Lead notify failed: ${(e as Error).message}`);
    }
  }
}
