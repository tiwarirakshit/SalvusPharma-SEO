import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { SchedulerRegistry } from '@nestjs/schedule';
import { CronJob } from 'cron';
import { AiSettingsService } from './ai-settings.service';
import { ContentService } from './content.service';

const JOB = 'content-queue';

export function isValidCron(expr: string): boolean {
  try {
    new CronJob(expr, () => undefined);
    return true;
  } catch {
    return false;
  }
}

@Injectable()
export class ContentScheduler implements OnModuleInit {
  private readonly log = new Logger('ContentScheduler');
  private running = false;
  constructor(private registry: SchedulerRegistry, private settings: AiSettingsService, private content: ContentService) {}

  async onModuleInit() {
    if (process.env.NODE_ENV === 'test' || process.env.DISABLE_CRON === '1') return;
    await this.reschedule();
  }

  async reschedule() {
    const s = await this.settings.row();
    try {
      if (this.registry.doesExist('cron', JOB)) {
        this.registry.getCronJob(JOB).stop();
        this.registry.deleteCronJob(JOB);
      }
    } catch {
      /* ignore */
    }
    if (!isValidCron(s.cron)) {
      this.log.warn(`Invalid cron "${s.cron}", queue job not scheduled`);
      return;
    }
    const job = new CronJob(s.cron, () => void this.tick());
    this.registry.addCronJob(JOB, job);
    job.start();
    this.log.log(`Content queue cron scheduled: ${s.cron}`);
  }

  async tick() {
    if (this.running) return;
    this.running = true;
    try {
      const s = await this.settings.row();
      if (!s.enabled) return;
      await this.content.processQueue(3);
    } catch (e) {
      this.log.error((e as Error).message);
    } finally {
      this.running = false;
    }
  }
}
