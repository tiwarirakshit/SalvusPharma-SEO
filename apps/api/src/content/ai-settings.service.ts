import { BadRequestException, Injectable } from '@nestjs/common';
import { PublishMode } from '@prisma/client';
import { PrismaService } from '../core/prisma.service';
import { decrypt, encrypt } from '../core/crypto.util';

export interface AiSettingsInput {
  apiKey?: string;
  model?: string;
  tone?: string;
  complianceDisclaimer?: string;
  guardrails?: string;
  publishMode?: PublishMode;
  cron?: string;
  enabled?: boolean;
}

@Injectable()
export class AiSettingsService {
  constructor(private prisma: PrismaService) {}

  async row() {
    return this.prisma.aiSettings.upsert({ where: { id: 'default' }, update: {}, create: { id: 'default' } });
  }

  async view() {
    const s = await this.row();
    return {
      apiKeySet: !!s.apiKeyEnc,
      last4: s.apiKeyLast4,
      envFallback: !!process.env.ANTHROPIC_API_KEY,
      model: s.model,
      tone: s.tone,
      complianceDisclaimer: s.complianceDisclaimer,
      guardrails: s.guardrails,
      publishMode: s.publishMode,
      cron: s.cron,
      enabled: s.enabled,
    };
  }

  async update(d: AiSettingsInput) {
    const data: Record<string, unknown> = {};
    for (const k of ['model', 'tone', 'complianceDisclaimer', 'guardrails', 'publishMode', 'cron', 'enabled'] as const) {
      if (d[k] !== undefined) data[k] = d[k];
    }
    if (d.apiKey !== undefined && d.apiKey !== '') {
      const key = d.apiKey.trim();
      if (key.length < 10) throw new BadRequestException('apiKey looks invalid');
      data.apiKeyEnc = encrypt(key);
      data.apiKeyLast4 = key.slice(-4);
    }
    await this.prisma.aiSettings.upsert({ where: { id: 'default' }, update: data, create: { id: 'default', ...data } });
    return this.view();
  }

  /** Admin-stored key wins over env fallback. */
  async getApiKey(): Promise<string | null> {
    const s = await this.row();
    if (s.apiKeyEnc) {
      try {
        return decrypt(s.apiKeyEnc);
      } catch {
        /* wrong ENCRYPTION_KEY: fall back */
      }
    }
    return process.env.ANTHROPIC_API_KEY || null;
  }
}
